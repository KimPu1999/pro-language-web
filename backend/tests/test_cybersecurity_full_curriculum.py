from app.cybersecurity_fundamentals_course_content import (
    MODULES,
    MODULE_ONE,
    import_cybersecurity_remaining_content,
    seed_cybersecurity_fundamentals_course,
)
from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage


def test_cybersecurity_full_curriculum_is_published_and_idempotent(client):
    with client.session_factory() as db:
        language = ProgrammingLanguage(name="Cybersecurity", slug="cybersecurity-full-test", color="#059669")
        category = db.query(CourseCategory).filter_by(slug="cybersecurity-information-security").one_or_none()
        if category is None:
            category = CourseCategory(name="Cybersecurity & Information Security", slug="cybersecurity-information-security")
            db.add(category)
        db.add(language)
        db.flush()
        course = Course(
            language_id=language.id, category_id=category.id,
            title="Cybersecurity", slug="cybersecurity-full-test", description="Cybersecurity",
            level="beginner", duration_minutes=0, published=True, status="draft",
        )
        db.add(course)
        db.flush()
        seed_cybersecurity_fundamentals_course(db, course)
        import_cybersecurity_remaining_content(db, course)
        db.commit()
        import_cybersecurity_remaining_content(db, course)
        db.commit()

        modules = db.query(CourseModule).filter_by(course_id=course.id).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all()
        expected_lessons = len(MODULE_ONE) + (len(MODULES) - 1) * 4
        expected_examples = len(MODULE_ONE) + (len(MODULES) - 1) * 4 * 3
        assert len(modules) == len(MODULES)
        assert len(lessons) == expected_lessons
        assert all(lesson.published and "Security ethics" in lesson.content_en for lesson in lessons)
        assert all(lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == expected_lessons
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == expected_examples
