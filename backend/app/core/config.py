from pydantic_settings import BaseSettings
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent.parent


class Settings(BaseSettings):
    # Приложение
    APP_NAME: str = "AI-Пульмонолог"
    APP_VERSION: str = "0.1.0"
    DEBUG: bool = True

    # CORS — в проде заменить на реальный домен
    ALLOWED_ORIGINS: list[str] = ["http://localhost:5173", "http://localhost:3000"]

    # ML
    MODEL_PATH: str = str(BASE_DIR / "models" / "model.pt")
    MODEL_INPUT_SIZE: tuple[int, int] = (224, 224)
    MOCK_MODE: bool = False  # True = мок, False = реальная модель

    # Лимиты загрузки
    MAX_IMAGE_SIZE_MB: int = 10

    class Config:
        env_file = ".env"


settings = Settings()