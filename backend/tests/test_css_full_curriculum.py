from app.css_course_content import MODULES, MODULE_ONE, import_css_remaining_content, seed_css_course
from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage


def test_css_full_curriculum_is_published_and_idempotent(client):
    with client.session_factory() as db:
        language = ProgrammingLanguage(name="CSS", slug="css-full-test", color="#264DE4")
        category = db.query(CourseCategory).filter_by(slug="fundamentals").one()
        db.add(language)
        db.flush()
        course = Course(
            language_id=language.id, category_id=category.id,
            title="CSS", slug="css-full-test", description="CSS",
            level="beginner", duration_minutes=0, published=True, status="draft",
        )
        db.add(course)
        db.flush()
        seed_css_course(db, course)
        import_css_remaining_content(db, course)
        db.commit()
        import_css_remaining_content(db, course)
        db.commit()

        modules = db.query(CourseModule).filter_by(course_id=course.id).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all()
        # Modules 2-22 and 24 are expanded to four lessons; Module 23 is the project set.
        expected_lessons = len(MODULE_ONE) + 21 * 4 + 12 + 4
        assert len(modules) == len(MODULES)
        assert len(lessons) == expected_lessons
        assert all(lesson.published and "Browser preview" in lesson.content_en for lesson in lessons)
        assert all(lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == expected_lessons
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id, CodeExample.language == "html").count() == expected_lessons
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id, CodeExample.language == "css").count() == expected_lessons
