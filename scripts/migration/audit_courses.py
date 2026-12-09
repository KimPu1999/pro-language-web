#!/usr/bin/env python3
"""Read-only Phase 01 database and lesson inventory.

Run from the repository root with the backend environment:
  PYTHONPATH=backend backend/.venv/bin/python scripts/migration/audit_courses.py \
    --output migration/reports/course-inventory.json
"""
from __future__ import annotations

import argparse
import json
import re
from collections import Counter
from datetime import UTC, datetime
from pathlib import Path

from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.db import SessionLocal
from app.models import (CodeExample, CodingExercise, Course, CourseModule,
                        Lesson, LessonContentDraft, LessonQuiz,
                        ProjectCourseLink, ProjectTemplate, QuizQuestion,
                        SyntaxReference)

BURMESE = re.compile(r"[\u1000-\u109f]")


def _state(lesson: Lesson, draft: LessonContentDraft | None, quizzes: int,
           examples: int, exercises: int) -> str:
    if lesson.status == "archived":
        return "ARCHIVED"
    if not (lesson.content_en or "").strip() and draft and (draft.content_en or "").strip():
        return "DRAFT ONLY"
    if not (lesson.content_en or "").strip():
        return "MISSING CONTENT"
    if lesson.published and quizzes and examples and exercises:
        return "PUBLISHED" if (lesson.content_mm and BURMESE.search(lesson.content_mm)) else "PARTIALLY COMPLETE"
    return "COMPLETE" if examples and quizzes else "PARTIALLY COMPLETE"


def audit() -> dict:
    with SessionLocal() as db:
        courses = db.scalars(select(Course).options(
            selectinload(Course.modules).selectinload(CourseModule.lessons),
            selectinload(Course.language), selectinload(Course.category),
        ).order_by(Course.title, Course.slug)).all()
        lessons = [lesson for course in courses for module in course.modules for lesson in module.lessons]
        lesson_ids = [lesson.id for lesson in lessons]
        drafts = {row.lesson_id: row for row in db.scalars(select(LessonContentDraft).where(LessonContentDraft.lesson_id.in_(lesson_ids))).all()} if lesson_ids else {}
        quiz_count = Counter(db.scalars(select(LessonQuiz.lesson_id)).all())
        question_count = Counter(db.scalars(select(QuizQuestion.quiz_id)).all())
        example_count = Counter(db.scalars(select(CodeExample.lesson_id)).all())
        exercise_rows = db.scalars(select(CodingExercise)).all()
        exercise_count = Counter(row.lesson_id for row in exercise_rows)
        project_rows = db.execute(select(ProjectCourseLink.course_id, ProjectCourseLink.project_id)).all()
        published_projects = set(db.scalars(select(ProjectTemplate.id).where(ProjectTemplate.published.is_(True))).all())
        projects = Counter(course_id for course_id, project_id in project_rows if project_id in published_projects)
        syntax_count = Counter(db.scalars(select(SyntaxReference.course_id)).all())
        course_rows = []
        lesson_rows = []
        for course in courses:
            course_lessons = [lesson for module in course.modules for lesson in module.lessons]
            for module in course.modules:
                for lesson in module.lessons:
                    draft = drafts.get(lesson.id)
                    lesson_rows.append({
                        "id": str(lesson.id), "course_id": str(course.id), "course_slug": course.slug,
                        "module_id": str(module.id), "module_order": module.order_index, "module_title": module.title,
                        "slug": lesson.slug, "title": lesson.title, "order": lesson.order_index,
                        "status": lesson.status, "published": bool(lesson.published),
                        "has_english": bool((lesson.content_en or "").strip()),
                        "has_burmese": bool(lesson.content_mm and BURMESE.search(lesson.content_mm)),
                        "draft": bool(draft), "draft_status": draft.status if draft else None,
                        "code_examples": example_count[lesson.id], "exercises": exercise_count[lesson.id],
                        "quizzes": quiz_count[lesson.id], "quiz_questions": sum(question_count[q.id] for q in db.scalars(select(LessonQuiz).where(LessonQuiz.lesson_id == lesson.id)).all()),
                        "classification": _state(lesson, draft, quiz_count[lesson.id], example_count[lesson.id], exercise_count[lesson.id]),
                    })
            course_rows.append({
                "id": str(course.id), "title": course.title, "slug": course.slug,
                "description": course.description, "category": course.category.slug if course.category else None,
                "technology": course.technology_name or course.technologies, "difficulty": course.level,
                "status": course.status, "published": bool(course.published),
                "module_count": len(course.modules), "lesson_count": len(course_lessons),
                "published_lesson_count": sum(bool(row.published) for row in course_lessons),
                "draft_lesson_count": sum(not bool(row.published) for row in course_lessons),
                "code_example_count": sum(example_count[row.id] for row in course_lessons),
                "exercise_count": sum(exercise_count[row.id] for row in course_lessons),
                "quiz_count": sum(quiz_count[row.id] for row in course_lessons),
                "english_lessons": sum(bool((row.content_en or "").strip()) for row in course_lessons),
                "burmese_lessons": sum(bool(row.content_mm and BURMESE.search(row.content_mm)) for row in course_lessons),
                "image_available": bool(course.thumbnail or course.card_cover_asset_id or course.card_logo_asset_id),
                "published_project_count": projects[course.id], "syntax_reference_count": syntax_count[course.id],
            })
        return {"generated_at": datetime.now(UTC).isoformat(), "source": "configured PostgreSQL via backend/app", "courses": course_rows, "lessons": lesson_rows,
                "totals": {"courses": len(courses), "published_courses": sum(bool(c.published) for c in courses), "modules": sum(len(c.modules) for c in courses), "lessons": len(lessons), "published_lessons": sum(bool(l.published) for l in lessons), "draft_rows": len(drafts), "projects": len(published_projects)}}


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    payload = json.dumps(audit(), ensure_ascii=False, indent=2, default=str) + "\n"
    if args.output:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(payload, encoding="utf-8")
    print(payload)


if __name__ == "__main__":
    main()
