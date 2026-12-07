from app.dart_course_content import MODULES, MODULE_ONE, import_dart_remaining_content, seed_dart_course
from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage


def test_dart_full_curriculum_is_published_and_idempotent(client):
    with client.session_factory() as db:
        language = ProgrammingLanguage(name="Dart", slug="dart-full-test", color="#0175C2")
        category = db.query(CourseCategory).filter_by(slug="mobile-development").one_or_none()
        if category is None:
            category = CourseCategory(name="Mobile Development", slug="mobile-development")
            db.add(category)
        db.add(language)
        db.flush()
        course = Course(
            language_id=language.id, category_id=category.id,
            title="Dart", slug="dart-full-test", description="Dart",
            level="beginner", duration_minutes=0, published=True, status="draft",
        )
        db.add(course)
        db.flush()
        seed_dart_course(db, course)
        import_dart_remaining_content(db, course)
        db.commit()
        import_dart_remaining_content(db, course)
        db.commit()

        modules = db.query(CourseModule).filter_by(course_id=course.id).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all()
        expected_lessons = len(MODULE_ONE) + (len(MODULES) - 1) * 4
        expected_examples = len(MODULE_ONE) + (len(MODULES) - 1) * 4 * 3
        assert len(modules) == len(MODULES)
        assert len(lessons) == expected_lessons
        assert all(lesson.published and "Chosen compatibility" in lesson.content_en for lesson in lessons)
        assert all(lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == expected_lessons
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == expected_examples
