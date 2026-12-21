from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Settings read from environment variables (or ../.env locally).

    Pydantic converts and validates them: DB_SSL=true becomes the bool True,
    and a missing required value fails at startup instead of mid-request.
    """

    model_config = SettingsConfigDict(env_file="../.env", extra="ignore")

    database_url: str = "postgresql://loglens:loglens@127.0.0.1:5432/loglens"
    db_ssl: bool = False
    db_ca_path: str | None = None
    log_level: str = "info"


settings = Settings()
