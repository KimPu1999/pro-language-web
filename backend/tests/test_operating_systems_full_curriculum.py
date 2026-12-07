from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage, QuizQuestion
from app.operating_systems_curriculum import MODULES, publish_operating_systems_curriculum, seed_operating_systems_curriculum


def test_operating_systems_full_curriculum_is_published_and_idempotent(client):
    with client.session_factory() as db:
        language = ProgrammingLanguage(name="Operating Systems", slug="operating-systems-full-test", color="#64748B")
        category = db.query(CourseCategory).filter_by(slug="computer-science").one_or_none()
        if category is None:
            category = CourseCategory(name="Computer Science", slug="computer-science")
            db.add(category)
        db.add(language)
        db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="Operating Systems", slug="operating-systems-full-test", description="Operating Systems", level="beginner", duration_minutes=0, published=True, status="draft")
        db.add(course)
        db.flush()
        seed_operating_systems_curriculum(db, course)
        publish_operating_systems_curriculum(db, course)
        db.commit()
        publish_operating_systems_curriculum(db, course)
        db.commit()

        modules = db.query(CourseModule).filter_by(course_id=course.id).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all()
        assert len(modules) == len(MODULES)
        assert len(lessons) == len(MODULES) * 5
        assert all(lesson.published and lesson.content_en and lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        assert db.query(QuizQuestion).join(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() >= len(lessons) * 4
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() >= len(lessons) * 2
