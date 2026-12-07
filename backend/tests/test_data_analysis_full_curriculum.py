from app.data_analysis_course_content import MODULES, MODULE_ONE, import_data_analysis_remaining_content, seed_data_analysis_course
from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage


def test_data_analysis_full_curriculum_is_published_and_idempotent(client):
    with client.session_factory() as db:
        language = ProgrammingLanguage(name="Data Analysis", slug="data-analysis-full-test", color="#0D9488")
        category = db.query(CourseCategory).filter_by(slug="data-analytics").one_or_none()
        if category is None:
            category = CourseCategory(name="Data Analytics", slug="data-analytics")
            db.add(category)
        db.add(language)
        db.flush()
        course = Course(
            language_id=language.id, category_id=category.id,
            title="Data Analysis", slug="data-analysis-full-test", description="Data Analysis",
            level="beginner", duration_minutes=0, published=True, status="draft",
        )
        db.add(course)
        db.flush()
        seed_data_analysis_course(db, course)
        import_data_analysis_remaining_content(db, course)
        db.commit()
        import_data_analysis_remaining_content(db, course)
        db.commit()

        modules = db.query(CourseModule).filter_by(course_id=course.id).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all()
        expected_lessons = len(MODULE_ONE) + (len(MODULES) - 1) * 4
        expected_examples = len(MODULE_ONE) + (len(MODULES) - 1) * 4 * 3
        assert len(modules) == len(MODULES)
        assert len(lessons) == expected_lessons
        assert all(lesson.published and "Sample dataset" in lesson.content_en for lesson in lessons)
        assert all(lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == expected_lessons
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == expected_examples
