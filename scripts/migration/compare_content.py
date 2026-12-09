#!/usr/bin/env python3
"""Compare public source records and exact lesson text with static JSON."""
from __future__ import annotations
import argparse, json
from pathlib import Path
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.db import SessionLocal
from app.models import Course, CourseModule, Lesson

if __name__ == "__main__":
    parser = argparse.ArgumentParser(); parser.add_argument("--root", type=Path, required=True); parser.add_argument("--report", type=Path, required=True); args = parser.parse_args()
    diffs = []
    with SessionLocal() as db:
        courses = db.scalars(select(Course).where(Course.published.is_(True)).options(selectinload(Course.modules).selectinload(CourseModule.lessons))).all()
        public_lessons = [lesson for course in courses for module in course.modules for lesson in module.lessons if lesson.published]
        index = json.loads((args.root / "courses/index.json").read_text(encoding="utf-8"))
        by_slug = {row["slug"]: row for row in index["courses"]}
        if len(courses) != len(by_slug): diffs.append({"field": "course_count", "source": len(courses), "export": len(by_slug)})
        exported_lessons = {}
        for path in (args.root / "courses").glob("*/lessons/*.json"):
            row = json.loads(path.read_text(encoding="utf-8")); exported_lessons[row["id"]] = row
        for course in courses:
            row = by_slug.get(course.slug)
            if not row: diffs.append({"course_slug": course.slug, "field": "course", "error": "missing export"}); continue
            expected = sum(bool(lesson.published) for module in course.modules for lesson in module.lessons)
            if row["id"] != str(course.id) or row["lesson_count"] != expected: diffs.append({"course_slug": course.slug, "field": "metadata", "source": {"id": str(course.id), "lesson_count": expected}, "export": {"id": row["id"], "lesson_count": row["lesson_count"]}})
            for lesson in [item for module in course.modules for item in module.lessons if item.published]:
                exported = exported_lessons.get(str(lesson.id))
                if not exported: diffs.append({"course_slug": course.slug, "lesson_id": str(lesson.id), "field": "lesson", "error": "missing export"}); continue
                for field, source in (("id", str(lesson.id)), ("module_id", str(lesson.module_id)), ("slug", lesson.slug), ("title", lesson.title), ("content_en", lesson.content_en), ("content_mm", lesson.content_mm)):
                    if exported.get(field) != source: diffs.append({"course_slug": course.slug, "lesson_id": str(lesson.id), "field": field, "source": source, "export": exported.get(field)})
    report = {"status": "pass" if not diffs else "fail", "differences": diffs, "source_courses": len(courses), "source_public_lessons": len(public_lessons)}
    args.report.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"); print(json.dumps({"status": report["status"], "differences": len(diffs)})); raise SystemExit(1 if diffs else 0)
