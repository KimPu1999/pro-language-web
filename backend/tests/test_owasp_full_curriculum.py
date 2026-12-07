from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage
from app.owasp_top_10_course_content import MODULE_ONE, PLANNED_MODULES, import_owasp_remaining_content, seed_owasp_top_10_course


def test_owasp_full_curriculum_is_published_and_idempotent(client):
    with client.session_factory() as db:
        language = ProgrammingLanguage(name="OWASP Top 10", slug="owasp-full-test", color="#F43F5E")
        category = db.query(CourseCategory).filter_by(slug="cybersecurity").one_or_none()
        if category is None:
            category = CourseCategory(name="Cybersecurity", slug="cybersecurity")
            db.add(category)
        db.add(language)
        db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="OWASP Top 10", slug="owasp-full-test", description="OWASP", level="beginner", duration_minutes=0, published=True, status="draft")
        db.add(course)
        db.flush()
        seed_owasp_top_10_course(db, course)
        import_owasp_remaining_content(db, course)
        db.commit()
        import_owasp_remaining_content(db, course)
        db.commit()

        modules = db.query(CourseModule).filter_by(course_id=course.id).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all()
        assert len(modules) == len(PLANNED_MODULES)
        assert len(lessons) == len(MODULE_ONE) + (len(PLANNED_MODULES) - 1) * 4
        assert all(lesson.published and lesson.content_en and lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        expected_examples = len(MODULE_ONE) + (len(PLANNED_MODULES) - 1) * 4 * 2
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() >= expected_examples
