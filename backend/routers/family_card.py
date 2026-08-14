import uuid
import logging
from datetime import datetime
from typing import List
from fastapi import APIRouter, HTTPException

from models.family_card import (
    FamilyCard,
    FamilyCardItem,
    CreateDraftRequest,
    ApproveCardRequest,
    FamilyRespondRequest,
)
from models.user import DEMO_USER
from services.llm_gateway import llm_gateway

router = APIRouter(prefix="/family-card", tags=["家情卡"])
logger = logging.getLogger(__name__)

# Demo：内存存储
_store: dict[str, dict] = {}

ITEM_TYPE_LABEL = {
    "message": "想说的话",
    "happy_event": "开心的事",
    "reminder": "小提醒",
}


def _build_preview(card: dict) -> str:
    items = [i for i in card.get("items", []) if i.get("approved", True)]
    parts = [f"【晚晴 · 来自{DEMO_USER.name}】发给{card['recipient_name']}"]
    for item in items:
        t = item["item_type"]
        c = item["content"]
        if t == "message":
            parts.append(f"\n{DEMO_USER.name}让我转告您：\n「{c}」")
        elif t == "happy_event":
            parts.append(f"\n{DEMO_USER.name}开心的事：\n「{c}」")
        elif t == "reminder":
            parts.append(f"\n{DEMO_USER.name}的提醒：\n「{c}」")
    parts.append(f"\n\n以上内容经{DEMO_USER.name}确认授权发送")
    parts.append("由晚晴 AI 整理 · 晚晴是 AI 助手")
    return "\n".join(parts)


@router.post("/draft")
async def create_draft(req: CreateDraftRequest):
    """Step 1-3：生成家情卡草稿"""
    draft = await llm_gateway.generate_family_card_draft(
        user_name=DEMO_USER.name,
        recipient_name=req.recipient_name,
        conversation_content=req.conversation_snippet,
        intention=req.intention,
    )

    card_id = f"card_{uuid.uuid4().hex[:8]}"
    items = []
    idx = 0
    for field, item_type in [
        ("main_message", "message"),
        ("happy_event", "happy_event"),
        ("reminder", "reminder"),
    ]:
        val = draft.get(field)
        if val:
            items.append({"id": idx, "content": val, "item_type": item_type, "approved": False})
            idx += 1

    card = {
        "card_id": card_id,
        "user_id": req.user_id,
        "recipient_name": req.recipient_name,
        "items": items,
        "status": "draft",
        "created_at": datetime.now().isoformat(),
    }
    _store[card_id] = card
    return {"card_id": card_id, "draft": card}


@router.post("/{card_id}/approve")
async def approve_card(card_id: str, req: ApproveCardRequest):
    """Step 4-5：老人确认"""
    card = _store.get(card_id)
    if not card:
        raise HTTPException(404, "家情卡不存在")

    approved = []
    for item in card["items"]:
        if item["id"] in req.approved_ids:
            item["approved"] = True
            approved.append(item)

    if not approved:
        card["status"] = "cancelled"
        _store[card_id] = card
        return {"success": True, "status": "cancelled"}

    card["status"] = "approved"
    card["approved_items"] = approved
    _store[card_id] = card
    return {"success": True, "status": "approved", "preview": _build_preview(card)}


@router.post("/{card_id}/send")
async def send_card(card_id: str):
    """Step 6：发送（Demo 模拟）"""
    card = _store.get(card_id)
    if not card:
        raise HTTPException(404, "家情卡不存在")
    if card["status"] != "approved":
        raise HTTPException(400, "家情卡未经确认")

    card["status"] = "sent"
    card["sent_at"] = datetime.now().isoformat()
    _store[card_id] = card

    return {
        "success": True,
        "message": f"已发给{card['recipient_name']}",
        "preview": _build_preview(card),
        "note": "[Demo] 生产环境将通过微信订阅消息发送",
    }


@router.post("/{card_id}/family-respond")
async def family_respond(card_id: str, req: FamilyRespondRequest):
    """Step 7：家人回应（Demo 模拟）"""
    card = _store.get(card_id)
    if not card:
        raise HTTPException(404, "家情卡不存在")

    card["status"] = "responded"
    card["family_response"] = req.response_text
    card["responded_at"] = datetime.now().isoformat()
    _store[card_id] = card

    return {
        "success": True,
        "notify_elder": (
            f"{card['recipient_name']}回复您了！\n"
            f"她说：「{req.response_text}」\n"
            "要不要现在给她打个视频？"
        ),
        "connection_complete": True,
    }


@router.get("/{card_id}")
async def get_card(card_id: str):
    card = _store.get(card_id)
    if not card:
        raise HTTPException(404, "家情卡不存在")
    return card
