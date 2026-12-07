from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage, QuizQuestion
from app.tailwind_course_content import PLANNED_MODULES, import_tailwind_remaining_content, seed_tailwind_course


def test_tailwind_full_curriculum_is_published_and_idempotent(client):
    with client.session_factory() as db:
        language = ProgrammingLanguage(name="Tailwind Full Test", slug="tailwind-full-test", color="#06B6D4")
        category = db.query(CourseCategory).filter_by(slug="frontend-development").one_or_none()
        if category is None:
            category = CourseCategory(name="Frontend Development", slug="frontend-development")
            db.add(category)
        db.add(language)
        db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="Tailwind CSS", slug="tailwind-full-test", description="Tailwind", level="beginner", duration_minutes=0, published=True, status="draft")
        db.add(course)
        db.flush()
        seed_tailwind_course(db, course)
        import_tailwind_remaining_content(db, course)
        db.commit()
        import_tailwind_remaining_content(db, course)
        db.commit()

        modules = db.query(CourseModule).filter_by(course_id=course.id).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all()
        assert len(modules) == len(PLANNED_MODULES)
        assert len(lessons) >= 160
        assert all(lesson.published and lesson.content_en and lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        assert db.query(QuizQuestion).join(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() >= len(lessons) * 4
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() >= len(lessons) * 2
