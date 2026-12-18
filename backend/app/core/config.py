
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    DATABASE_URL: str
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REQUIRE_WHITELIST: bool = False
    AUTO_APPROVE: bool = False

    model_config = SettingsConfigDict(env_file=".env")


settings = Settings()
