import smtplib

import pytest
from fastapi.testclient import TestClient

from app.config import Settings, get_settings
from app.main import app, rate_limiter

client = TestClient(app)
VALID = {"email": "visitor@example.com", "message": "Hello Umair!"}
EMAIL_SETTINGS = {
    "smtp_host": "smtp.example.com",
    "smtp_user": "me@example.com",
    "smtp_password": "not-a-real-password",
    "contact_to": "me@example.com",
}


def use_settings(**values):
    settings = Settings(_env_file=None, **values)
    app.dependency_overrides[get_settings] = lambda: settings


@pytest.fixture(autouse=True)
def clean_start():
    rate_limiter.reset()
    use_settings()
    yield
    app.dependency_overrides.clear()


class FakeSMTP:
    sent = []

    def __init__(self, *args, **kwargs):
        pass

    def __enter__(self):
        return self

    def __exit__(self, *args):
        pass

    def starttls(self, context):
        pass

    def login(self, user, password):
        pass

    def send_message(self, email):
        FakeSMTP.sent.append(email)


def test_health():
    assert client.get("/api/health").json() == {"status": "ok"}


def test_valid_message_is_accepted():
    response = client.post("/api/contact", json=VALID)
    assert response.status_code == 202


@pytest.mark.parametrize(
    "change",
    [
        {"email": "not-an-email"},
        {"email": "a@example.com\nBcc: other@example.com"},
        {"message": ""},
        {"message": "   "},
        {"message": "a" * 4097},
    ],
)
def test_wrong_data_is_refused(change):
    assert client.post("/api/contact", json=VALID | change).status_code == 422


def test_email_is_sent(monkeypatch):
    FakeSMTP.sent = []
    monkeypatch.setattr(smtplib, "SMTP", FakeSMTP)
    use_settings(**EMAIL_SETTINGS)

    assert client.post("/api/contact", json=VALID).status_code == 202
    [email] = FakeSMTP.sent
    assert email["Reply-To"] == "visitor@example.com"
    assert email["To"] == "me@example.com"
    assert email.get_content().strip() == "Hello Umair!"


def test_spam_bot_is_ignored(monkeypatch):
    FakeSMTP.sent = []
    monkeypatch.setattr(smtplib, "SMTP", FakeSMTP)
    use_settings(**EMAIL_SETTINGS)

    response = client.post("/api/contact", json=VALID | {"website": "https://spam.example"})
    assert response.status_code == 202
    assert FakeSMTP.sent == []


def test_too_many_messages():
    use_settings(messages_per_hour=2)
    codes = [client.post("/api/contact", json=VALID).status_code for _ in range(3)]
    assert codes == [202, 202, 429]


def test_missing_email_settings_in_production():
    use_settings(environment="production")
    assert client.post("/api/contact", json=VALID).status_code == 503


def test_email_server_error(monkeypatch):
    def broken(*args, **kwargs):
        raise OSError("no connection")

    monkeypatch.setattr(smtplib, "SMTP", broken)
    use_settings(**EMAIL_SETTINGS)
    assert client.post("/api/contact", json=VALID).status_code == 503


def test_only_my_website_can_use_the_api():
    headers = {"Origin": "https://other.example", "Access-Control-Request-Method": "POST"}
    response = client.options("/api/contact", headers=headers)
    assert "access-control-allow-origin" not in response.headers
