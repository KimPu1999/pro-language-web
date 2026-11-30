import json, logging, math, re, time, uuid
from uuid import UUID
from fastapi import Depends, FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, selectinload
from .config import settings
from .db import get_db
from .models import CareerRoadmap, ChallengeCategory, ChallengeSubmission, Course, CourseCategory, CourseFAQ, CourseInstructor, CourseModule, Lesson, MediaAsset, PlatformSetting, ProgrammingLanguage, StudentChallengeProgress, User, UserProfile
from .schemas import BrandingSettings, CategoryOut, CourseDetailOut, CourseLearningOut, ExampleOut, FooterSettings, HomepageSettings, LanguageOut, LessonOut, ModuleOut, NavigationSettings, PageOut, PathOut, PlatformPageOut
from .footer_config import read_footer
from .navigation_config import NAVIGATION_PUBLISHED_KEY, read_navigation
from .auth import current_user
from .auth_routes import router as auth_router
from .student_routes import router as student_router
from .dashboard_routes import router as dashboard_router
from .admin_routes import public_homepage, router as admin_router
from .runner_routes import router as runner_router
from .challenge_routes import router as challenge_router
from .roadmap_routes import public_ready_clause, router as roadmap_router
from .project_routes import router as project_router
from .ai_routes import router as ai_router
from .gamification_routes import router as gamification_router
from .achievement_routes import router as achievement_router
from .certificate_routes import router as certificate_router
from .community_routes import router as community_router
from .live_class_routes import router as live_class_router
from .analytics_routes import router as analytics_router
from .operations_routes import router as operations_router
from .learning_intelligence_routes import router as learning_intelligence_router
from .career_routes import router as career_router
from .collaboration_routes import router as collaboration_router
from .ecosystem_routes import router as ecosystem_router
from .organization_routes import router as organization_router
from .security_routes import router as security_router
from .platform_security_routes import router as platform_security_router
from .platform_settings_routes import public_router as platform_settings_public_router, router as platform_settings_router
from .automation_routes import router as automation_router
from .content_studio_routes import router as content_studio_router
from .content_review_routes import router as content_review_router
from .lab_routes import router as lab_router
from .realtime_collaboration_routes import router as realtime_collaboration_router
from .cloud_lab_routes import router as cloud_lab_router
from .cybersecurity_routes import router as cybersecurity_router
from .mobile_routes import router as mobile_router
from .ai_companion_routes import router as ai_companion_router
from .phase31_routes import router as phase31_router
from .scalability_routes import router as scalability_router
from .marketplace_routes import router as marketplace_router
from .instructor_academy_routes import router as instructor_academy_router
from .student_success_routes import router as student_success_router
from .assessment_routes import router as assessment_router
from .career_network_routes import router as career_network_router
from .community_network_routes import router as community_network_router
from .gamification_network_routes import router as gamification_network_router
from .developer_tools_routes import router as developer_tools_router
from .media_storage import ensure_media_root
from .contact_routes import router as contact_router
from .legal_routes import router as legal_router
from .syntax_routes import router as syntax_router
from .notebook_routes import router as notebook_router
from .curriculum_quality_routes import router as curriculum_quality_router
from .notification_routes import admin_router as notification_admin_router, me_router as notification_me_router, preference_router as notification_preference_router
logging.basicConfig(level=settings.log_level, format="%(asctime)s %(levelname)s %(name)s %(message)s")
logger=logging.getLogger("codemaster.api")
app=FastAPI(title="CodeMaster Academy API", version="1.0.0")
app.mount(settings.media_url_prefix, StaticFiles(directory=ensure_media_root()), name="media")
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origin_list, allow_credentials=True, allow_methods=["GET","POST","PUT","PATCH","DELETE","OPTIONS"], allow_headers=["Content-Type","X-CSRF-Token"])

BURMESE_TEXT = re.compile(r"[\u1000-\u109f]")

def _lesson_payload(row: Lesson, locale: str = "en"):
    content_mm = row.content_mm or ""
    burmese_chars = len(BURMESE_TEXT.findall(content_mm))
    english_chars = len((row.content_en or "").strip())
    translation_status = "missing" if burmese_chars == 0 else ("partial" if english_chars and burmese_chars < max(20, english_chars // 5) else "available")
    fallback_used = locale == "my" and translation_status != "available"
    localized_title = row.title
    if locale == "my" and translation_status == "available":
        heading = re.search(r"^#\s+(.+)$", content_mm, re.MULTILINE)
        if heading:
            localized_title = heading.group(1).strip()
    return {"id": row.id, "title": localized_title, "slug": row.slug, "content_en": row.content_en, "content_mm": row.content_mm, "content": row.content_en if fallback_used or locale == "en" else content_mm, "order_index": row.order_index, "code_examples": row.code_examples, "requested_locale": locale, "resolved_locale": "en" if fallback_used else locale, "fallback_used": fallback_used, "translation_status": translation_status, "translation_available": translation_status == "available"}
@app.middleware("http")
async def request_context(request, call_next):
    request_id=request.headers.get("X-Request-ID") or str(uuid.uuid4())
    request.state.request_id = request_id
    started = time.perf_counter()
    try:
        response=await call_next(request)
    except Exception:
        duration_ms = (time.perf_counter() - started) * 1000
        logger.exception("request_failed request_id=%s method=%s path=%s duration_ms=%.1f error_category=internal_server_error", request_id, request.method, request.url.path, duration_ms)
        return JSONResponse(status_code=500, content={"detail": "Internal server error", "request_id": request_id}, headers={"X-Request-ID": request_id})
    duration_ms = (time.perf_counter() - started) * 1000
    response.headers["X-Request-ID"]=request_id
    response.headers["X-Response-Time-ms"] = f"{duration_ms:.1f}"
    response.headers["X-Content-Type-Options"]="nosniff"
    response.headers["Referrer-Policy"]="strict-origin-when-cross-origin"
    level = logging.WARNING if duration_ms >= settings.slow_request_ms else logging.INFO
    category = "success" if response.status_code < 400 else "client_error" if response.status_code < 500 else "server_error"
    logger.log(level, "request_complete request_id=%s method=%s path=%s status=%s duration_ms=%.1f error_category=%s", request_id, request.method, request.url.path, response.status_code, duration_ms, category)
    return response
app.include_router(auth_router); app.include_router(student_router); app.include_router(dashboard_router); app.include_router(admin_router); app.include_router(runner_router); app.include_router(challenge_router); app.include_router(roadmap_router); app.include_router(project_router); app.include_router(ai_router); app.include_router(gamification_router); app.include_router(achievement_router); app.include_router(certificate_router); app.include_router(community_router); app.include_router(live_class_router)
app.include_router(analytics_router); app.include_router(operations_router)
app.include_router(learning_intelligence_router)
app.include_router(career_router)
app.include_router(collaboration_router)
app.include_router(ecosystem_router)
app.include_router(organization_router)
app.include_router(security_router)
app.include_router(platform_security_router)
app.include_router(platform_settings_router)
app.include_router(platform_settings_public_router)
app.include_router(automation_router)
app.include_router(content_studio_router)
app.include_router(content_review_router)
app.include_router(lab_router)
app.include_router(realtime_collaboration_router)
app.include_router(cloud_lab_router)
app.include_router(cybersecurity_router)
app.include_router(mobile_router)
app.include_router(ai_companion_router)
app.include_router(phase31_router)
app.include_router(scalability_router)
app.include_router(marketplace_router)
app.include_router(instructor_academy_router)
app.include_router(student_success_router)
app.include_router(assessment_router)
app.include_router(career_network_router)
app.include_router(community_network_router)
app.include_router(gamification_network_router)
app.include_router(developer_tools_router)
app.include_router(syntax_router)
app.include_router(notebook_router)
app.include_router(curriculum_quality_router)
app.include_router(notification_admin_router)
app.include_router(notification_me_router)
app.include_router(notification_preference_router)
app.include_router(contact_router)
app.include_router(legal_router)
@app.get("/api/v1/health")
def health(db: Session=Depends(get_db)): db.execute(select(1)); return {"status":"ok","service":"codemaster-api"}
@app.get("/api/v1/ready")
def readiness(db: Session=Depends(get_db)):
    try:
        db.execute(select(1))
    except Exception as exc:
        logger.warning("readiness database check failed: %s", type(exc).__name__)
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Database is not ready") from exc
    return {"status": "ready", "database": "ok", "service": "codemaster-api"}
@app.get("/api/v1/site/branding", response_model=BrandingSettings)
def site_branding(db: Session=Depends(get_db)):
    row=db.scalar(select(PlatformSetting).where(PlatformSetting.key=="branding"))
    general=db.scalar(select(PlatformSetting).where(PlatformSetting.key=="platform:general"))
    general_values={}
    if general:
        try: general_values=json.loads(general.value_json or "{}")
        except (TypeError, ValueError, json.JSONDecodeError): general_values={}
    if not row:
        return BrandingSettings(website_name=general_values.get("website_name", "Learn-Coding"), tagline=general_values.get("website_tagline", BrandingSettings().tagline))
    try:
        values=json.loads(row.value_json or "{}")
        if "website_name" in general_values: values["website_name"] = general_values["website_name"]
        if "website_tagline" in general_values: values["tagline"] = general_values["website_tagline"]
        return BrandingSettings(**values)
    except (TypeError, ValueError, json.JSONDecodeError): return BrandingSettings()
@app.get("/api/v1/site/navigation", response_model=NavigationSettings)
def site_navigation(db: Session=Depends(get_db)):
    return read_navigation(db, NAVIGATION_PUBLISHED_KEY, public=True)
@app.get("/api/v1/site/homepage")
def site_homepage(db: Session=Depends(get_db)):
    return public_homepage(db)
@app.get("/api/v1/site/footer", response_model=FooterSettings)
@app.get("/api/platform/footer", response_model=FooterSettings)
def site_footer(db: Session=Depends(get_db)):
    footer = read_footer(db)
    footer.status = "published"
    return footer
@app.get("/api/v1/site/pages/{slug}", response_model=PlatformPageOut)
def site_page(slug: str, db: Session=Depends(get_db)):
    row=db.scalar(select(PlatformSetting).where(PlatformSetting.key==f"page:{slug}"))
    if not row: raise HTTPException(404, "Published page not found")
    try:
        page=PlatformPageOut.model_validate(json.loads(row.value_json or "{}"))
    except (TypeError, ValueError, json.JSONDecodeError):
        raise HTTPException(404, "Published page not found")
    if page.status != "published": raise HTTPException(404, "Published page not found")
    return page
@app.get("/api/v1/languages",response_model=list[LanguageOut])
def languages(db: Session=Depends(get_db)):
    rows = db.scalars(select(ProgrammingLanguage).where(ProgrammingLanguage.status == "active").order_by(ProgrammingLanguage.display_order, ProgrammingLanguage.name)).all()
    counts = dict(db.execute(select(Course.language_id, func.count(Course.id)).where(Course.published.is_(True)).group_by(Course.language_id)).all())
    return [{"id": row.id, "name": row.name, "slug": row.slug, "color": row.color, "published_course_count": counts.get(row.id, 0)} for row in rows]
@app.get("/api/v1/challenge-categories")
def challenge_categories(db: Session=Depends(get_db)): return db.scalars(select(ChallengeCategory).where(ChallengeCategory.status=="active").order_by(ChallengeCategory.name)).all()
@app.get("/api/v1/me/challenge-progress")
def my_challenge_progress(user: User=Depends(current_user), db: Session=Depends(get_db)):
    attempts=db.scalar(select(func.count(ChallengeSubmission.id)).where(ChallengeSubmission.user_id==user.id)) or 0
    solved=db.scalar(select(func.count(StudentChallengeProgress.id)).where(StudentChallengeProgress.user_id==user.id,StudentChallengeProgress.solved.is_(True))) or 0
    return {"attempts":attempts,"solved":solved,"acceptance_rate":round(solved / attempts * 100, 2) if attempts else 0}
@app.get("/api/v1/categories")
@app.get("/api/v1/course-categories")
def categories(db: Session=Depends(get_db)):
    rows = db.scalars(select(CourseCategory).where(CourseCategory.status == "active").order_by(CourseCategory.display_order, CourseCategory.name)).all()
    counts = dict(db.execute(select(Course.category_id, func.count(func.distinct(Course.id))).where(Course.published.is_(True)).group_by(Course.category_id)).all())
    return [{"id": row.id, "name": row.name, "slug": row.slug, "description": row.description or "", "published_course_count": counts.get(row.id, 0)} for row in rows]

def public_category_payload(row: CourseCategory, db: Session):
    count = db.scalar(select(func.count(func.distinct(Course.id))).where(Course.category_id == row.id, Course.published.is_(True))) or 0
    return {"id": row.id, "name": row.name, "slug": row.slug, "description": row.description or "", "status": row.status, "published_course_count": count}

@app.get("/api/v1/categories/{slug}")
def category_detail(slug: str, db: Session = Depends(get_db)):
    row = db.scalar(select(CourseCategory).where(CourseCategory.slug == slug, CourseCategory.status == "active"))
    if not row: raise HTTPException(404, "Category not found")
    return public_category_payload(row, db)

@app.get("/api/v1/categories/{slug}/courses", response_model=PageOut)
def category_courses(slug: str, search: str | None = None, difficulty: str | None = None, technology: str | None = None, sort: str = Query("title_asc", pattern=r"^(title_asc|title_desc|newest)$"), page: int = Query(1, ge=1), page_size: int = Query(12, ge=1, le=50), db: Session = Depends(get_db)):
    category = db.scalar(select(CourseCategory).where(CourseCategory.slug == slug, CourseCategory.status == "active"))
    if not category: raise HTTPException(404, "Category not found")
    filters = [Course.category_id == category.id, Course.published.is_(True)]
    if search:
        pattern = f"%{search.strip()}%"; filters.append(or_(Course.title.ilike(pattern), Course.display_title.ilike(pattern), Course.description.ilike(pattern), Course.short_description.ilike(pattern)))
    if difficulty: filters.append(Course.level.ilike(difficulty))
    if technology: filters.append(Course.language.has(ProgrammingLanguage.slug == technology))
    query = course_query().where(*filters); total = db.scalar(select(func.count(func.distinct(Course.id))).select_from(Course).where(*filters)) or 0
    ordering = {"title_asc": (Course.title.asc(), Course.id.asc()), "title_desc": (Course.title.desc(), Course.id.asc()), "newest": (Course.created_at.desc(), Course.id.desc())}[sort]
    rows = db.scalars(query.order_by(*ordering).offset((page - 1) * page_size).limit(page_size)).all(); ids = [row.id for row in rows]
    lesson_counts = dict(db.execute(select(CourseModule.course_id, func.count(Lesson.id)).join(Lesson, Lesson.module_id == CourseModule.id).where(CourseModule.course_id.in_(ids), Lesson.published.is_(True)).group_by(CourseModule.course_id)).all()) if ids else {}
    asset_ids = {asset_id for row in rows for asset_id in (row.card_logo_asset_id, row.card_cover_asset_id) if asset_id}; assets = {asset.id: asset for asset in db.scalars(select(MediaAsset).where(MediaAsset.id.in_(asset_ids))).all()} if asset_ids else {}
    return {"items": [course_payload(row, lesson_count=lesson_counts.get(row.id, 0), assets=assets) for row in rows], "page": page, "page_size": page_size, "total": total, "pages": math.ceil(total / page_size) if total else 0}
def course_query(): return select(Course).options(selectinload(Course.language),selectinload(Course.category)).where(Course.published.is_(True))
def pipe_values(value):
    return [item.strip() for item in (value or "").split("|") if item.strip()]
def media_url(asset):
    return f"/media/{asset.storage_key}" if asset and asset.status == "active" and asset.visibility == "public" else None
def course_payload(course, module_count=0, lesson_count=0, modules=None, instructors=None, related_courses=None, assets=None):
    assets = assets or {}
    logo = assets.get(course.card_logo_asset_id)
    cover = assets.get(course.card_cover_asset_id)
    payload={"id":course.id,"title":course.title,"display_title":course.display_title or course.title,"slug":course.slug,"description":course.description,"short_description":course.short_description or "","card_short_description":course.card_short_description or course.short_description or "","technology_name":course.technology_name or (course.language.name if course.language else ""),"card_logo_url":media_url(logo),"card_cover_url":media_url(cover) or course.thumbnail,"card_image_alt":course.card_image_alt or course.title,"show_rating":course.show_rating,"rating_average":None,"rating_count":0,"thumbnail":course.thumbnail,"level":course.level,"duration_minutes":course.duration_minutes,"status":course.status or ("published" if course.published else "draft"),"module_count":module_count,"lesson_count":lesson_count,"outcomes":course.outcomes,"requirements":course.requirements,"language":course.language,"category":course.category}
    if modules is not None:
        payload["target_audience"] = course.target_audience or ""
        payload["technologies"] = pipe_values(course.technologies)
        payload["instructors"] = instructors or []
        payload["faqs"] = [{"id":faq.id,"question":faq.question,"answer":faq.answer,"position":faq.position} for faq in getattr(course, "faqs", []) if faq.status == "published"]
        payload["related_courses"] = related_courses or []
        payload["modules"] = modules
    return payload
def public_modules(modules, summaries=False):
    result=[]
    for module in modules:
        lessons=[lesson for lesson in module.lessons if lesson.published and lesson.status != "archived"]
        result.append({"id":module.id,"title":module.title,"order_index":module.order_index,"lessons":[{"id":lesson.id,"title":lesson.title,"slug":lesson.slug,"order_index":lesson.order_index,"duration_minutes":lesson.duration_minutes} for lesson in lessons] if summaries else lessons})
    return result

def published_lesson_counts(db: Session, course_id: UUID):
    """Return database-backed curriculum counts for public course payloads.

    The public lesson list is intentionally published-only, but exposing the
    full count separately prevents draft records from being mistaken for
    missing records by admin tooling and diagnostics.
    """
    total, published, draft, archived = db.execute(
        select(
            func.count(Lesson.id),
            func.count(Lesson.id).filter(Lesson.published.is_(True), Lesson.status != "archived"),
            func.count(Lesson.id).filter(Lesson.published.is_(False), Lesson.status != "archived"),
            func.count(Lesson.id).filter(Lesson.status == "archived"),
        ).select_from(Lesson).join(CourseModule, Lesson.module_id == CourseModule.id)
        .where(CourseModule.course_id == course_id)
    ).one()
    return {"total_lessons": total or 0, "published_lessons": published or 0, "draft_lessons": draft or 0, "archived_lessons": archived or 0}
@app.get("/api/v1/courses",response_model=PageOut)
def courses(search: str|None=None, language: str|None=None, technology: str|None=None, level: str|None=None, difficulty: str|None=None, category: str|None=None, sort: str=Query("title_asc", pattern=r"^(title_asc|title_desc|newest|duration_asc|duration_desc)$"), page: int=Query(1,ge=1), page_size: int=Query(10,ge=1,le=50), db: Session=Depends(get_db)):
    if level and difficulty and level.lower() != difficulty.lower():
        raise HTTPException(status_code=422, detail="level and difficulty must match when both are provided")
    effective_level = difficulty or level
    filters = [Course.published.is_(True)]
    if search:
        pattern = f"%{search.strip()}%"
        filters.append(or_(Course.title.ilike(pattern), Course.description.ilike(pattern), Course.short_description.ilike(pattern)))
    selected_language = technology or language
    if selected_language:
        filters.append(Course.language.has(ProgrammingLanguage.slug == selected_language))
    if category:
        filters.append(Course.category.has(CourseCategory.slug == category))
    if effective_level:
        filters.append(Course.level.ilike(effective_level))
    query = course_query().where(*filters)
    count_query = select(func.count()).select_from(Course).where(*filters)
    order_by = {
        "title_asc": (Course.title.asc(), Course.id.asc()),
        "title_desc": (Course.title.desc(), Course.id.asc()),
        "newest": (Course.created_at.desc(), Course.id.desc()),
        "duration_asc": (Course.duration_minutes.asc(), Course.title.asc(), Course.id.asc()),
        "duration_desc": (Course.duration_minutes.desc(), Course.title.asc(), Course.id.asc()),
    }[sort]
    total=db.scalar(count_query) or 0
    rows=db.scalars(query.order_by(*order_by).offset((page-1)*page_size).limit(page_size)).all()
    course_ids=[row.id for row in rows]
    module_counts=dict(db.execute(select(CourseModule.course_id,func.count(CourseModule.id)).where(CourseModule.course_id.in_(course_ids)).group_by(CourseModule.course_id)).all()) if course_ids else {}
    lesson_counts=dict(db.execute(select(CourseModule.course_id,func.count(Lesson.id)).join(Lesson,Lesson.module_id==CourseModule.id).where(CourseModule.course_id.in_(course_ids),Lesson.published.is_(True)).group_by(CourseModule.course_id)).all()) if course_ids else {}
    asset_ids={asset_id for row in rows for asset_id in (row.card_logo_asset_id,row.card_cover_asset_id) if asset_id}; assets={asset.id:asset for asset in db.scalars(select(MediaAsset).where(MediaAsset.id.in_(asset_ids))).all()} if asset_ids else {}
    return {"items":[course_payload(row,module_counts.get(row.id,0),lesson_counts.get(row.id,0),assets=assets) for row in rows],"page":page,"page_size":page_size,"total":total,"pages":math.ceil(total/page_size) if total else 0}
@app.get("/api/v1/courses/{slug}",response_model=CourseDetailOut)
def course(slug: str, db: Session=Depends(get_db)):
    row=db.scalar(course_query().options(selectinload(Course.modules).selectinload(CourseModule.lessons).selectinload(Lesson.code_examples),selectinload(Course.faqs)).where(Course.slug==slug))
    if not row: raise HTTPException(404,"Published course not found")
    modules=public_modules(row.modules)
    instructor_rows=db.execute(select(User,UserProfile).join(CourseInstructor,CourseInstructor.user_id==User.id).outerjoin(UserProfile,UserProfile.user_id==User.id).where(CourseInstructor.course_id==row.id,User.role=="instructor",User.account_status=="active").order_by(User.display_name)).all()
    instructors=[{"id":user.id,"name":user.display_name,"avatar_url":profile.avatar_url if profile else None,"bio":profile.bio if profile else None} for user,profile in instructor_rows]
    asset_ids={asset_id for asset_id in (row.card_logo_asset_id,row.card_cover_asset_id) if asset_id}; assets={asset.id:asset for asset in db.scalars(select(MediaAsset).where(MediaAsset.id.in_(asset_ids))).all()} if asset_ids else {}
    payload = course_payload(row, len(modules), sum(len(module["lessons"]) for module in modules), modules, instructors, [], assets)
    payload.update(published_lesson_counts(db, row.id))
    return payload
@app.get("/api/v1/courses/{slug}/learning",response_model=CourseLearningOut)
def course_learning(slug: str, db: Session=Depends(get_db)):
    """Return course structure without downloading all lesson bodies."""
    row=db.scalar(course_query().options(selectinload(Course.modules).selectinload(CourseModule.lessons)).where(Course.slug==slug))
    if not row: raise HTTPException(404,"Published course not found")
    modules=public_modules(row.modules, summaries=True)
    payload = course_payload(row, len(modules), sum(len(module["lessons"]) for module in modules), modules)
    payload.update(published_lesson_counts(db, row.id))
    return payload
@app.get("/api/v1/courses/{slug}/lessons/{lesson_slug}",response_model=LessonOut)
def course_lesson(slug: str, lesson_slug: str, locale: str = Query("en", pattern=r"^(en|my)$"), db: Session=Depends(get_db)):
    # Accept old links that encoded the punctuation from pre-sanitized lesson
    # slugs. New links are generated without punctuation.
    lesson_slug = lesson_slug.rstrip("?&#")
    row=db.scalar(select(Lesson).join(CourseModule, Lesson.module_id==CourseModule.id).join(Course, CourseModule.course_id==Course.id).where(Course.slug==slug, Course.published.is_(True), Lesson.slug==lesson_slug, Lesson.published.is_(True)).options(selectinload(Lesson.code_examples)))
    if not row: raise HTTPException(404,"Published lesson not found")
    return _lesson_payload(row, locale)
@app.get("/api/v1/courses/{slug}/modules",response_model=list[ModuleOut])
def modules(slug: str, db: Session=Depends(get_db)):
    row=db.scalar(course_query().where(Course.slug==slug).options(selectinload(Course.modules).selectinload(CourseModule.lessons)))
    if not row: raise HTTPException(404,"Published course not found")
    return row.modules
@app.get("/api/v1/courses/{slug}/lessons",response_model=list[LessonOut])
def course_lessons(slug: str, locale: str = Query("en", pattern=r"^(en|my)$"), db: Session=Depends(get_db)):
    row=db.scalar(course_query().where(Course.slug==slug))
    if not row: raise HTTPException(404,"Published course not found")
    lessons = db.scalars(select(Lesson).join(CourseModule, Lesson.module_id==CourseModule.id).where(CourseModule.course_id==row.id, Lesson.published.is_(True)).options(selectinload(Lesson.code_examples)).order_by(CourseModule.order_index, Lesson.order_index)).all()
    return [_lesson_payload(item, locale) for item in lessons]
@app.get("/api/v1/lessons/{lesson_id}/examples",response_model=list[ExampleOut])
def lesson_examples(lesson_id: UUID, db: Session=Depends(get_db)):
    row=db.scalar(select(Lesson).join(CourseModule, Lesson.module_id==CourseModule.id).join(Course, CourseModule.course_id==Course.id).where(Lesson.id==lesson_id, Lesson.published.is_(True), Course.published.is_(True)).options(selectinload(Lesson.code_examples)))
    if not row: raise HTTPException(404,"Published lesson not found")
    return row.code_examples
@app.get("/api/v1/lessons/{lesson_id}",response_model=dict)
def lesson(lesson_id: UUID, db: Session=Depends(get_db)):
    row=db.scalar(select(Lesson).join(CourseModule, Lesson.module_id==CourseModule.id).join(Course, CourseModule.course_id==Course.id).options(selectinload(Lesson.code_examples)).where(Lesson.id==lesson_id,Lesson.published.is_(True),Course.published.is_(True)))
    if not row: raise HTTPException(404,"Published lesson not found")
    return row
@app.get("/api/v1/paths",response_model=list[PathOut])
def paths(db: Session=Depends(get_db)):
    """Compatibility alias for clients that still use the old paths endpoint."""
    rows=db.scalars(select(CareerRoadmap).where(public_ready_clause()).order_by(CareerRoadmap.title)).all()
    return [PathOut(id=row.id,title=row.title,slug=row.slug,description=row.description_en) for row in rows]
