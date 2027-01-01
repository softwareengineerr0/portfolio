"""Settings. They come from environment variables or the backend/.env file."""

from functools import lru_cache
from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    environment: Literal["development", "production"] = "development"

    # Websites that may use this API, separated by commas
    allowed_origins: str = "http://localhost:3000"

    # How many messages one visitor can send in an hour
    messages_per_hour: int = 5

    # Email. Without these, messages are only printed in the terminal (development).
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    contact_to: str = ""

    @property
    def origins(self) -> list[str]:
        return [origin.strip() for origin in self.allowed_origins.split(",") if origin.strip()]

    @property
    def can_send_email(self) -> bool:
        return all([self.smtp_host, self.smtp_user, self.smtp_password, self.contact_to])


@lru_cache
def get_settings() -> Settings:
    return Settings()
