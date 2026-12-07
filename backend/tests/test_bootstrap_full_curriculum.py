from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage


def test_bootstrap_remaining_modules_are_complete_and_idempotent(client):
    from app.bootstrap_course_content import MODULES, MODULE_ONE, import_bootstrap_remaining_content, seed_bootstrap_course

    with client.session_factory() as db:
        language = ProgrammingLanguage(name="Bootstrap", slug="bootstrap-full-test", color="#7952B3")
        category = CourseCategory(name="Web Design", slug="web-design-full-test")
        db.add_all([language, category]); db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="Bootstrap 5", slug="bootstrap-full-test", description="Bootstrap", level="advanced", duration_minutes=600, published=True, status="draft")
        db.add(course); db.flush()

        seed_bootstrap_course(db, course)
        import_bootstrap_remaining_content(db, course)
        db.commit()

        modules = db.query(CourseModule).filter_by(course_id=course.id).order_by(CourseModule.order_index).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).order_by(CourseModule.order_index, Lesson.order_index).all()
        assert len(modules) == len(MODULES)
        assert len(lessons) == len(MODULE_ONE) + (len(MODULES) - 1) * 4
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        assert all(len(lesson.code_examples) >= (3 if lesson.module.order_index >= 2 else 1) for lesson in lessons)
        assert all(lesson.published and lesson.status == "published" and lesson.content_en for lesson in lessons)
        assert all(len(module.lessons) >= 4 for module in modules[1:])

        import_bootstrap_remaining_content(db, course)
        db.commit()
        assert db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
