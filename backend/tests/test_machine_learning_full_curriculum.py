from app.machine_learning_course_content import PLANNED_MODULES, import_machine_learning_remaining_content, seed_machine_learning_course
from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage


def test_machine_learning_full_curriculum_is_published_and_idempotent(client):
    with client.session_factory() as db:
        language = ProgrammingLanguage(name="Machine Learning", slug="machine-learning-full-test", color="#10B981")
        category = db.query(CourseCategory).filter_by(slug="ai-data-science").one_or_none()
        if category is None:
            category = CourseCategory(name="AI & Data Science", slug="ai-data-science")
            db.add(category)
        db.add(language)
        db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="Machine Learning", slug="machine-learning-full-test", description="Machine Learning", level="beginner", duration_minutes=0, published=True, status="draft")
        db.add(course)
        db.flush()
        seed_machine_learning_course(db, course)
        import_machine_learning_remaining_content(db, course)
        db.commit()
        import_machine_learning_remaining_content(db, course)
        db.commit()

        modules = db.query(CourseModule).filter_by(course_id=course.id).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all()
        assert len(modules) == len(PLANNED_MODULES)
        assert len(lessons) == 8 + 53 + 28 * 4
        assert all(lesson.published and lesson.status == "published" and lesson.content_en for lesson in lessons)
        assert all(lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() >= len(lessons)
