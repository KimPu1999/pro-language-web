from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonContentDraft, LessonQuiz, ProgrammingLanguage


def test_algorithms_remaining_modules_are_complete_and_idempotent(client):
    from app.algorithms_course_content import (
        MODULES,
        import_algorithms_module_one_reviewable_content,
        import_algorithms_module_two_reviewable_content,
        import_algorithms_remaining_reviewable_content,
        publish_algorithms_reviewable_content,
        seed_algorithms_course,
    )

    with client.session_factory() as db:
        language = ProgrammingLanguage(name="Algorithms", slug="algorithms-full-test", color="#EA580C")
        category = CourseCategory(name="Computer Science", slug="computer-science-full-test")
        db.add_all([language, category]); db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="Algorithms", slug="algorithms-full-test", description="Algorithms", level="advanced", duration_minutes=600, published=True, status="draft")
        db.add(course); db.flush()

        seed_algorithms_course(db, course)
        import_algorithms_module_one_reviewable_content(db, course)
        import_algorithms_module_two_reviewable_content(db, course)
        import_algorithms_remaining_reviewable_content(db, course)
        publish_algorithms_reviewable_content(db, course)
        db.commit()

        modules = db.query(CourseModule).filter_by(course_id=course.id).order_by(CourseModule.order_index).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).order_by(CourseModule.order_index, Lesson.order_index).all()
        assert len(modules) == len(MODULES)
        assert len(lessons) == 7 + 10 + (len(MODULES) - 2) * 4
        assert db.query(LessonContentDraft).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        assert all(len(lesson.code_examples) >= (3 if lesson.module.order_index >= 3 else 1) for lesson in lessons)
        assert all(lesson.published and lesson.status == "published" and lesson.content_en for lesson in lessons)
        assert all(len(module.lessons) >= 4 for module in modules[2:])

        import_algorithms_remaining_reviewable_content(db, course)
        publish_algorithms_reviewable_content(db, course)
        db.commit()
        assert db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
