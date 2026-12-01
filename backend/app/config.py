from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "postgresql://postgres:postgres@127.0.0.1:5433/healthsync"

    @field_validator("database_url", mode="before")
    @classmethod
    def strip_database_url(cls, v: str) -> str:
        return (v or "").strip()
    openai_api_key: str = ""
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    # Vercel rejects request bodies over 4.5 MB, so uploads are capped at 4 MB.
    max_upload_mb: int = 4

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


settings = Settings()
