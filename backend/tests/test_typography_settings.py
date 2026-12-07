import pytest
from pydantic import ValidationError

from app.models import AdminAuditLog, PlatformSettingHistory, User
from app.platform_settings_service import FONT_STACKS, public_config, save_settings_group
from app.auth import password_hasher
from app.schemas import PlatformTypographySettings


def test_typography_defaults_and_allowlisted_stacks():
    values = PlatformTypographySettings()
    assert values.body_font_size == 16
    assert values.heading_font_size == 32
    assert values.code_font_size == 14
    assert values.body_line_height == 1.6
    assert values.english_font_family in FONT_STACKS["english"]
    assert values.myanmar_font_family in FONT_STACKS["myanmar"]
    assert values.code_font_family in FONT_STACKS["code"]


@pytest.mark.parametrize("payload", [
    {"english_font_family": "remote_url"},
    {"body_font_size": 13},
    {"heading_font_size": 45},
    {"code_font_size": 21},
    {"body_line_height": 1.5},
])
def test_typography_rejects_unapproved_values(payload):
    with pytest.raises(ValidationError):
        PlatformTypographySettings.model_validate(payload)


def test_public_config_exposes_only_sanitized_typography(client):
    with client.session_factory() as db:
        typography = public_config(db)["typography"]
    assert typography["english_font_family"] == "inter"
    assert typography["body_font_size"] == 16
    assert typography["font_stacks"]["code"].endswith("monospace")
    assert "version" not in typography
    assert "history" not in typography


def test_typography_save_persists_version_and_audit(client):
    with client.session_factory() as db:
        actor = User(email="typography-admin@example.com", email_normalized="typography-admin@example.com", password_hash=password_hasher.hash("admin-pass-123"), display_name="Typography Admin", role="platform_admin", account_status="active")
        db.add(actor); db.flush()
        saved = save_settings_group(db, actor, "typography", {"body_font_size": 18, "code_font_family": "fira_code"}, 0, "Test typography persistence", "test-typography")
        db.commit()
        assert saved["version"] == 1
        assert saved["values"]["body_font_size"] == 18
        assert db.query(PlatformSettingHistory).filter_by(category="typography", version=1).count() == 1
        assert db.query(AdminAuditLog).filter(AdminAuditLog.metadata_json.contains("typography")).count() == 1
