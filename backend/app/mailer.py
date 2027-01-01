"""Sends contact messages by email."""

import logging
import smtplib
import ssl
from email.message import EmailMessage

from .config import Settings
from .schemas import ContactMessage

logger = logging.getLogger("uvicorn.error")


class EmailNotSent(Exception):
    """The message could not be sent."""


def send_contact_email(contact: ContactMessage, settings: Settings) -> None:
    if not settings.can_send_email:
        if settings.environment == "production":
            raise EmailNotSent("Email settings are missing")
        logger.info("New message from %s:\n%s", contact.email, contact.message)
        return

    email = EmailMessage()
    email["Subject"] = f"Portfolio message from {contact.email}"
    email["From"] = settings.smtp_user
    email["To"] = settings.contact_to
    email["Reply-To"] = contact.email
    email.set_content(contact.message)

    try:
        with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=10) as server:
            server.starttls(context=ssl.create_default_context())
            server.login(settings.smtp_user, settings.smtp_password)
            server.send_message(email)
    except (OSError, smtplib.SMTPException) as error:
        raise EmailNotSent(str(error)) from error
