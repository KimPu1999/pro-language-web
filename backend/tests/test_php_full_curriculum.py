from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage, QuizQuestion
from app.php_course_content import MODULES, MODULE_ONE, import_php_remaining_content, seed_php_course


def test_php_full_curriculum_is_published_and_idempotent(client):
    with client.session_factory() as db:
        language = ProgrammingLanguage(name="PHP", slug="php-full-test", color="#777BB4")
        category = db.query(CourseCategory).filter_by(slug="backend-development").one_or_none()
        if category is None:
            category = CourseCategory(name="Backend Development", slug="backend-development")
            db.add(category)
        db.add(language)
        db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="PHP", slug="php-full-test", description="PHP", level="beginner", duration_minutes=0, published=True, status="draft")
        db.add(course)
        db.flush()
        seed_php_course(db, course)
        import_php_remaining_content(db, course)
        db.commit()
        import_php_remaining_content(db, course)
        db.commit()

        modules = db.query(CourseModule).filter_by(course_id=course.id).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all()
        assert len(modules) == len(MODULES)
        assert len(lessons) == len(MODULE_ONE) + (len(MODULES) - 1) * 4
        assert all(lesson.published and lesson.content_en and lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        assert db.query(QuizQuestion).join(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() >= len(lessons) * 4
        expected_examples = len(MODULE_ONE) * 2 + (len(MODULES) - 1) * 4 * 2
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() >= expected_examples
