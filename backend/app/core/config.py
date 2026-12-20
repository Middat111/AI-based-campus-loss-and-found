
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    DATABASE_URL: str
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REQUIRE_WHITELIST: bool = False
    AUTO_APPROVE: bool = False
    CLOUDINARY_CLOUD_NAME: str = "f3ljvatp"
    CLOUDINARY_API_KEY: str = "475474536638982"
    CLOUDINARY_API_SECRET: str = "5QG5bX1UG2wS2YdEnGj-LAx0rbg"

    model_config = SettingsConfigDict(env_file=".env")


settings = Settings()
