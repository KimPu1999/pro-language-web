from app.models import CodeExample, CodingExercise, Course, CourseCategory, CourseModule, Lesson, LessonContentDraft, LessonQuiz, ProgrammingLanguage


def test_advanced_java_all_modules_have_reviewable_content(client):
    from app.advanced_java_course_content import (
        MODULES,
        import_module_one_reviewable_drafts,
        import_module_two_reviewable_content,
        import_remaining_reviewable_content,
        publish_advanced_java_reviewable_content,
        seed_advanced_java_course,
    )

    with client.session_factory() as db:
        language = ProgrammingLanguage(name="Advanced Java", slug="advanced-java-test", color="#E76F51")
        category = CourseCategory(name="Backend", slug="backend-test")
        db.add_all([language, category]); db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="Advanced Java", slug="advanced-java-test", description="Advanced Java", level="advanced", duration_minutes=480, published=True, status="draft")
        db.add(course); db.flush()

        seed_advanced_java_course(db, course)
        import_module_one_reviewable_drafts(db, course)
        import_module_two_reviewable_content(db, course)
        import_remaining_reviewable_content(db, course)
        publish_advanced_java_reviewable_content(db, course)
        db.commit()

        modules = db.query(CourseModule).filter_by(course_id=course.id).order_by(CourseModule.order_index).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).order_by(CourseModule.order_index, Lesson.order_index).all()
        assert len(modules) == len(MODULES)
        assert len(lessons) == 7 + 10 + (len(MODULES) - 2) * 4
        assert db.query(LessonContentDraft).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        assert db.query(CodingExercise).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        assert all(lesson.content_en or db.query(LessonContentDraft).filter_by(lesson_id=lesson.id).count() for lesson in lessons)
        assert all(lesson.published and lesson.status == "published" for lesson in lessons)
        assert all(len(lesson.code_examples) >= 1 for lesson in lessons)
        assert all(len(module.lessons) >= 4 for module in modules[2:])

        import_remaining_reviewable_content(db, course)
        db.commit()
        assert db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() >= len(lessons) * 3
