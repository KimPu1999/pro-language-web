from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage, QuizQuestion
from app.python_course_content import MODULES, MODULE_ONE, import_python_remaining_content, seed_python_course


def test_python_full_curriculum_is_published_and_idempotent(client):
    with client.session_factory() as db:
        language = ProgrammingLanguage(name="Python Full Test", slug="python-full-test", color="#3776AB")
        category = db.query(CourseCategory).filter_by(slug="programming").one_or_none()
        if category is None:
            category = CourseCategory(name="Programming", slug="programming")
            db.add(category)
        db.add(language)
        db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="Python", slug="python-full-test", description="Python", level="beginner", duration_minutes=0, published=True, status="draft")
        db.add(course)
        db.flush()
        seed_python_course(db, course)
        import_python_remaining_content(db, course)
        db.commit()
        import_python_remaining_content(db, course)
        db.commit()

        modules = db.query(CourseModule).filter_by(course_id=course.id).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all()
        assert len(modules) == len(MODULES)
        assert len(lessons) == len(MODULE_ONE) + 29 * 4 + 20 + 4
        assert all(lesson.published and lesson.content_en and lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        assert db.query(QuizQuestion).join(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() >= len(lessons) * 4
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() >= len(lessons) * 2
