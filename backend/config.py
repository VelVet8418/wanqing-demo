import os
from pydantic_settings import BaseSettings
from functools import lru_cache
from typing import List
import json


class Settings(BaseSettings):
    # 服务端口（支持 Railway 等平台注入环境变量）
    PORT: int = 8000

    # SiliconFlow / LLM
    SILICONFLOW_API_KEY: str = ""
    SILICONFLOW_BASE_URL: str = "https://api.siliconflow.cn/v1"
    LLM_MODEL: str = "deepseek-ai/DeepSeek-V3.2"

    # 存储
    CHROMA_PERSIST_DIR: str = "./data/chroma_db"
    DATABASE_URL: str = "sqlite+aiosqlite:///./data/wanqing.db"

    # 应用
    APP_ENV: str = "demo"
    CORS_ORIGINS: List[str] = ["http://localhost:5173", "http://localhost:3000"]

    # 记忆
    MAX_MEMORIES_PER_RESPONSE: int = 2
    MEMORY_CONFIDENCE_THRESHOLD: float = 0.7

    class Config:
        env_file = (
            os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env"),
            ".env",
        )
        env_file_encoding = "utf-8"
        extra = "ignore"

    @property
    def is_demo(self) -> bool:
        return self.APP_ENV == "demo"


@lru_cache()
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
