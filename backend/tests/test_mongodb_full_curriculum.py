from app.mongodb_course_content import PLANNED_MODULES, import_mongodb_remaining_content, seed_mongodb_course
from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage


def test_mongodb_full_curriculum_is_published_and_idempotent(client):
    with client.session_factory() as db:
        language = ProgrammingLanguage(name="MongoDB", slug="mongodb-full-test", color="#47A248")
        category = db.query(CourseCategory).filter_by(slug="database-development").one_or_none()
        if category is None:
            category = CourseCategory(name="Database Development", slug="database-development")
            db.add(category)
        db.add(language)
        db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="MongoDB", slug="mongodb-full-test", description="MongoDB", level="beginner", duration_minutes=0, published=True, status="draft")
        db.add(course)
        db.flush()
        seed_mongodb_course(db, course)
        import_mongodb_remaining_content(db, course)
        db.commit()
        import_mongodb_remaining_content(db, course)
        db.commit()

        modules = db.query(CourseModule).filter_by(course_id=course.id).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all()
        assert len(modules) == len(PLANNED_MODULES)
        assert len(lessons) == 8 + (len(PLANNED_MODULES) - 1) * 4
        assert all(lesson.published and lesson.content_en for lesson in lessons)
        assert all(lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() >= len(lessons)
