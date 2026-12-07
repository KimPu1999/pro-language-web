from datetime import datetime, timezone

from app.auth import password_hasher
from app.models import User


def admin_login(client):
    with client.session_factory() as db:
        db.add(User(email="course-count-admin@example.com", email_normalized="course-count-admin@example.com", password_hash=password_hasher.hash("admin-pass-123"), display_name="Course Count Admin", role="admin", account_status="active", email_verified_at=datetime.now(timezone.utc)))
        db.commit()
    response = client.post("/api/v1/auth/login", json={"email": "course-count-admin@example.com", "password": "admin-pass-123"})
    assert response.status_code == 200
    return client.cookies.get("cm_csrf")


def test_dashboard_and_course_list_share_database_total(client):
    csrf = admin_login(client)
    dashboard = client.get("/api/v1/admin/dashboard")
    listing = client.get("/api/v1/admin/courses?page=1&page_size=10&sort=title")
    overview = client.get("/api/v1/admin/courses/overview")
    assert dashboard.status_code == 200
    assert listing.status_code == 200
    assert overview.status_code == 200
    assert dashboard.json()["total_courses"] == listing.json()["total"] == 1
    assert overview.json()["total_courses"] == 1
    assert listing.json()["page_size"] == 10
    assert listing.json()["pages"] == 1
    assert len(listing.json()["items"]) == 1
    assert csrf
