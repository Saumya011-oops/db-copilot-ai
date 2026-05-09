from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "DB Copilot AI"
    secret_key: str = "dev-secret-key"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24
    database_url: str = "sqlite:///./dbcopilot.db"
    gemini_api_key: str = ""
    gemini_model: str = "gemini-2.5-flash"
    encryption_key: str = "FfgHgXxOQlAWt5Z2ZTwAC92Sbj0ltmimfCHgC5IjWgc="
    cors_origins: list[str] = Field(
        default_factory=lambda: [
            "http://localhost:3000",
            "http://127.0.0.1:3000",
            "http://localhost:5173",
            "http://127.0.0.1:5173",
        ]
    )
    query_row_limit: int = 500
    query_retry_limit: int = 1

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )


settings = Settings()
