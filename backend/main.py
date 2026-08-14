import logging
import os
import sys
from contextlib import asynccontextmanager

if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from routers import chat, memory, family_card, story, wakeup

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # 启动时初始化
    os.makedirs("./data/chroma_db", exist_ok=True)
    logger.info("🌅 晚晴后端服务启动")
    logger.info(f"   环境: {settings.APP_ENV}")
    logger.info(f"   模型: {settings.LLM_MODEL}")
    yield
    logger.info("晚晴后端服务停止")


app = FastAPI(
    title="晚晴 API",
    description="由老人掌控的 AI 家庭连接助手",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat.router, prefix="/api")
app.include_router(memory.router, prefix="/api")
app.include_router(family_card.router, prefix="/api")
app.include_router(story.router, prefix="/api")
app.include_router(wakeup.router, prefix="/api")


@app.get("/")
async def root():
    return {
        "product": "晚晴 Wǎnqíng",
        "version": "2.0.0",
        "tagline": "由老人掌控的 AI 家庭连接助手",
        "status": "running",
        "model": settings.LLM_MODEL,
    }


@app.get("/health")
@app.get("/api/health")
async def health():
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=settings.PORT, reload=True)
