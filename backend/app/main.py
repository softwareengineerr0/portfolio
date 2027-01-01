"""The API of the portfolio. Start it with: uvicorn app.main:app --reload"""

import logging
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware

from .config import Settings, get_settings
from .mailer import EmailNotSent, send_contact_email
from .rate_limit import RateLimiter
from .schemas import ContactMessage

logger = logging.getLogger("uvicorn.error")
rate_limiter = RateLimiter()

app = FastAPI(title="Portfolio API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_settings().origins,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.get("/api/health")
def health() -> dict[str, str]:
    """Shows that the API is running."""
    return {"status": "ok"}


@app.post("/api/contact", status_code=status.HTTP_202_ACCEPTED)
def contact(
    contact_message: ContactMessage,
    request: Request,
    settings: Annotated[Settings, Depends(get_settings)],
) -> dict[str, str]:
    """Receives a message from the contact form."""
    if contact_message.website:
        # A spam bot. Say that it worked, so the bot doesn't try another way.
        return {"status": "sent"}

    visitor = request.client.host if request.client else "unknown"
    if not rate_limiter.allow(visitor, settings.messages_per_hour):
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "Too many messages")

    try:
        send_contact_email(contact_message, settings)
    except EmailNotSent as error:
        logger.error("Message was not sent: %s", error)
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Message was not sent") from error

    return {"status": "sent"}
