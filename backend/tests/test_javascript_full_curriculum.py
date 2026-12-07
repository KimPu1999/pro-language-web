from app.javascript_course_content import MODULES, import_javascript_remaining_content, seed_javascript_course
from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage


def test_javascript_full_curriculum_is_published_and_idempotent(client):
    with client.session_factory() as db:
        language = ProgrammingLanguage(name="JavaScript", slug="javascript-full-test", color="#F7DF1E")
        category = db.query(CourseCategory).filter_by(slug="web-development").one_or_none()
        if category is None:
            category = CourseCategory(name="Web Development", slug="web-development")
            db.add(category)
        db.add(language)
        db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="JavaScript", slug="javascript-full-test", description="JavaScript", level="beginner", duration_minutes=0, published=True, status="draft")
        db.add(course)
        db.flush()
        seed_javascript_course(db, course)
        import_javascript_remaining_content(db, course)
        db.commit()
        import_javascript_remaining_content(db, course)
        db.commit()

        modules = db.query(CourseModule).filter_by(course_id=course.id).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all()
        assert len(modules) == len(MODULES)
        assert len(lessons) == 7 + 27 * 4 + 15 + 4
        assert all(lesson.published and lesson.content_en for lesson in lessons)
        assert all(lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() >= len(lessons)
