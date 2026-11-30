from app.main import app

@app.get("/_test/unhandled-error")
def unhandled_error_for_test():
    raise RuntimeError("test-only failure")

def test_health(client):
    response = client.get("/api/v1/health", headers={"X-Request-ID": "test-request"})
    assert response.json()["status"] == "ok"
    assert response.headers["X-Request-ID"] == "test-request"
    assert "X-Response-Time-ms" in response.headers
    assert response.headers["X-Content-Type-Options"] == "nosniff"

def test_unhandled_errors_are_safe_and_correlated(client):
    from fastapi.testclient import TestClient
    response = TestClient(app, raise_server_exceptions=False).get("/_test/unhandled-error", headers={"X-Request-ID": "error-request"})
    assert response.status_code == 500
    assert response.json() == {"detail": "Internal server error", "request_id": "error-request"}
def test_course_filter_and_pagination(client):
    response=client.get("/api/v1/courses?language=python&page=1&page_size=1"); assert response.status_code==200; assert response.json()["total"]==1
    technology_response=client.get("/api/v1/courses?technology=python&page=1&page_size=1"); assert technology_response.status_code==200; assert technology_response.json()["total"]==1

    all_python = client.get("/api/v1/courses?technology=python&page=1&page_size=50")
    assert all_python.status_code == 200
    assert all(item["language"]["slug"] == "python" for item in all_python.json()["items"])

def test_course_filters_sort_and_published_scope(client):
    from app.models import Course, CourseCategory, ProgrammingLanguage

    with client.session_factory() as db:
        python = db.query(ProgrammingLanguage).filter_by(slug="python").one()
        fundamentals = db.query(CourseCategory).filter_by(slug="fundamentals").one()
        backend = CourseCategory(name="Backend", slug="backend")
        javascript = ProgrammingLanguage(name="JavaScript", slug="javascript")
        db.add_all([backend, javascript])
        db.flush()
        db.add_all([
            Course(language_id=python.id, category_id=backend.id, title="Python APIs", slug="python-apis", description="Build backend services", level="Intermediate", duration_minutes=90, published=True),
            Course(language_id=javascript.id, category_id=fundamentals.id, title="JavaScript Basics", slug="javascript-basics", description="Learn browser programming", level="Beginner", duration_minutes=30, published=True),
            Course(language_id=python.id, category_id=fundamentals.id, title="Draft Python", slug="draft-python", description="Not publicly visible", level="Beginner", duration_minutes=15, published=False),
        ])
        db.commit()

    response = client.get("/api/v1/courses?search=backend&category=backend&difficulty=intermediate&language=python&sort=duration_desc&page_size=10")
    assert response.status_code == 200
    payload = response.json()
    assert payload["total"] == 1
    assert [item["slug"] for item in payload["items"]] == ["python-apis"]
    assert payload["page_size"] == 10

    sorted_response = client.get("/api/v1/courses?sort=duration_asc&page_size=10")
    assert sorted_response.status_code == 200
    assert [item["slug"] for item in sorted_response.json()["items"]] == ["javascript-basics", "python-foundations", "python-apis"]

    assert client.get("/api/v1/courses?difficulty=beginner&level=advanced").status_code == 422

def test_category_discovery_returns_real_published_counts_and_courses(client):
    categories = client.get("/api/v1/categories")
    assert categories.status_code == 200
    fundamentals = next(item for item in categories.json() if item["slug"] == "fundamentals")
    assert fundamentals["published_course_count"] == 1
    detail = client.get("/api/v1/categories/fundamentals")
    assert detail.status_code == 200
    assert detail.json()["published_course_count"] == 1
    courses = client.get("/api/v1/categories/fundamentals/courses?difficulty=beginner")
    assert courses.status_code == 200
    assert courses.json()["total"] == 1
    assert courses.json()["items"][0]["slug"] == "python-foundations"
    assert client.get("/api/v1/categories/does-not-exist").status_code == 404

def test_c_curriculum_seed_is_complete_and_idempotent(client):
    from app.c_course_content import seed_c_curriculum
    from app.c_module_three import MODULE_THREE_LESSONS, MODULE_THREE_SECTION_HEADINGS
    from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage, QuizQuestion
    import json

    with client.session_factory() as db:
        language = ProgrammingLanguage(name="C", slug="c")
        category = CourseCategory(name="Programming Languages", slug="programming-languages")
        db.add_all([language, category]); db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="C Programming", slug="c-programming", description="Beginner C", level="beginner", duration_minutes=0, published=True, status="draft")
        db.add(course); db.flush(); seed_c_curriculum(db, course); db.commit()
        module_three = db.query(CourseModule).filter_by(course_id=course.id, order_index=3).one()
        first_ids = {lesson.order_index: lesson.id for lesson in db.query(Lesson).filter_by(module_id=module_three.id).all()}
        seed_c_curriculum(db, course); db.commit()
        assert db.query(CourseModule).filter_by(course_id=course.id).count() == 20
        assert db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == 75
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == 75
        assert all(not any(character in lesson.slug for character in "?&#/") for lesson in db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all())
        assert module_three.title == "03 Your First C Program & C Syntax Fundamentals"
        lessons = db.query(Lesson).filter_by(module_id=module_three.id).order_by(Lesson.order_index).all()
        assert [lesson.title for lesson in lessons] == [item["title"] for item in MODULE_THREE_LESSONS]
        assert {lesson.order_index: lesson.id for lesson in lessons} == first_ids
        for lesson in lessons:
            assert lesson.published is True
            assert lesson.content_mm and lesson.content_mm.strip()
            for heading in MODULE_THREE_SECTION_HEADINGS:
                if heading in {"Additional complete example", "Explanation"}:
                    continue
                assert heading in lesson.content_en, (lesson.title, heading)
        quiz_rows = db.query(QuizQuestion).join(LessonQuiz).filter(LessonQuiz.lesson_id.in_([lesson.id for lesson in lessons])).all()
        assert quiz_rows
        for question in quiz_rows:
            assert question.correct_answer in json.loads(question.options_json), question.prompt
        assert db.query(CodeExample).filter_by(lesson_id=lessons[-1].id).count() == 2

def test_mongodb_first_crud_workflow_has_complete_burmese_body(client):
    from app.mongodb_course_content import FIRST_CRUD_MM_CONTENT, seed_mongodb_course
    from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage, QuizQuestion
    import json

    with client.session_factory() as db:
        language = ProgrammingLanguage(name="MongoDB", slug="mongodb-test", color="#47A248")
        category = db.query(CourseCategory).filter_by(slug="fundamentals").one()
        db.add(language); db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="MongoDB", slug="mongodb-test", description="MongoDB", level="beginner", duration_minutes=0, published=True, status="draft")
        db.add(course); db.flush(); seed_mongodb_course(db, course); db.commit()
        lesson = db.query(Lesson).filter_by(slug="01-first-mongodb-crud-workflow").one()
        quiz = db.query(LessonQuiz).filter_by(lesson_id=lesson.id).one()
        questions = db.query(QuizQuestion).filter_by(quiz_id=quiz.id).order_by(QuizQuestion.position).all()

        assert lesson.content_mm == FIRST_CRUD_MM_CONTENT
        assert len(lesson.content_mm) > len(lesson.content_en)
        for heading in ("Introduction", "Learning objectives", "Detailed theory", "Expected output", "Hands-on exercise", "Quiz", "Mini project", "Summary", "Safety note"):
            assert heading in lesson.content_mm
        assert "db.todos.insertMany" in lesson.content_mm
        assert "What database does the Academy MongoDB playground use?" in lesson.content_en
        assert "Academy MongoDB playground ၏ database" not in lesson.content_en
        assert len(db.query(CodeExample).filter_by(lesson_id=lesson.id).all()) == 1
        assert len(questions) == 3
        for question in questions:
            assert question.correct_answer in json.loads(question.options_json)

def test_linux_english_content_does_not_embed_burmese_quiz_prompt(client):
    from app.linux_course_content import seed_linux_course
    from app.models import Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage, QuizQuestion

    with client.session_factory() as db:
        language = ProgrammingLanguage(name="Linux", slug="linux-test", color="#FCC624")
        category = db.query(CourseCategory).filter_by(slug="fundamentals").one()
        db.add(language); db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="Linux", slug="linux-test", description="Linux", level="beginner", duration_minutes=0, published=True, status="draft")
        db.add(course); db.flush(); seed_linux_course(db, course); db.commit()
        lesson = db.query(Lesson).filter_by(slug="01-pipes-permissions-and-the-first-safe-workflow").one()
        question = db.query(QuizQuestion).join(LessonQuiz).filter(LessonQuiz.lesson_id == lesson.id, QuizQuestion.position == 1).one()

        assert "chmod 777 ကို ဘာကြောင့် ရှောင်သင့်သနည်း?" not in lesson.content_en
        assert "Why should chmod 777 usually be avoided?" in lesson.content_en
        assert question.prompt == "Why should chmod 777 usually be avoided?"

def test_cpp_curriculum_is_separate_complete_and_idempotent(client):
    from app.cpp_course_content import seed_cpp_course
    from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage, QuizQuestion
    import json

    with client.session_factory() as db:
        language = ProgrammingLanguage(name="C++", slug="cpp", color="#00599C")
        category = db.query(CourseCategory).filter_by(slug="fundamentals").one()
        db.add(language); db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="C++", slug="cpp-programming", description="C++20", level="beginner", duration_minutes=0, published=True, status="draft")
        db.add(course); db.flush(); seed_cpp_course(db, course); db.commit()
        seed_cpp_course(db, course); db.commit()
        modules = db.query(CourseModule).filter_by(course_id=course.id).order_by(CourseModule.order_index).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all()
        assert len(modules) == 24
        assert len(lessons) == 63
        assert all(lesson.content_en and "Complete C++20 example" in lesson.content_en for lesson in lessons)
        assert all(lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == 63
        for question in db.query(QuizQuestion).join(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all():
            assert question.correct_answer in json.loads(question.options_json)
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id, CodeExample.language == "cpp").count() == 63
        response = client.get("/api/v1/courses/cpp-programming")
        assert response.status_code == 200
        assert response.json()["title"] == "C++ Programming — From Zero to Modern C++"
        assert len(response.json()["modules"]) == 24

def test_html_curriculum_is_published_and_idempotent(client):
    from app.html_course_content import MODULES, MODULE_ONE, seed_html_course
    from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage, QuizQuestion
    import json

    with client.session_factory() as db:
        language = ProgrammingLanguage(name="HTML", slug="html", color="#E34F26")
        category = db.query(CourseCategory).filter_by(slug="fundamentals").one()
        db.add(language); db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="HTML", slug="html", description="HTML", level="beginner", duration_minutes=0, published=True, status="draft")
        db.add(course); db.flush(); seed_html_course(db, course); db.commit()
        seed_html_course(db, course); db.commit()
        modules = db.query(CourseModule).filter_by(course_id=course.id).order_by(CourseModule.order_index).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).order_by(CourseModule.order_index, Lesson.order_index).all()
        assert [module.title for module in modules] == MODULES
        assert len(modules) == 20
        assert len([lesson for lesson in lessons if lesson.module.order_index == 1]) == len(MODULE_ONE)
        assert len(lessons) == 53
        assert all(lesson.published and "Browser preview" in lesson.content_en and "Accessibility guidance" in lesson.content_en for lesson in lessons)
        assert all(lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id, CodeExample.language == "html").count() == len(lessons)
        for question in db.query(QuizQuestion).join(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all():
            assert question.correct_answer in json.loads(question.options_json)
        assert course.title == "HTML — From Zero to Web Development Foundations"

    response = client.get("/api/v1/courses/html")
    assert response.status_code == 200
    assert response.json()["title"] == "HTML — From Zero to Web Development Foundations"
    assert len(response.json()["modules"]) == 20

def test_css_curriculum_is_published_and_idempotent(client):
    from app.css_course_content import MODULES, MODULE_ONE, seed_css_course
    from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage, QuizQuestion
    import json

    with client.session_factory() as db:
        language = ProgrammingLanguage(name="CSS", slug="css", color="#264DE4")
        category = db.query(CourseCategory).filter_by(slug="fundamentals").one()
        db.add(language); db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="CSS", slug="css", description="CSS", level="beginner", duration_minutes=0, published=True, status="draft")
        db.add(course); db.flush(); seed_css_course(db, course); db.commit()
        seed_css_course(db, course); db.commit()
        modules = db.query(CourseModule).filter_by(course_id=course.id).order_by(CourseModule.order_index).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).order_by(CourseModule.order_index, Lesson.order_index).all()
        assert [module.title for module in modules] == MODULES
        assert len(modules) == 24
        assert len([lesson for lesson in lessons if lesson.module.order_index == 1]) == len(MODULE_ONE)
        assert len(lessons) == 44
        assert all(lesson.published and "Browser preview" in lesson.content_en and "Visual explanation" in lesson.content_en for lesson in lessons)
        assert all(lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id, CodeExample.language == "html").count() == len(lessons)
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id, CodeExample.language == "css").count() == len(lessons)
        for question in db.query(QuizQuestion).join(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all():
            assert question.correct_answer in json.loads(question.options_json)
        assert course.title == "CSS — From Zero to Professional Web Design"

    response = client.get("/api/v1/courses/css")
    assert response.status_code == 200
    assert response.json()["title"] == "CSS — From Zero to Professional Web Design"
    assert len(response.json()["modules"]) == 24

def test_javascript_curriculum_is_published_and_idempotent(client):
    from app.javascript_course_content import MODULES, MODULE_ONE, seed_javascript_course
    from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage, QuizQuestion
    import json

    with client.session_factory() as db:
        language = ProgrammingLanguage(name="JavaScript", slug="javascript", color="#F7DF1E")
        category = db.query(CourseCategory).filter_by(slug="fundamentals").one()
        db.add(language); db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="JavaScript", slug="javascript", description="JavaScript", level="beginner", duration_minutes=0, published=True, status="draft")
        db.add(course); db.flush(); seed_javascript_course(db, course); db.commit()
        seed_javascript_course(db, course); db.commit()
        modules = db.query(CourseModule).filter_by(course_id=course.id).order_by(CourseModule.order_index).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).order_by(CourseModule.order_index, Lesson.order_index).all()
        assert [module.title for module in modules] == MODULES
        assert len(modules) == 30
        assert len([lesson for lesson in lessons if lesson.module.order_index == 1]) == len(MODULE_ONE)
        assert len(lessons) == 78
        assert all(lesson.published and "Expected output" in lesson.content_en and "Best practices" in lesson.content_en for lesson in lessons)
        assert all(lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id, CodeExample.language == "javascript").count() == len(lessons)
        for question in db.query(QuizQuestion).join(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all():
            assert question.correct_answer in json.loads(question.options_json)
        assert course.title == "JavaScript Programming — From Zero to Advanced"

    response = client.get("/api/v1/courses/javascript")
    assert response.status_code == 200
    assert response.json()["title"] == "JavaScript Programming — From Zero to Advanced"
    assert len(response.json()["modules"]) == 30

def test_python_curriculum_is_published_and_idempotent(client):
    from app.python_course_content import MODULES, MODULE_ONE, seed_python_course
    from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage, QuizQuestion
    import json

    with client.session_factory() as db:
        language = db.query(ProgrammingLanguage).filter_by(slug="python").one()
        category = db.query(CourseCategory).filter_by(slug="fundamentals").one()
        db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="Python", slug="python", description="Python", level="beginner", duration_minutes=0, published=True, status="draft")
        db.add(course); db.flush(); seed_python_course(db, course); db.commit()
        seed_python_course(db, course); db.commit()
        modules = db.query(CourseModule).filter_by(course_id=course.id).order_by(CourseModule.order_index).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).order_by(CourseModule.order_index, Lesson.order_index).all()
        assert [module.title for module in modules] == MODULES
        assert len(modules) == 32
        assert len([lesson for lesson in lessons if lesson.module.order_index == 1]) == len(MODULE_ONE)
        assert len(lessons) == 87
        assert all(lesson.published and "Expected output" in lesson.content_en and "Best practices" in lesson.content_en for lesson in lessons)
        assert all(lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id, CodeExample.language == "python").count() == len(lessons)
        for question in db.query(QuizQuestion).join(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all():
            assert question.correct_answer in json.loads(question.options_json)
        assert course.title == "Python Programming — From Zero to Advanced"

    response = client.get("/api/v1/courses/python")
    assert response.status_code == 200
    assert response.json()["title"] == "Python Programming — From Zero to Advanced"
    assert len(response.json()["modules"]) == 32

def test_java_curriculum_is_published_and_idempotent(client):
    from app.java_course_content import MODULES, MODULE_ONE, seed_java_course
    from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage, QuizQuestion
    import json

    with client.session_factory() as db:
        language = db.query(ProgrammingLanguage).filter_by(slug="java").one_or_none()
        if language is None:
            language = ProgrammingLanguage(name="Java", slug="java", color="#E76F51")
            db.add(language); db.flush()
        category = db.query(CourseCategory).filter_by(slug="fundamentals").one()
        course = Course(language_id=language.id, category_id=category.id, title="Java", slug="java", description="Java", level="beginner", duration_minutes=0, published=True, status="draft")
        db.add(course); db.flush(); seed_java_course(db, course); db.commit()
        seed_java_course(db, course); db.commit()
        modules = db.query(CourseModule).filter_by(course_id=course.id).order_by(CourseModule.order_index).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).order_by(CourseModule.order_index, Lesson.order_index).all()
        assert [module.title for module in modules] == MODULES
        assert len(modules) == 32
        assert len([lesson for lesson in lessons if lesson.module.order_index == 1]) == len(MODULE_ONE)
        assert len(lessons) == 58
        assert all(lesson.published and "Expected output" in lesson.content_en and "Best practices" in lesson.content_en for lesson in lessons)
        assert all(lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id, CodeExample.language == "java").count() == len(lessons)
        for question in db.query(QuizQuestion).join(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all():
            assert question.correct_answer in json.loads(question.options_json)
        assert course.title == "Java Programming — From Zero to Advanced"

    response = client.get("/api/v1/courses/java")
    assert response.status_code == 200
    assert response.json()["title"] == "Java Programming — From Zero to Advanced"
    assert len(response.json()["modules"]) == 32

def test_advanced_java_seed_is_non_destructive_and_modules_one_two_are_reviewable(client):
    from app.advanced_java_course_content import MODULES, MODULE_ONE, MODULE_TWO, import_module_one_reviewable_drafts, import_module_two_reviewable_content, seed_advanced_java_course
    from app.models import (CodeExample, CodingExercise, Course, CourseCategory, CourseModule,
                            Lesson, LessonContentDraft, LessonQuiz, LessonSyntaxReference,
                            ModuleQuizDraft, ProgrammingLanguage, ProjectCourseLink, ProjectTemplate, QuizQuestion)
    import json

    with client.session_factory() as db:
        language = db.query(ProgrammingLanguage).filter_by(slug="java").one_or_none()
        if language is None:
            language = ProgrammingLanguage(name="Java", slug="java", color="#E76F51")
            db.add(language); db.flush()
        category = db.query(CourseCategory).filter_by(slug="backend").one_or_none()
        if category is None:
            category = CourseCategory(name="Backend", slug="backend")
            db.add(category); db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="Advanced Java", slug="advanced-java", description="Advanced Java", level="advanced", duration_minutes=0, published=True, status="draft")
        db.add(course); db.flush(); seed_advanced_java_course(db, course); db.commit()
        modules = db.query(CourseModule).filter_by(course_id=course.id).order_by(CourseModule.order_index).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).order_by(CourseModule.order_index, Lesson.order_index).all()
        assert [module.title for module in modules] == MODULES
        assert len(modules) == 36
        assert len([lesson for lesson in lessons if lesson.module.order_index == 1]) == len(MODULE_ONE)
        assert len(lessons) == 42
        assert all(not lesson.published for lesson in lessons)
        assert all(not lesson.content_en and not lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id, CodeExample.language == "java").count() == len(lessons)
        for question in db.query(QuizQuestion).join(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all():
            assert question.correct_answer in json.loads(question.options_json)
        assert course.title == "Advanced Java"

        first = lessons[0]
        first.content_en = "MANUAL EDIT"
        first.published = True
        first.status = "published"
        extra = CodeExample(lesson_id=first.id, title="Manual example", language="java", code="class Manual {}", position=9)
        db.add(extra); db.flush()
        original_example_ids = {row.id for row in db.query(CodeExample).filter_by(lesson_id=first.id).all()}
        seed_advanced_java_course(db, course)
        db.commit()
        db.refresh(first)
        assert first.content_en == "MANUAL EDIT"
        assert first.published is True and first.status == "published"
        assert {row.id for row in db.query(CodeExample).filter_by(lesson_id=first.id).all()} == original_example_ids

        import_module_one_reviewable_drafts(db, course)
        db.commit()
        drafts = db.query(LessonContentDraft).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id, CourseModule.order_index == 1).all()
        assert len(drafts) == len(MODULE_ONE)
        assert all(draft.status == "draft" and draft.content_en and draft.content_mm for draft in drafts)
        assert db.query(CodingExercise).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id, CodingExercise.status == "draft").count() == len(MODULE_ONE)
        assert db.query(LessonSyntaxReference).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(MODULE_ONE)
        assert db.query(ModuleQuizDraft).join(CourseModule).filter(CourseModule.course_id == course.id).count() == 1
        assert first.content_en == "MANUAL EDIT" and first.published is True

        seeded_module_two = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id, CourseModule.order_index == 2, Lesson.order_index == 1).one()
        seeded_module_two.content_en = "PUBLISHED MODULE TWO SOURCE"
        seeded_module_two.published = True
        seeded_module_two.status = "published"
        import_module_two_reviewable_content(db, course)
        db.commit()
        module_two_lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id, CourseModule.order_index == 2).order_by(Lesson.order_index).all()
        assert len(module_two_lessons) == len(MODULE_TWO)
        assert module_two_lessons[0].id != module_two_lessons[1].id
        assert module_two_lessons[0].published is True and module_two_lessons[0].content_en == "PUBLISHED MODULE TWO SOURCE"  # published source remains untouched
        module_two_drafts = db.query(LessonContentDraft).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id, CourseModule.order_index == 2).all()
        assert len(module_two_drafts) == len(MODULE_TWO) and all(len(draft.content_en) > 5000 and len(draft.content_mm) > 2500 for draft in module_two_drafts)
        assert db.query(CodingExercise).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id, CourseModule.order_index == 2).count() == len(MODULE_TWO)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id, CourseModule.order_index == 2).count() == len(MODULE_TWO)
        assert db.query(ProjectTemplate).filter(ProjectTemplate.slug == "enterprise-student-enrollment-tuition-engine").count() == 1
        assert db.query(ProjectCourseLink).join(ProjectTemplate).filter(ProjectTemplate.slug == "enterprise-student-enrollment-tuition-engine", ProjectCourseLink.module_id == module_two_lessons[0].module_id).count() == 1

    response = client.get("/api/v1/courses/advanced-java")
    assert response.status_code == 200
    assert response.json()["title"] == "Advanced Java"
    assert len(response.json()["modules"]) == 36

def test_jquery_curriculum_is_published_and_idempotent(client):
    from app.jquery_course_content import MODULES, MODULE_ONE, seed_jquery_course
    from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage, QuizQuestion
    import json

    with client.session_factory() as db:
        language = db.query(ProgrammingLanguage).filter_by(slug="javascript").one_or_none()
        if language is None:
            language = ProgrammingLanguage(name="JavaScript", slug="javascript", color="#F7DF1E")
            db.add(language); db.flush()
        category = db.query(CourseCategory).filter_by(slug="web-development").one_or_none()
        if category is None:
            category = CourseCategory(name="Web Development", slug="web-development")
            db.add(category); db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="jQuery", slug="jquery", description="jQuery", level="advanced", duration_minutes=0, published=True, status="draft")
        db.add(course); db.flush(); seed_jquery_course(db, course); db.commit()
        seed_jquery_course(db, course); db.commit()
        modules = db.query(CourseModule).filter_by(course_id=course.id).order_by(CourseModule.order_index).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).order_by(CourseModule.order_index, Lesson.order_index).all()
        assert [module.title for module in modules] == MODULES
        assert len(modules) == 24
        assert len([lesson for lesson in lessons if lesson.module.order_index == 1]) == len(MODULE_ONE)
        assert len(lessons) == 30
        assert all(lesson.published and "Vanilla JavaScript comparison" in lesson.content_en and "Security considerations" in lesson.content_en for lesson in lessons)
        assert all(lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id, CodeExample.language == "jquery").count() == len(lessons)
        for question in db.query(QuizQuestion).join(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all():
            assert question.correct_answer in json.loads(question.options_json)
        assert course.title == "jQuery — From Zero to Advanced"

    response = client.get("/api/v1/courses/jquery")
    assert response.status_code == 200
    assert response.json()["title"] == "jQuery — From Zero to Advanced"
    assert len(response.json()["modules"]) == 24

def test_bootstrap_curriculum_is_published_and_idempotent(client):
    from app.bootstrap_course_content import MODULES, MODULE_ONE, seed_bootstrap_course
    from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage, QuizQuestion
    import json

    with client.session_factory() as db:
        language = db.query(ProgrammingLanguage).filter_by(slug="css").one_or_none()
        if language is None:
            language = ProgrammingLanguage(name="CSS", slug="css", color="#264DE4")
            db.add(language); db.flush()
        category = db.query(CourseCategory).filter_by(slug="web-development").one_or_none()
        if category is None:
            category = CourseCategory(name="Web Development", slug="web-development")
            db.add(category); db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="Bootstrap", slug="bootstrap", description="Bootstrap", level="advanced", duration_minutes=0, published=True, status="draft")
        db.add(course); db.flush(); seed_bootstrap_course(db, course); db.commit()
        seed_bootstrap_course(db, course); db.commit()
        modules = db.query(CourseModule).filter_by(course_id=course.id).order_by(CourseModule.order_index).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).order_by(CourseModule.order_index, Lesson.order_index).all()
        assert [module.title for module in modules] == MODULES
        assert len(modules) == 28
        assert len([lesson for lesson in lessons if lesson.module.order_index == 1]) == len(MODULE_ONE)
        assert len(lessons) == 34
        assert all(lesson.published and "Visual layout explanation" in lesson.content_en and "Accessibility considerations" in lesson.content_en for lesson in lessons)
        assert all(lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id, CodeExample.language == "html").count() == len(lessons)
        for question in db.query(QuizQuestion).join(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all():
            assert question.correct_answer in json.loads(question.options_json)
        assert course.title == "Bootstrap 5 — From Zero to Professional Responsive Web Design"

    response = client.get("/api/v1/courses/bootstrap")
    assert response.status_code == 200
    assert response.json()["title"] == "Bootstrap 5 — From Zero to Professional Responsive Web Design"
    assert len(response.json()["modules"]) == 28

def test_typescript_curriculum_is_published_and_idempotent(client):
    from app.typescript_course_content import MODULES, MODULE_ONE, seed_typescript_course
    from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage, QuizQuestion
    import json

    with client.session_factory() as db:
        language = db.query(ProgrammingLanguage).filter_by(slug="typescript").one_or_none()
        if language is None:
            language = ProgrammingLanguage(name="TypeScript", slug="typescript", color="#3178C6")
            db.add(language); db.flush()
        category = db.query(CourseCategory).filter_by(slug="web-development").one_or_none()
        if category is None:
            category = CourseCategory(name="Web Development", slug="web-development")
            db.add(category); db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="TypeScript", slug="typescript", description="TypeScript", level="advanced", duration_minutes=0, published=True, status="draft")
        db.add(course); db.flush(); seed_typescript_course(db, course); db.commit()
        seed_typescript_course(db, course); db.commit()
        modules = db.query(CourseModule).filter_by(course_id=course.id).order_by(CourseModule.order_index).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).order_by(CourseModule.order_index, Lesson.order_index).all()
        assert [module.title for module in modules] == MODULES
        assert len(modules) == 32
        assert len([lesson for lesson in lessons if lesson.module.order_index == 1]) == len(MODULE_ONE)
        assert len(lessons) == 38
        assert all(lesson.published and "Type-checking explanation" in lesson.content_en and "JavaScript vs TypeScript" in lesson.content_en for lesson in lessons)
        assert all(lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id, CodeExample.language == "typescript").count() == len(lessons)
        for question in db.query(QuizQuestion).join(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all():
            assert question.correct_answer in json.loads(question.options_json)
        assert course.title == "TypeScript Programming — From Zero to Advanced"

    response = client.get("/api/v1/courses/typescript")
    assert response.status_code == 200
    assert response.json()["title"] == "TypeScript Programming — From Zero to Advanced"
    assert len(response.json()["modules"]) == 32

def test_php_curriculum_is_published_and_idempotent(client):
    from app.php_course_content import MODULES, MODULE_ONE, seed_php_course
    from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage, QuizQuestion
    import json

    with client.session_factory() as db:
        language = db.query(ProgrammingLanguage).filter_by(slug="php").one_or_none()
        if language is None:
            language = ProgrammingLanguage(name="PHP", slug="php", color="#777BB4")
            db.add(language); db.flush()
        category = db.query(CourseCategory).filter_by(slug="backend-development").one_or_none()
        if category is None:
            category = CourseCategory(name="Backend Development", slug="backend-development")
            db.add(category); db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="PHP", slug="php", description="PHP", level="advanced", duration_minutes=0, published=True, status="draft")
        db.add(course); db.flush(); seed_php_course(db, course); db.commit()
        seed_php_course(db, course); db.commit()
        modules = db.query(CourseModule).filter_by(course_id=course.id).order_by(CourseModule.order_index).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).order_by(CourseModule.order_index, Lesson.order_index).all()
        assert [module.title for module in modules] == MODULES
        assert len(modules) == 36
        assert len([lesson for lesson in lessons if lesson.module.order_index == 1]) == len(MODULE_ONE)
        assert len(lessons) == 42
        assert all(lesson.published and "Security considerations" in lesson.content_en and "Best practices" in lesson.content_en for lesson in lessons)
        assert all(lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id, CodeExample.language == "php").count() == len(lessons)
        for question in db.query(QuizQuestion).join(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all():
            assert question.correct_answer in json.loads(question.options_json)
        assert course.title == "PHP Programming — From Zero to Advanced"

    response = client.get("/api/v1/courses/php")
    assert response.status_code == 200
    assert response.json()["title"] == "PHP Programming — From Zero to Advanced"
    assert len(response.json()["modules"]) == 36

def test_laravel_curriculum_expands_and_is_idempotent(client):
    from app.laravel_course_content import MODULE_LESSON_TOPICS, MODULE_ONE, PLANNED_MODULES, seed_laravel_course
    from app.models import CodingExercise, CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage, QuizQuestion
    import json

    with client.session_factory() as db:
        language = db.query(ProgrammingLanguage).filter_by(slug="php").one_or_none()
        if language is None:
            language = ProgrammingLanguage(name="PHP", slug="php", color="#777BB4")
            db.add(language); db.flush()
        category = db.query(CourseCategory).filter_by(slug="backend-development").one_or_none()
        if category is None:
            category = CourseCategory(name="Backend Development", slug="backend-development")
            db.add(category); db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="Laravel", slug="laravel-expanded-test", description="Laravel", level="beginner", duration_minutes=0, published=False, status="draft")
        db.add(course); db.flush()
        seed_laravel_course(db, course)
        db.commit()
        first_lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all()
        first_ids = {lesson.slug: lesson.id for lesson in first_lessons}
        seed_laravel_course(db, course)
        db.commit()

        modules = db.query(CourseModule).filter_by(course_id=course.id).order_by(CourseModule.order_index).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).order_by(CourseModule.order_index, Lesson.order_index).all()
        quizzes = db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all()
        questions = db.query(QuizQuestion).join(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all()
        examples = db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all()
        exercises = db.query(CodingExercise).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all()

        assert [module.title for module in modules] == PLANNED_MODULES
        assert len(modules) == 40
        assert len(lessons) == len(MODULE_ONE) + sum(len(items) for items in MODULE_LESSON_TOPICS.values()) == 203
        assert {lesson.slug: lesson.id for lesson in lessons} == first_ids
        assert all(not lesson.published and lesson.status == "draft" and "အသေးစိတ်သီအိုရီ" in lesson.content_mm and "လုံခြုံရေးအကောင်းဆုံးနည်းလမ်းများ" in lesson.content_mm for lesson in lessons)
        assert all(
            ("Security best practices" in lesson.content_en or "Security considerations" in lesson.content_en)
            and ("Practical lab" in lesson.content_en or "Hands-on exercise" in lesson.content_en)
            for lesson in lessons
        )
        assert len(quizzes) == 203
        assert len(questions) == 203 * 4
        assert len(examples) == 203
        assert len(exercises) == 203 * 3
        assert all(question.correct_answer in json.loads(question.options_json) for question in questions)
        assert all(exercise.status == "draft" and exercise.description_mm for exercise in exercises)
        assert course.title == "Laravel & PHP Full-Stack Development — From Zero to Professional"

    response = client.get("/api/v1/courses/laravel-expanded-test")
    assert response.status_code == 404

def test_laravel_project_path_is_created_as_reviewable_drafts(client):
    from app.seed import LARAVEL_PROJECT_PLAN_INPUTS, seed_projects
    from app.models import ProjectMilestone, ProjectTemplate
    import json

    with client.session_factory() as db:
        seed_projects(db)
        db.commit()
        rows = db.query(ProjectTemplate).filter(ProjectTemplate.slug.in_(list(LARAVEL_PROJECT_PLAN_INPUTS))).all()
        assert len(rows) == 16
        assert all(row.status == "draft" and row.published is False for row in rows)
        for row in rows:
            milestones = db.query(ProjectMilestone).filter_by(project_id=row.id).order_by(ProjectMilestone.position).all()
            assert len(milestones) == 6
            assert all(milestone.content_en and milestone.content_mm and milestone.code for milestone in milestones)
            brief = json.loads(row.brief_json)
            assert brief["database_schema"] and brief["api_endpoints"] and brief["security_requirements"]

    assert client.get("/api/v1/projects?technology=Laravel").json()["total"] == 0

def test_networking_curriculum_expands_and_is_idempotent(client):
    from app.networking_course_content import MODULE_LESSON_TOPICS, MODULE_ONE, PLANNED_MODULES, seed_networking_course
    from app.models import CodingExercise, CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage, QuizQuestion
    import json

    with client.session_factory() as db:
        language = db.query(ProgrammingLanguage).filter_by(slug="networking").one_or_none()
        if language is None:
            language = ProgrammingLanguage(name="Networking", slug="networking", color="#38BDF8")
            db.add(language); db.flush()
        category = db.query(CourseCategory).filter_by(slug="cybersecurity").one_or_none()
        if category is None:
            category = CourseCategory(name="Cybersecurity", slug="cybersecurity")
            db.add(category); db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="Networking", slug="networking-expanded-test", description="Networking", level="beginner", duration_minutes=0, published=False, status="draft")
        db.add(course); db.flush()
        seed_networking_course(db, course)
        db.commit()
        first_ids = {lesson.slug: lesson.id for lesson in db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all()}
        seed_networking_course(db, course)
        db.commit()

        modules = db.query(CourseModule).filter_by(course_id=course.id).order_by(CourseModule.order_index).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).order_by(CourseModule.order_index, Lesson.order_index).all()
        quizzes = db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all()
        questions = db.query(QuizQuestion).join(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all()
        examples = db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all()
        exercises = db.query(CodingExercise).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all()

        assert [module.title for module in modules] == PLANNED_MODULES
        assert len(lessons) == len(MODULE_ONE) + sum(len(items) for items in MODULE_LESSON_TOPICS.values()) == 203
        assert {lesson.slug: lesson.id for lesson in lessons} == first_ids
        assert all(not lesson.published and lesson.status == "draft" for lesson in lessons)
        assert all("Detailed theory" in lesson.content_en and ("Security best practices" in lesson.content_en or "Security considerations" in lesson.content_en) for lesson in lessons)
        assert all("အသေးစိတ်သီအိုရီ" in lesson.content_mm and "လုံခြုံရေးအကောင်းဆုံးနည်းလမ်းများ" in lesson.content_mm for lesson in lessons)
        assert len(quizzes) == 203
        assert len(questions) == 203 * 4
        assert len(examples) == 203
        assert len(exercises) == 203 * 3
        assert all(question.correct_answer in json.loads(question.options_json) for question in questions)
        assert all(exercise.status == "draft" and exercise.description_mm for exercise in exercises)
        assert course.title == "Computer Networking Fundamentals — From Zero to Professional Network Engineer"

    assert client.get("/api/v1/courses/networking-expanded-test").status_code == 404

def test_csharp_curriculum_is_published_and_idempotent(client):
    from app.csharp_course_content import MODULES, MODULE_ONE, seed_csharp_course
    from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage, QuizQuestion
    import json

    with client.session_factory() as db:
        language = db.query(ProgrammingLanguage).filter_by(slug="c-sharp").one_or_none()
        if language is None:
            language = ProgrammingLanguage(name="C#", slug="c-sharp", color="#68217A")
            db.add(language); db.flush()
        category = db.query(CourseCategory).filter_by(slug="backend-development").one_or_none()
        if category is None:
            category = CourseCategory(name="Backend Development", slug="backend-development")
            db.add(category); db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="C#", slug="csharp", description="C#", level="advanced", duration_minutes=0, published=True, status="draft")
        db.add(course); db.flush(); seed_csharp_course(db, course); db.commit()
        seed_csharp_course(db, course); db.commit()
        modules = db.query(CourseModule).filter_by(course_id=course.id).order_by(CourseModule.order_index).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).order_by(CourseModule.order_index, Lesson.order_index).all()
        assert [module.title for module in modules] == MODULES
        assert len(modules) == 36
        assert len([lesson for lesson in lessons if lesson.module.order_index == 1]) == len(MODULE_ONE)
        assert len(lessons) == 42
        assert all(lesson.published and "Compiler error explanation" in lesson.content_en and "Security considerations" in lesson.content_en for lesson in lessons)
        assert all(lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(lessons)
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id, CodeExample.language == "csharp").count() == len(lessons)
        for question in db.query(QuizQuestion).join(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all():
            assert question.correct_answer in json.loads(question.options_json)
        assert course.title == "C# Programming — From Zero to Advanced"

    response = client.get("/api/v1/courses/csharp")
    assert response.status_code == 200
    assert response.json()["title"] == "C# Programming — From Zero to Advanced"
    assert len(response.json()["modules"]) == 36

def test_dart_curriculum_is_published_and_idempotent(client):
    from app.dart_course_content import MODULES, MODULE_ONE, seed_dart_course
    from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage, QuizQuestion
    import json

    with client.session_factory() as db:
        language = ProgrammingLanguage(name="Dart", slug="dart", color="#0175C2")
        category = CourseCategory(name="Mobile Development", slug="mobile-development")
        db.add_all([language, category]); db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="Dart", slug="dart", description="Dart 3.x", level="beginner", duration_minutes=0, published=True, status="draft")
        db.add(course); db.flush(); seed_dart_course(db, course); db.commit()
        seed_dart_course(db, course); db.commit()
        modules = db.query(CourseModule).filter_by(course_id=course.id).order_by(CourseModule.order_index).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).order_by(CourseModule.order_index, Lesson.order_index).all()
        assert [module.title for module in modules] == MODULES
        assert len(modules) == 32
        assert len(lessons) == 38
        assert len(db.query(Lesson).filter_by(module_id=modules[0].id).all()) == len(MODULE_ONE)
        assert all(lesson.published and "Compiler error explanation" in lesson.content_en and "Security considerations" in lesson.content_en for lesson in lessons)
        assert all(lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == 38
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id, CodeExample.language == "dart").count() == 38
        for question in db.query(QuizQuestion).join(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all():
            assert question.correct_answer in json.loads(question.options_json)
        assert course.title == "Dart Programming — From Zero to Advanced"

    response = client.get("/api/v1/courses/dart")
    assert response.status_code == 200
    assert response.json()["title"] == "Dart Programming — From Zero to Advanced"
    assert len(response.json()["modules"]) == 32

def test_data_analysis_curriculum_is_published_and_idempotent(client):
    from app.data_analysis_course_content import MODULES, MODULE_ONE, seed_data_analysis_course
    from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage, QuizQuestion
    import json

    with client.session_factory() as db:
        language = db.query(ProgrammingLanguage).filter_by(slug="python").one_or_none()
        if language is None:
            language = ProgrammingLanguage(name="Python", slug="python", color="#3776AB")
            db.add(language)
        category = db.query(CourseCategory).filter_by(slug="data-analytics").one_or_none()
        if category is None:
            category = CourseCategory(name="Data Science & Analytics", slug="data-analytics")
            db.add(category)
        db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="Data Analysis", slug="data-analysis", description="Analyst foundations", level="beginner", duration_minutes=0, published=True, status="draft")
        db.add(course); db.flush(); seed_data_analysis_course(db, course); db.commit()
        seed_data_analysis_course(db, course); db.commit()
        modules = db.query(CourseModule).filter_by(course_id=course.id).order_by(CourseModule.order_index).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).order_by(CourseModule.order_index, Lesson.order_index).all()
        assert [module.title for module in modules] == MODULES
        assert len(modules) == 36
        assert len(lessons) == 42
        assert len(db.query(Lesson).filter_by(module_id=modules[0].id).all()) == len(MODULE_ONE)
        assert all(lesson.published and "Business problem" in lesson.content_en and "Interpretation of findings" in lesson.content_en for lesson in lessons)
        assert all(lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == 42
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id, CodeExample.language == "python").count() == 42
        for question in db.query(QuizQuestion).join(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all():
            assert question.correct_answer in json.loads(question.options_json)
        assert course.title == "Data Analysis — From Zero to Professional Data Analyst"

    response = client.get("/api/v1/courses/data-analysis")
    assert response.status_code == 200
    assert response.json()["title"] == "Data Analysis — From Zero to Professional Data Analyst"
    assert len(response.json()["modules"]) == 36

def test_data_structures_curriculum_is_published_and_idempotent(client):
    from app.data_structures_course_content import MODULES, MODULE_ONE, seed_data_structures_course
    from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage, QuizQuestion
    import json

    with client.session_factory() as db:
        language = db.query(ProgrammingLanguage).filter_by(slug="python").one_or_none()
        if language is None:
            language = ProgrammingLanguage(name="Python", slug="python", color="#3776AB")
            db.add(language)
        category = db.query(CourseCategory).filter_by(slug="computer-science").one_or_none()
        if category is None:
            category = CourseCategory(name="Computer Science", slug="computer-science")
            db.add(category)
        db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="Data Structures", slug="data-structures", description="DSA", level="beginner", duration_minutes=0, published=True, status="draft")
        db.add(course); db.flush(); seed_data_structures_course(db, course); db.commit()
        seed_data_structures_course(db, course); db.commit()
        modules = db.query(CourseModule).filter_by(course_id=course.id).order_by(CourseModule.order_index).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).order_by(CourseModule.order_index, Lesson.order_index).all()
        assert [module.title for module in modules] == MODULES
        assert len(modules) == 36
        assert len(lessons) == 42
        assert len(db.query(Lesson).filter_by(module_id=modules[0].id).all()) == len(MODULE_ONE)
        assert all(lesson.published and "Time complexity" in lesson.content_en and "Pseudocode" in lesson.content_en for lesson in lessons)
        assert all(lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == 42
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == 168
        for question in db.query(QuizQuestion).join(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all():
            assert question.correct_answer in json.loads(question.options_json)
        assert course.title == "Data Structures — From Zero to Advanced"

    response = client.get("/api/v1/courses/data-structures")
    assert response.status_code == 200
    assert response.json()["title"] == "Data Structures — From Zero to Advanced"
    assert len(response.json()["modules"]) == 36

def test_algorithms_curriculum_is_published_and_idempotent(client):
    from app.algorithms_course_content import MODULES, MODULE_ONE, import_algorithms_module_one_reviewable_content, seed_algorithms_course
    from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonContentDraft, LessonQuiz, ProgrammingLanguage, QuizQuestion
    import json

    with client.session_factory() as db:
        language = db.query(ProgrammingLanguage).filter_by(slug="python").one_or_none()
        if language is None:
            language = ProgrammingLanguage(name="Python", slug="python", color="#3776AB")
            db.add(language)
        category = db.query(CourseCategory).filter_by(slug="computer-science").one_or_none()
        if category is None:
            category = CourseCategory(name="Computer Science", slug="computer-science")
            db.add(category)
        db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="Algorithms", slug="algorithms", description="Algorithms", level="beginner", duration_minutes=0, published=True, status="draft")
        db.add(course); db.flush(); seed_algorithms_course(db, course); db.commit()
        import_algorithms_module_one_reviewable_content(db, course); db.commit()
        import_algorithms_module_one_reviewable_content(db, course); db.commit()
        modules = db.query(CourseModule).filter_by(course_id=course.id).order_by(CourseModule.order_index).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).order_by(CourseModule.order_index, Lesson.order_index).all()
        assert [module.title for module in modules] == MODULES
        assert len(modules) == 40
        assert len(lessons) == 46
        assert len(db.query(Lesson).filter_by(module_id=modules[0].id).all()) == len(MODULE_ONE)
        assert all(not lesson.published for lesson in lessons)
        assert db.query(LessonContentDraft).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(MODULE_ONE)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(MODULE_ONE)
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == len(MODULE_ONE) * 4
        for question in db.query(QuizQuestion).join(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all():
            assert question.correct_answer in json.loads(question.options_json)
        assert course.title == "Algorithms"

    response = client.get("/api/v1/courses/algorithms")
    assert response.status_code == 200
    assert response.json()["title"] == "Algorithms"
    assert len(response.json()["modules"]) == 40

def test_algorithms_module_two_expands_safely_and_preserves_canonical_lesson(client):
    from app.algorithms_course_content import import_algorithms_module_two_reviewable_content, seed_algorithms_course
    from app.models import Course, CourseCategory, CourseModule, Lesson, LessonContentDraft, ProgrammingLanguage, CodingExercise, LessonQuiz, ProjectCourseLink

    with client.session_factory() as db:
        language = db.query(ProgrammingLanguage).filter_by(slug="python").one_or_none()
        category = db.query(CourseCategory).filter_by(slug="computer-science").one_or_none()
        if language is None:
            language = ProgrammingLanguage(name="Python", slug="python", color="#3776AB"); db.add(language)
        if category is None:
            category = CourseCategory(name="Computer Science", slug="computer-science"); db.add(category)
        db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="Algorithms", slug="algorithms-module-two-test", description="Algorithms", level="beginner", duration_minutes=0, published=True, status="draft")
        db.add(course); db.flush(); seed_algorithms_course(db, course)
        module = db.query(CourseModule).filter_by(course_id=course.id, order_index=2).one()
        canonical = db.query(Lesson).filter_by(module_id=module.id, order_index=1).one()
        canonical.title, canonical.slug, canonical.content_en, canonical.content_mm, canonical.status, canonical.published = "Flowchart Decisions", "02-flowchart-decisions", "published body", "ရှိပြီးသား", "published", True
        db.flush(); canonical_id = canonical.id
        import_algorithms_module_two_reviewable_content(db, course); db.commit()
        import_algorithms_module_two_reviewable_content(db, course); db.commit()
        lessons = db.query(Lesson).filter_by(module_id=module.id).order_by(Lesson.order_index).all()
        assert len(lessons) == 10
        assert lessons[4].id == canonical_id and lessons[4].slug == "02-flowchart-decisions"
        assert canonical.content_en == "published body" and canonical.published is True
        assert db.query(LessonContentDraft).join(Lesson).filter(Lesson.module_id == module.id).count() == 10
        assert db.query(CodingExercise).join(Lesson).filter(Lesson.module_id == module.id).count() == 10
        assert db.query(LessonQuiz).join(Lesson).filter(Lesson.module_id == module.id).count() == 10
        assert db.query(ProjectCourseLink).filter_by(course_id=course.id, module_id=module.id).count() == 1

def test_aws_curriculum_is_published_and_idempotent(client):
    from app.aws_course_content import MODULES, MODULE_ONE, seed_aws_course
    from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage, QuizQuestion
    import json

    with client.session_factory() as db:
        language = db.query(ProgrammingLanguage).filter_by(slug="aws").one_or_none()
        if language is None:
            language = ProgrammingLanguage(name="AWS", slug="aws", color="#FF9900")
            db.add(language)
        category = db.query(CourseCategory).filter_by(slug="cloud-computing").one_or_none()
        if category is None:
            category = CourseCategory(name="Cloud Computing & AWS", slug="cloud-computing")
            db.add(category)
        db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="AWS", slug="aws", description="AWS", level="beginner", duration_minutes=0, published=True, status="draft")
        db.add(course); db.flush(); seed_aws_course(db, course); db.commit()
        seed_aws_course(db, course); db.commit()
        modules = db.query(CourseModule).filter_by(course_id=course.id).order_by(CourseModule.order_index).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).order_by(CourseModule.order_index, Lesson.order_index).all()
        assert [module.title for module in modules] == MODULES
        assert len(modules) == 40
        assert len(lessons) == 46
        assert len(db.query(Lesson).filter_by(module_id=modules[0].id).all()) == len(MODULE_ONE)
        assert all(lesson.published and "Cost considerations" in lesson.content_en and "Cleanup instructions" in lesson.content_en and "IAM permissions required" in lesson.content_en for lesson in lessons)
        assert all(lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == 46
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == 46
        for question in db.query(QuizQuestion).join(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all():
            assert question.correct_answer in json.loads(question.options_json)
        assert course.title == "AWS Cloud Computing & Architecture — Zero to Advanced"

    response = client.get("/api/v1/courses/aws")
    assert response.status_code == 200
    assert response.json()["title"] == "AWS Cloud Computing & Architecture — Zero to Advanced"
    assert len(response.json()["modules"]) == 40

def test_ci_cd_curriculum_is_published_and_idempotent(client):
    from app.ci_cd_course_content import MODULES, MODULE_ONE, seed_ci_cd_course
    from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage, QuizQuestion
    import json

    with client.session_factory() as db:
        language = db.query(ProgrammingLanguage).filter_by(slug="ci-cd").one_or_none()
        if language is None:
            language = ProgrammingLanguage(name="CI/CD", slug="ci-cd", color="#2563EB")
            db.add(language)
        category = db.query(CourseCategory).filter_by(slug="devops-ci-cd").one_or_none()
        if category is None:
            category = CourseCategory(name="DevOps & CI/CD", slug="devops-ci-cd")
            db.add(category)
        db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="CI/CD", slug="ci-cd", description="CI/CD", level="beginner", duration_minutes=0, published=True, status="draft")
        db.add(course); db.flush(); seed_ci_cd_course(db, course); db.commit()
        seed_ci_cd_course(db, course); db.commit()
        modules = db.query(CourseModule).filter_by(course_id=course.id).order_by(CourseModule.order_index).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).order_by(CourseModule.order_index, Lesson.order_index).all()
        assert [module.title for module in modules] == MODULES
        assert len(modules) == 40
        assert len(lessons) == 46
        assert len(db.query(Lesson).filter_by(module_id=modules[0].id).all()) == len(MODULE_ONE)
        assert all(lesson.published and "Pipeline diagram" in lesson.content_en and "Security considerations" in lesson.content_en and "rollback" in lesson.content_en.lower() for lesson in lessons)
        assert all(lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == 46
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == 46
        for question in db.query(QuizQuestion).join(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all():
            assert question.correct_answer in json.loads(question.options_json)
        assert course.title == "CI/CD & DevOps Engineering — From Zero to Professional"

    response = client.get("/api/v1/courses/ci-cd")
    assert response.status_code == 200
    assert response.json()["title"] == "CI/CD & DevOps Engineering — From Zero to Professional"
    assert len(response.json()["modules"]) == 40

def test_cybersecurity_curriculum_is_published_and_idempotent(client):
    from app.cybersecurity_fundamentals_course_content import MODULES, MODULE_ONE, seed_cybersecurity_fundamentals_course
    from app.models import CodeExample, Course, CourseCategory, CourseModule, Lesson, LessonQuiz, ProgrammingLanguage, QuizQuestion
    import json

    with client.session_factory() as db:
        language = db.query(ProgrammingLanguage).filter_by(slug="cybersecurity").one_or_none()
        if language is None:
            language = ProgrammingLanguage(name="Cybersecurity", slug="cybersecurity", color="#059669")
            db.add(language)
        category = db.query(CourseCategory).filter_by(slug="cybersecurity-information-security").one_or_none()
        if category is None:
            category = CourseCategory(name="Cybersecurity & Information Security", slug="cybersecurity-information-security")
            db.add(category)
        db.flush()
        course = Course(language_id=language.id, category_id=category.id, title="Cybersecurity Fundamentals", slug="cybersecurity-fundamentals", description="Cybersecurity", level="beginner", duration_minutes=0, published=True, status="draft")
        db.add(course); db.flush(); seed_cybersecurity_fundamentals_course(db, course); db.commit()
        seed_cybersecurity_fundamentals_course(db, course); db.commit()
        modules = db.query(CourseModule).filter_by(course_id=course.id).order_by(CourseModule.order_index).all()
        lessons = db.query(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).order_by(CourseModule.order_index, Lesson.order_index).all()
        assert [module.title for module in modules] == MODULES
        assert len(modules) == 40
        assert len(lessons) == 46
        assert len(db.query(Lesson).filter_by(module_id=modules[0].id).all()) == len(MODULE_ONE)
        assert all(lesson.published and "Security architecture diagram" in lesson.content_en and "Security ethics" in lesson.content_en and "authorized" in lesson.content_en.lower() for lesson in lessons)
        assert all(lesson.content_mm for lesson in lessons)
        assert db.query(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == 46
        assert db.query(CodeExample).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).count() == 46
        for question in db.query(QuizQuestion).join(LessonQuiz).join(Lesson).join(CourseModule).filter(CourseModule.course_id == course.id).all():
            assert question.correct_answer in json.loads(question.options_json)
        assert course.title == "Cybersecurity Fundamentals — From Zero to Professional"

    response = client.get("/api/v1/courses/cybersecurity-fundamentals")
    assert response.status_code == 200
    assert response.json()["title"] == "Cybersecurity Fundamentals — From Zero to Professional"
    assert len(response.json()["modules"]) == 40

def test_course_detail_and_lesson(client):
    course=client.get("/api/v1/courses/python-foundations"); assert course.status_code==200; assert course.json()["modules"][0]["lessons"][0]["content_en"]=="Hello lesson"
    learning=client.get("/api/v1/courses/python-foundations/learning"); assert learning.status_code==200
    assert learning.json()["modules"][0]["lessons"][0]["title"] == "Hello"
    assert "content_en" not in learning.json()["modules"][0]["lessons"][0]
    lesson=client.get("/api/v1/courses/python-foundations/lessons/hello"); assert lesson.status_code==200
    assert lesson.json()["content_en"] == "Hello lesson"
    burmese=client.get("/api/v1/courses/python-foundations/lessons/hello?locale=my"); assert burmese.status_code==200
    assert burmese.json()["requested_locale"] == "my"
    assert burmese.json()["translation_status"] == "partial"
    assert burmese.json()["translation_available"] is False
    assert burmese.json()["content_mm"] == "မြန်မာ"
    assert client.get("/api/v1/courses/python-foundations/lessons/hello?locale=fr").status_code == 422
    assert client.get("/api/v1/courses/python-foundations/lessons/hello%3F").status_code==200
    assert client.get("/api/v1/courses/python-foundations/lessons/missing").status_code==404
def test_missing_and_unpublished(client):
    assert client.get("/api/v1/courses/missing").status_code==404
