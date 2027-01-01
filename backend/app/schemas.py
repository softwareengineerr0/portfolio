"""The data that the API accepts."""

from typing import Annotated

from pydantic import BaseModel, EmailStr, StringConstraints

# Keep these the same as in frontend/src/components/sections/contact-form.tsx
MAX_MESSAGE_LENGTH = 4096

Message = Annotated[
    str,
    StringConstraints(strip_whitespace=True, min_length=1, max_length=MAX_MESSAGE_LENGTH),
]


class ContactMessage(BaseModel):
    email: EmailStr
    message: Message
    # A hidden field in the form. People leave it empty, but spam bots fill it in.
    website: str = ""
