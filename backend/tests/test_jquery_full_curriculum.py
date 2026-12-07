from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage, QuizQuestion


def test_jquery_full_curriculum_is_published_and_idempotent(client):
    from app.jquery_course_content import MODULES, import_jquery_remaining_content, seed_jquery_course

    with client.session_factory() as db:
        language = ProgrammingLanguage(name="jQuery Full Test", slug="jquery-full-test", color="#0769AD")
        category = CourseCategory(name="Web Development", slug="web-development-full-test")
        db.add_all([language, category]); db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="jQuery", slug="jquery-full-test", description="jQuery", level="advanced", duration_minutes=0, published=True, status="draft")
        db.add(course); db.flush()

        seed_jquery_course(db, course)
        import_jquery_remaining_content(db, course)
        db.commit()

        modules = db.query(CourseModule).filter_by(course_id=course.id).order_by(CourseModule.order_index).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).order_by(CourseModule.order_index, Lesson.order_index).all()
        assert len(modules) == len(MODULES)
        assert len(lessons) == 7 + (len(MODULES) - 1) * 4
        assert all(len(module.lessons) >= 4 for module in modules[1:])
        assert all(lesson.published and lesson.status == "published" and lesson.content_en and lesson.content_mm for lesson in lessons)
        examples = db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all()
        assert len(examples) >= len(lessons) * 3
        assert all(example.description and len(example.description) >= 50 for example in examples)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        assert db.query(QuizQuestion).join(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() >= len(lessons) * 4

        import_jquery_remaining_content(db, course)
        db.commit()
        assert db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons) * 3
