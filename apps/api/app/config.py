from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(ROOT / ".env", ROOT / ".env.local"),
        extra="ignore",
    )

    database_url: str = "postgresql+psycopg://aman:aman@127.0.0.1:5432/aman"
    github_username: str = "mohdaman892"
    github_token: str = ""
    ollama_base_url: str = "http://127.0.0.1:11434"
    ollama_model: str = "qwen3.5:4b"
    llm_provider: str = "ollama"
    gemini_api_key: str = ""
    gemini_model: str = "gemini-3.5-flash"
    knowledge_dir: Path = ROOT / "data" / "knowledge"
    chat_daily_limit: int = 5
    quota_timezone: str = "Asia/Kolkata"
    quota_salt: str = "aman-dev-local"
    chat_max_input_chars: int = 1500
    chat_max_history: int = 6


settings = Settings()
