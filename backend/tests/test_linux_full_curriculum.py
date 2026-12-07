from app.linux_course_content import PLANNED_MODULES, import_linux_remaining_content, seed_linux_course
from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage


def test_linux_full_curriculum_is_published_and_idempotent(client):
    with client.session_factory() as db:
        language = ProgrammingLanguage(name="Linux", slug="linux-full-test", color="#FCC624")
        category = db.query(CourseCategory).filter_by(slug="devops-cloud").one_or_none()
        if category is None:
            category = CourseCategory(name="DevOps & Cloud", slug="devops-cloud")
            db.add(category)
        db.add(language)
        db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="Linux", slug="linux-full-test", description="Linux", level="beginner", duration_minutes=0, published=True, status="draft")
        db.add(course)
        db.flush()
        seed_linux_course(db, course)
        import_linux_remaining_content(db, course)
        db.commit()
        import_linux_remaining_content(db, course)
        db.commit()

        modules = db.query(CourseModule).filter_by(course_id=course.id).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all()
        assert len(modules) == len(PLANNED_MODULES)
        assert len(lessons) == 8 + (len(PLANNED_MODULES) - 1) * 4
        assert all(lesson.published and lesson.content_en for lesson in lessons)
        assert all(lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() >= len(lessons)
