from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage, QuizQuestion
from app.typescript_course_content import MODULES, import_typescript_remaining_content, seed_typescript_course


def test_typescript_full_curriculum_is_published_and_idempotent(client):
    with client.session_factory() as db:
        language = ProgrammingLanguage(name="TypeScript Full Test", slug="typescript-full-test", color="#3178C6")
        category = db.query(CourseCategory).filter_by(slug="web-development").one_or_none()
        if category is None:
            category = CourseCategory(name="Web Development", slug="web-development")
            db.add(category)
        db.add(language)
        db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="TypeScript", slug="typescript-full-test", description="TypeScript", level="advanced", duration_minutes=0, published=True, status="draft")
        db.add(course)
        db.flush()
        seed_typescript_course(db, course)
        import_typescript_remaining_content(db, course)
        db.commit()
        import_typescript_remaining_content(db, course)
        db.commit()

        modules = db.query(CourseModule).filter_by(course_id=course.id).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all()
        assert len(modules) == len(MODULES)
        assert len(lessons) >= 128
        assert all(lesson.published and lesson.content_en and lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        assert db.query(QuizQuestion).join(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() >= len(lessons) * 4
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() >= len(lessons) * 2
