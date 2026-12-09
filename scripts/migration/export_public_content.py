#!/usr/bin/env python3
"""Export approved public curriculum into deterministic static files.

Run from backend/ so the explicit backend/.env source is used:
  PYTHONPATH=. .venv/bin/python ../scripts/migration/export_public_content.py \
    --output ../apps/platform/content --report-dir ../migration/reports
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import shutil
from collections import Counter, defaultdict
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.db import SessionLocal
from app.media_storage import media_root
from app.models import (
    CodeExample, CodingExercise, Course, CourseModule, ExerciseTestCase,
    Lesson, LessonQuiz, LessonSyntaxReference, MediaAsset, ProjectCourseLink,
    ProjectMilestone, ProjectResource, ProjectTask, ProjectTemplate,
    QuizQuestion, SyntaxReference,
)

SLUG = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
BURMESE = re.compile(r"[\u1000-\u109f]")


def json_value(value: Any, default: Any) -> Any:
    if isinstance(value, type(default)):
        return value
    if not value:
        return default
    try:
        parsed = json.loads(value)
        return parsed if isinstance(parsed, type(default)) else default
    except (TypeError, json.JSONDecodeError):
        return default


def uid(value: Any) -> str | None:
    return str(value) if value is not None else None


def write_json(path: Path, value: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2, sort_keys=True) + "\n", encoding="utf-8")


def safe_slug(value: str, kind: str) -> str:
    if not value or not SLUG.fullmatch(value):
        raise ValueError(f"Unsafe {kind} slug: {value!r}")
    return value


def copy_asset(asset: MediaAsset | None, output: Path, report: list[dict[str, Any]]) -> str | None:
    if not asset or asset.status != "active" or asset.visibility != "public":
        return None
    root = media_root().resolve()
    source = (root / asset.storage_key).resolve()
    if root not in source.parents or not source.is_file():
        report.append({"id": uid(asset.id), "storage_key": asset.storage_key, "status": "missing"})
        return None
    filename = f"{asset.id}-{Path(asset.original_filename).name}"
    destination = output / "course-assets" / filename
    destination.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(source, destination)
    report.append({"id": uid(asset.id), "storage_key": asset.storage_key, "path": f"/course-assets/{filename}", "mime_type": asset.mime_type, "size_bytes": destination.stat().st_size, "sha256": hashlib.sha256(destination.read_bytes()).hexdigest(), "status": "copied"})
    return f"/course-assets/{filename}"


def public_question(row: QuizQuestion) -> dict[str, Any]:
    return {"id": uid(row.id), "prompt": row.prompt, "question_type": row.question_type, "options": json_value(row.options_json, []), "position": row.position, "explanation": row.explanation}


def export(output: Path, report_dir: Path, private_report: Path) -> dict[str, Any]:
    output.mkdir(parents=True, exist_ok=True)
    assets: list[dict[str, Any]] = []
    stats: Counter[str] = Counter()
    slug_collisions: list[dict[str, Any]] = []
    private = {"generated_at": datetime.now(UTC).isoformat(), "visibility": "private", "draft_lessons": [], "unpublished_courses": []}
    with SessionLocal() as db:
        courses = db.scalars(select(Course).options(
            selectinload(Course.language), selectinload(Course.category),
            selectinload(Course.modules).selectinload(CourseModule.lessons).selectinload(Lesson.code_examples),
            selectinload(Course.syntax_references).selectinload(SyntaxReference.examples),
            selectinload(Course.syntax_references).selectinload(SyntaxReference.translations),
        ).order_by(Course.card_sort_order, Course.title, Course.slug)).all()
        lessons = [lesson for course in courses for module in course.modules for lesson in module.lessons]
        lesson_ids = [lesson.id for lesson in lessons]
        quizzes = db.scalars(select(LessonQuiz).where(LessonQuiz.lesson_id.in_(lesson_ids))).all() if lesson_ids else []
        quiz_by_lesson = {row.lesson_id: row for row in quizzes}
        questions = db.scalars(select(QuizQuestion).where(QuizQuestion.quiz_id.in_([row.id for row in quizzes])).order_by(QuizQuestion.position)).all() if quizzes else []
        questions_by_quiz: dict[Any, list[QuizQuestion]] = defaultdict(list)
        for row in questions: questions_by_quiz[row.quiz_id].append(row)
        exercises = db.scalars(select(CodingExercise).where(CodingExercise.status != "archived", CodingExercise.lesson_id.in_(lesson_ids))).all() if lesson_ids else []
        exercises_by_lesson: dict[Any, list[CodingExercise]] = defaultdict(list)
        for row in exercises: exercises_by_lesson[row.lesson_id].append(row)
        tests = db.scalars(select(ExerciseTestCase).where(ExerciseTestCase.exercise_id.in_([row.id for row in exercises]), ExerciseTestCase.is_hidden.is_(False))).all() if exercises else []
        tests_by_exercise: dict[Any, list[ExerciseTestCase]] = defaultdict(list)
        for row in tests: tests_by_exercise[row.exercise_id].append(row)
        links = db.scalars(select(LessonSyntaxReference).where(LessonSyntaxReference.lesson_id.in_(lesson_ids))).all() if lesson_ids else []
        refs_by_lesson: dict[Any, list[Any]] = defaultdict(list)
        for row in links: refs_by_lesson[row.lesson_id].append(row.reference_id)
        projects = {row.id: row for row in db.scalars(select(ProjectTemplate).where(ProjectTemplate.published.is_(True))).all()}
        course_links = db.scalars(select(ProjectCourseLink).where(ProjectCourseLink.course_id.in_([row.id for row in courses]))).all() if courses else []
        projects_by_course: dict[Any, list[ProjectCourseLink]] = defaultdict(list)
        for row in course_links:
            if row.project_id in projects: projects_by_course[row.course_id].append(row)
        asset_ids = {asset_id for course in courses for asset_id in (course.card_logo_asset_id, course.card_cover_asset_id) if asset_id}
        media = {row.id: row for row in db.scalars(select(MediaAsset).where(MediaAsset.id.in_(asset_ids))).all()} if asset_ids else {}
        catalog = []
        for course in courses:
            for module in course.modules:
                for lesson in module.lessons:
                    if not lesson.published:
                        private["draft_lessons"].append({"id": uid(lesson.id), "course_id": uid(course.id), "course_slug": course.slug, "module_id": uid(module.id), "slug": lesson.slug, "status": lesson.status})
        for course in courses:
            course_lesson_ids = {lesson.id for module in course.modules for lesson in module.lessons}
            if not course.published:
                private["unpublished_courses"].append({"id": uid(course.id), "slug": course.slug, "status": course.status, "module_count": len(course.modules)})
                continue
            slug = safe_slug(course.slug, "course")
            course_dir = output / "courses" / slug
            public_lessons = [lesson for module in course.modules for lesson in module.lessons if lesson.published]
            slug_counts = Counter(lesson.slug for lesson in public_lessons)
            for lesson_slug, count in slug_counts.items():
                if count > 1:
                    slug_collisions.append({"course_slug": slug, "lesson_slug": lesson_slug, "count": count, "lesson_ids": [uid(lesson.id) for lesson in public_lessons if lesson.slug == lesson_slug]})
            metadata = {"id": uid(course.id), "slug": slug, "title": course.title, "display_title": course.display_title, "description": course.description, "short_description": course.short_description, "card_short_description": course.card_short_description, "category": {"id": uid(course.category.id) if course.category else None, "name": course.category.name if course.category else None, "slug": course.category.slug if course.category else None}, "language": {"id": uid(course.language.id) if course.language else None, "name": course.language.name if course.language else None, "slug": course.language.slug if course.language else None}, "technology_name": course.technology_name, "technologies": json_value(course.technologies, []), "level": course.level, "duration_minutes": course.duration_minutes, "thumbnail": course.thumbnail, "card_logo_url": copy_asset(media.get(course.card_logo_asset_id), output, assets), "card_cover_url": copy_asset(media.get(course.card_cover_asset_id), output, assets), "card_image_alt": course.card_image_alt, "outcomes": json_value(course.outcomes, []), "requirements": json_value(course.requirements, []), "target_audience": course.target_audience, "seo_title": course.seo_title, "seo_description": course.seo_description, "published": True, "module_count": len(course.modules), "lesson_count": len(public_lessons)}
            write_json(course_dir / "course.json", metadata)
            catalog.append({key: metadata[key] for key in ("id", "slug", "title", "display_title", "short_description", "category", "language", "technology_name", "level", "duration_minutes", "thumbnail", "card_logo_url", "card_cover_url", "card_image_alt", "seo_title", "seo_description", "published", "module_count", "lesson_count")})
            modules = []
            for module in course.modules:
                modules.append({"id": uid(module.id), "course_id": uid(course.id), "title": module.title, "title_mm": module.title_mm, "description": module.description, "description_mm": module.description_mm, "learning_objectives": module.learning_objectives, "learning_objectives_mm": module.learning_objectives_mm, "order_index": module.order_index, "lessons": [{"id": uid(lesson.id), "slug": lesson.slug, "title": lesson.title, "description": lesson.description, "order_index": lesson.order_index, "content_file": f"lessons/{lesson.slug}.json" if slug_counts[lesson.slug] == 1 else f"lessons/{lesson.slug}--{lesson.id}.json"} for lesson in module.lessons if lesson.published]})
            write_json(course_dir / "modules.json", {"course_id": uid(course.id), "course_slug": slug, "modules": modules})
            stats["modules"] += len(course.modules); stats["lessons"] += len(public_lessons)
            for lesson in public_lessons:
                lesson_slug = safe_slug(lesson.slug, "lesson")
                quiz = quiz_by_lesson.get(lesson.id)
                body = {"id": uid(lesson.id), "course_id": uid(course.id), "course_slug": slug, "module_id": uid(lesson.module_id), "slug": lesson_slug, "title": lesson.title, "description": lesson.description, "duration_minutes": lesson.duration_minutes, "order_index": lesson.order_index, "content_en": lesson.content_en, "content_mm": lesson.content_mm, "translation": {"english_available": bool((lesson.content_en or "").strip()), "myanmar_available": bool(lesson.content_mm and BURMESE.search(lesson.content_mm)), "english_length": len(lesson.content_en or ""), "myanmar_length": len(lesson.content_mm or "")}, "code_examples": [{"id": uid(row.id), "lesson_id": uid(row.lesson_id), "title": row.title, "language": row.language, "filename": row.filename, "code": row.code, "description": row.description, "position": row.position} for row in sorted(lesson.code_examples, key=lambda row: row.position)], "exercises": [{"id": uid(row.id), "lesson_id": uid(row.lesson_id), "slug": row.slug, "title": row.title, "description_en": row.description_en, "description_mm": row.description_mm, "difficulty": row.difficulty, "language": row.language, "starter_code": row.starter_code, "tests": [{"id": uid(test.id), "input_data": test.input_data, "expected_output": test.expected_output, "points": test.points, "position": test.position} for test in sorted(tests_by_exercise[row.id], key=lambda test: test.position)]} for row in sorted(exercises_by_lesson[lesson.id], key=lambda row: row.slug)], "quiz": {"id": uid(quiz.id), "title": quiz.title, "explanation": quiz.explanation, "questions": [public_question(row) for row in questions_by_quiz[quiz.id]]} if quiz and quiz.status == "published" else None, "syntax_reference_ids": [uid(ref_id) for ref_id in refs_by_lesson[lesson.id]], "project_links": [{"id": uid(link.id), "project_id": uid(link.project_id), "position": link.position} for link in sorted(projects_by_course[course.id], key=lambda row: row.position) if link.lesson_id == lesson.id]}
                content_file = f"{lesson_slug}.json" if slug_counts[lesson.slug] == 1 else f"{lesson_slug}--{lesson.id}.json"
                body["content_file"] = f"lessons/{content_file}"
                write_json(course_dir / "lessons" / content_file, body)
                stats["code_examples"] += len(body["code_examples"]); stats["exercises"] += len(body["exercises"]); stats["quizzes"] += bool(body["quiz"])
            for reference in course.syntax_references:
                if reference.status != "published": continue
                ref_slug = safe_slug(reference.slug, "syntax reference")
                ref = {"id": uid(reference.id), "course_id": uid(course.id), "course_slug": slug, "slug": ref_slug, "title": reference.title, "category": reference.category, "description": reference.description, "basic_syntax": reference.basic_syntax, "when_to_use": reference.when_to_use, "important_notes": reference.important_notes, "purpose": reference.purpose, "syntax_format": reference.syntax_format, "parameters": reference.parameters, "return_value": reference.return_value, "version_compatibility": reference.version_compatibility, "input_output": reference.input_output, "common_mistakes": reference.common_mistakes, "best_practices": reference.best_practices, "practice_exercises": reference.practice_exercises, "further_reading": reference.further_reading, "difficulty": reference.difficulty, "examples": [{"id": uid(row.id), "title": row.title, "code": row.code, "language": row.language, "difficulty": row.difficulty, "description": row.description, "setup": row.setup, "sample_input": row.sample_input, "expected_output": row.expected_output, "explanation": row.explanation, "common_mistakes": row.common_mistakes, "verification_steps": row.verification_steps} for row in sorted(reference.examples, key=lambda row: row.example_number)], "translations": [{"id": uid(row.id), "locale": row.locale, "title": row.title, "description": row.description, "purpose": row.purpose, "syntax_format": row.syntax_format, "parameters": row.parameters, "return_value": row.return_value, "version_compatibility": row.version_compatibility, "input_output": row.input_output, "common_mistakes": row.common_mistakes, "best_practices": row.best_practices, "practice_exercises": row.practice_exercises, "further_reading": row.further_reading, "status": row.status} for row in reference.translations if row.status == "published"]}
                write_json(output / "syntax-references" / slug / f"{ref_slug}.json", ref); stats["syntax_references"] += 1
            for link in projects_by_course[course.id]:
                project = projects[link.project_id]; project_slug = safe_slug(project.slug, "project")
                milestones = db.scalars(select(ProjectMilestone).where(ProjectMilestone.project_id == project.id).order_by(ProjectMilestone.position)).all(); milestone_ids = [row.id for row in milestones]
                tasks = db.scalars(select(ProjectTask).where(ProjectTask.milestone_id.in_(milestone_ids)).order_by(ProjectTask.position)).all() if milestone_ids else []
                tasks_by_milestone: dict[Any, list[ProjectTask]] = defaultdict(list)
                for task in tasks: tasks_by_milestone[task.milestone_id].append(task)
                resources = db.scalars(select(ProjectResource).where(ProjectResource.project_id == project.id, ProjectResource.is_public.is_(True), ProjectResource.status == "published").order_by(ProjectResource.position)).all()
                project_out = {"id": uid(project.id), "title": project.title, "slug": project_slug, "description_en": project.description_en, "description_mm": project.description_mm, "difficulty": project.difficulty, "estimated_hours": project.estimated_hours, "requirements": project.requirements, "learning_outcomes": project.learning_outcomes, "technology_stack": project.technology_stack, "prerequisites": project.prerequisites, "architecture_overview": project.architecture_overview, "testing_guide": project.testing_guide, "deployment_guide": project.deployment_guide, "cover_image": project.cover_image, "related_courses": [{"id": uid(course.id), "slug": course.slug, "title": course.title}], "milestones": [{"id": uid(row.id), "title": row.title, "slug": row.slug, "description_en": row.description_en, "description_mm": row.description_mm, "content_en": row.content_en, "content_mm": row.content_mm, "code": row.code, "filename": row.filename, "expected_output": row.expected_output, "line_explanation": row.line_explanation, "completion_criteria": row.completion_criteria, "position": row.position, "required": row.required, "tasks": [{"id": uid(task.id), "title": task.title, "description": task.description, "completion_criteria": task.completion_criteria, "position": task.position, "required": task.required} for task in tasks_by_milestone[row.id]]} for row in milestones], "resources": [{"id": uid(row.id), "milestone_id": uid(row.milestone_id), "title": row.title, "resource_type": row.resource_type, "url": row.url, "description": row.description, "position": row.position} for row in resources]}
                write_json(output / "projects" / f"{project_slug}.json", project_out); stats["projects"] += 1
        write_json(output / "courses" / "index.json", {"schema_version": 2, "visibility": "published-public", "courses": catalog})
    checksums = {str(path.relative_to(output)): hashlib.sha256(path.read_bytes()).hexdigest() for path in sorted(output.rglob("*.json")) if path.name != "checksums.json"}
    write_json(output / "checksums.json", checksums); write_json(private_report, private)
    report = {"generated_at": datetime.now(UTC).isoformat(), "source": "configured PostgreSQL via backend/.env", "output": str(output), "stats": dict(stats), "courses_exported": len(catalog), "public_asset_report": assets, "missing_assets": [row for row in assets if row["status"] == "missing"], "draft_content_excluded": len(private["draft_lessons"]), "unpublished_courses_excluded": len(private["unpublished_courses"]), "lesson_slug_collisions": slug_collisions, "deterministic_checksums": len(checksums)}
    write_json(report_dir / "phase-02-export-manifest.json", report); write_json(report_dir / "phase-02-assets-report.json", {"generated_at": report["generated_at"], "assets": assets, "missing_assets": report["missing_assets"]})
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser(); parser.add_argument("--output", type=Path, required=True); parser.add_argument("--report-dir", type=Path, required=True); parser.add_argument("--private-report", type=Path, default=Path("/private/tmp/learn-coding-phase02-private-draft-inventory.json")); args = parser.parse_args()
    print(json.dumps(export(args.output, args.report_dir, args.private_report), indent=2))
