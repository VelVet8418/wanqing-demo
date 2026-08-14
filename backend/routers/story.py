import uuid
import logging
from datetime import datetime
from typing import List
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from services.llm_gateway import llm_gateway

router = APIRouter(prefix="/story", tags=["故事"])
logger = logging.getLogger(__name__)

_stories: dict[str, dict] = {}

CATEGORIES = {
    "family": "家的故事",
    "youth": "年轻时候",
    "work": "工作那些年",
    "travel": "去过的地方",
    "life": "难忘的事",
    "message": "给孩子们的话",
}


class StoryCreate(BaseModel):
    user_id: str
    category: str
    conversation_snippet: str


@router.post("/generate")
async def generate_story(body: StoryCreate):
    """根据对话生成故事"""
    category_name = CATEGORIES.get(body.category, body.category)
    result = await llm_gateway.generate_story(
        conversation=body.conversation_snippet,
        category=category_name,
    )

    story_id = f"story_{uuid.uuid4().hex[:8]}"
    story = {
        "story_id": story_id,
        "user_id": body.user_id,
        "category": body.category,
        "category_name": category_name,
        "title": result.get("title", "我的故事"),
        "content": result.get("content", ""),
        "memorable_quote": result.get("memorable_quote", ""),
        "status": "draft",
        "created_at": datetime.now().isoformat(),
    }
    _stories[story_id] = story
    return story


@router.post("/{story_id}/confirm")
async def confirm_story(story_id: str):
    """老人确认存入故事库"""
    story = _stories.get(story_id)
    if not story:
        raise HTTPException(404, "故事不存在")
    story["status"] = "confirmed"
    story["confirmed_at"] = datetime.now().isoformat()
    _stories[story_id] = story
    return {"success": True, "story": story}


@router.get("/{user_id}/list")
async def list_stories(user_id: str):
    """获取用户故事列表"""
    stories = [s for s in _stories.values() if s["user_id"] == user_id and s["status"] == "confirmed"]
    stories.sort(key=lambda x: x.get("created_at", ""), reverse=True)

    grouped: dict[str, list] = {k: [] for k in CATEGORIES}
    for s in stories:
        cat = s.get("category", "life")
        if cat in grouped:
            grouped[cat].append(s)
    return {"total": len(stories), "grouped": grouped, "all": stories}


@router.delete("/{story_id}")
async def delete_story(story_id: str):
    if story_id not in _stories:
        raise HTTPException(404, "故事不存在")
    del _stories[story_id]
    return {"success": True}
