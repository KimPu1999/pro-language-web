from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage


def test_aws_course_has_complete_module_lesson_and_example_coverage(client):
    from app.aws_course_content import MODULES, MODULE_ONE, seed_aws_course

    with client.session_factory() as db:
        language = ProgrammingLanguage(name="AWS", slug="aws", color="#FF9900")
        category = CourseCategory(name="Cloud Computing", slug="cloud-computing")
        db.add_all([language, category])
        db.flush()
        course = Course(
            language_id=language.id,
            category_id=category.id,
            title="AWS",
            slug="aws",
            description="AWS course",
            level="advanced",
            duration_minutes=60,
            published=True,
        )
        db.add(course)
        db.flush()

        seed_aws_course(db, course)
        db.commit()

        modules = db.query(CourseModule).filter_by(course_id=course.id).order_by(CourseModule.order_index).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).order_by(CourseModule.order_index, Lesson.order_index).all()
        expected_lessons = len(MODULE_ONE) + (len(MODULES) - 1) * 4

        assert len(modules) == len(MODULES)
        assert len(lessons) == expected_lessons
        assert all(lesson.published and lesson.status == "published" for lesson in lessons)
        assert all(lesson.content_en and lesson.content_mm for lesson in lessons)
        assert all(len(lesson.code_examples) == 3 for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == expected_lessons
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == expected_lessons * 3

        seed_aws_course(db, course)
        db.commit()
        assert db.query(CourseModule).filter_by(course_id=course.id).count() == len(MODULES)
        assert db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == expected_lessons
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == expected_lessons * 3
