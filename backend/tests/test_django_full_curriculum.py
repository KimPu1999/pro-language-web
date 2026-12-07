from app.django_course_content import import_django_remaining_content, seed_django_course
from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage


def test_django_full_curriculum_is_published_and_idempotent(client):
    with client.session_factory() as db:
        language = ProgrammingLanguage(name="Django", slug="django-full-test", color="#087F5B")
        category = db.query(CourseCategory).filter_by(slug="backend-development").one_or_none()
        if category is None:
            category = CourseCategory(name="Backend Development", slug="backend-development")
            db.add(category)
        db.add(language)
        db.flush()
        course = Course(
            language_id=language.id, category_id=category.id,
            title="Django", slug="django-full-test", description="Django",
            level="beginner", duration_minutes=0, published=True, status="draft",
        )
        db.add(course)
        db.flush()
        seed_django_course(db, course)
        import_django_remaining_content(db, course)
        db.commit()
        import_django_remaining_content(db, course)
        db.commit()

        modules = db.query(CourseModule).filter_by(course_id=course.id).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all()
        assert len(modules) == 40
        assert len(lessons) >= 177
        assert all(lesson.published and lesson.content_en for lesson in lessons)
        assert all(lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() >= len(lessons)
