from sqlalchemy import func

from app.ci_cd_course_content import MODULES, MODULE_ONE, import_ci_cd_remaining_content, seed_ci_cd_course
from app.models import (
    CodeExample,
    Course,
    CourseCategory,
    CourseModule,
    Lesson,
    LessonQuiz,
    ProgrammingLanguage,
)


def test_ci_cd_full_curriculum_is_published_and_idempotent(client):
    with client.session_factory() as db:
        language = db.query(ProgrammingLanguage).filter_by(slug="ci-cd").one_or_none()
        if language is None:
            language = ProgrammingLanguage(name="CI/CD", slug="ci-cd", color="#2563EB")
            db.add(language)
        category = db.query(CourseCategory).filter_by(slug="devops-ci-cd").one_or_none()
        if category is None:
            category = CourseCategory(name="DevOps & CI/CD", slug="devops-ci-cd")
            db.add(category)
        db.flush()
        course = db.query(Course).filter_by(slug="ci-cd").one_or_none()
        if course is None:
            course = Course(
                language_id=language.id,
                category_id=category.id,
                title="CI/CD",
                slug="ci-cd",
                description="CI/CD",
                level="beginner",
                duration_minutes=0,
                published=True,
                status="draft",
            )
            db.add(course)
            db.flush()
        seed_ci_cd_course(db, course)
        import_ci_cd_remaining_content(db, course)
        db.commit()
        import_ci_cd_remaining_content(db, course)
        db.commit()

        modules = db.query(CourseModule).filter_by(course_id=course.id).all()
        lessons = (
            db.query(Lesson)
            .join(CourseModule)
            .filter(CourseModule.course_id == course.id)
            .all()
        )
        expected_lessons = len(MODULE_ONE) + (len(MODULES) - 1) * 4
        assert len(modules) == len(MODULES)
        assert len(lessons) == expected_lessons
        assert len(db.query(Lesson).filter_by(published=True).join(CourseModule).filter(CourseModule.course_id == course.id).all()) == expected_lessons
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(MODULE_ONE) + (len(MODULES) - 1) * 4 * 3
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == expected_lessons
        assert db.query(Lesson).filter(Lesson.content_en.like("%Security considerations%"), Lesson.module_id.in_([module.id for module in modules])).count() == expected_lessons
        assert db.scalar(func.count(Lesson.id)) >= expected_lessons
