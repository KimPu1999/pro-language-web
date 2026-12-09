#!/usr/bin/env python3
"""Export published project templates from the preserved database snapshot."""
import argparse
import json
from pathlib import Path
from sqlalchemy import select
from app.db import SessionLocal
from app.models import ProjectTemplate, ProjectMilestone, ProjectTask


def text(value):
    return "" if value is None else str(value)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    projects = []
    with SessionLocal() as db:
        rows = db.scalars(select(ProjectTemplate).where(ProjectTemplate.published.is_(True)).order_by(ProjectTemplate.slug)).all()
        for row in rows:
            milestones = db.scalars(select(ProjectMilestone).where(ProjectMilestone.project_id == row.id).order_by(ProjectMilestone.position)).all()
            milestone_rows = []
            for milestone in milestones:
                tasks = db.scalars(select(ProjectTask).where(ProjectTask.milestone_id == milestone.id).order_by(ProjectTask.position)).all()
                milestone_rows.append({
                    "id": text(milestone.id), "title": milestone.title, "slug": milestone.slug,
                    "description_en": milestone.description_en, "description_mm": milestone.description_mm,
                    "content_en": milestone.content_en, "content_mm": milestone.content_mm,
                    "code": milestone.code, "filename": milestone.filename,
                    "expected_output": milestone.expected_output, "line_explanation": milestone.line_explanation,
                    "completion_criteria": milestone.completion_criteria, "position": milestone.position,
                    "required": milestone.required,
                    "tasks": [{"id": text(task.id), "title": task.title, "description": task.description,
                               "completion_criteria": task.completion_criteria, "position": task.position,
                               "required": task.required} for task in tasks],
                })
            projects.append({
                "id": text(row.id), "slug": row.slug, "title": row.title,
                "description_en": row.description_en, "description_mm": row.description_mm,
                "difficulty": row.difficulty, "estimated_hours": row.estimated_hours,
                "requirements": row.requirements, "learning_outcomes": row.learning_outcomes,
                "technology_stack": row.technology_stack, "prerequisites": row.prerequisites,
                "architecture_overview": row.architecture_overview, "testing_guide": row.testing_guide,
                "deployment_guide": row.deployment_guide, "milestones": milestone_rows,
            })
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps({"schema_version": 1, "visibility": "published-public", "projects": projects}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"status": "PASS", "published_projects": len(projects), "milestones": sum(len(item["milestones"]) for item in projects)}))


if __name__ == "__main__":
    main()
