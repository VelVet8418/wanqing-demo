import logging
from datetime import datetime
from fastapi import APIRouter

from models.user import ChatRequest, ChatResponse, DEMO_USER
from services.llm_gateway import llm_gateway
from services.memory_service import memory_service
from services.emotion_service import emotion_service
from services.prompt_manager import prompt_manager

router = APIRouter(prefix="/chat", tags=["对话"])
logger = logging.getLogger(__name__)


@router.post("/send", response_model=ChatResponse)
async def send_message(req: ChatRequest):
    """
    核心对话接口
    流程：情绪检测 → 危机判断 → 记忆检索 → LLM 生成 → 记忆提取
    """
    # ── Step 1: 情绪检测 ─────────────────────
    emo = await emotion_service.process(req.message)

    # ── Step 2: 危机情形直接返回固定话术 ────────
    if emo["bypass_llm"]:
        return ChatResponse(
            response=emo["fixed_response"],
            emotion_detected=emo["emotion"],
            action_type="crisis",
        )

    # ── Step 3: 检索记忆 ─────────────────────
    memories = await memory_service.retrieve(
        user_id=req.user_id,
        query=req.message,
        n=2,
        confirmed_only=True,
    )
    memories_text = memory_service.format_for_prompt(memories)

    # ── Step 4: 构建 System Prompt ───────────
    now = datetime.now().strftime("%Y年%m月%d日 %H:%M")
    system = prompt_manager.format_main(
        user_name=DEMO_USER.name,
        emotion_baseline=emo["emotion"],
        retrieved_memories=memories_text,
        current_time=now,
        weather="天气不错",
        reminders="暂无特殊提醒",
    )

    # ── Step 5: 构建消息历史 ─────────────────
    history = [
        {"role": m.role, "content": m.content}
        for m in req.conversation_history[-8:]
    ]
    history.append({"role": "user", "content": req.message})

    # ── Step 6: LLM 生成 ─────────────────────
    reply = await llm_gateway.chat(system_prompt=system, history=history)

    # ── Step 7: 异步提取记忆候选 ─────────────
    memory_suggestions: list = []
    family_card_suggestion = None
    action_type = "normal"

    try:
        snippet = "\n".join(
            f"{m.role}: {m.content}" for m in req.conversation_history[-4:]
        )
        snippet += f"\nuser: {req.message}\nassistant: {reply}"

        extracted = await llm_gateway.extract_memories(snippet)

        if extracted.get("memorable_quote"):
            memory_suggestions.append({
                "content": extracted["memorable_quote"],
                "type": "quote",
            })
        for ev in (extracted.get("events") or [])[:1]:
            memory_suggestions.append({"content": ev, "type": "event"})

        if extracted.get("suggest_share_to_family"):
            action_type = "suggest_share"
            family_card_suggestion = {
                "reason": extracted.get("share_reason", "有值得家人知道的内容"),
                "recipient": (
                    DEMO_USER.family_members[0].name
                    if DEMO_USER.family_members
                    else "家人"
                ),
            }

    except Exception as e:
        logger.warning(f"记忆提取异常（不影响主流程）: {e}")

    if memory_suggestions and action_type == "normal":
        action_type = "suggest_memory"

    return ChatResponse(
        response=reply,
        emotion_detected=emo["emotion"],
        memory_suggestions=memory_suggestions,
        family_card_suggestion=family_card_suggestion,
        action_type=action_type,
    )


@router.get("/wakeup/{user_id}")
async def morning_wakeup(user_id: str):
    """晨间唤醒内容生成"""
    memories = await memory_service.retrieve(
        user_id=user_id,
        query="昨天 今天 最近",
        n=1,
        confirmed_only=True,
    )
    yesterday = memories[0]["content"] if memories else "暂无"

    text = await llm_gateway.generate_morning_wakeup(
        user_name=DEMO_USER.name,
        yesterday_memory=yesterday,
        weather="天气不错，适合出门走走",
        special_date="无",
        family_gap=3,
    )

    return {
        "wakeup_message": text,
        "user_name": DEMO_USER.name,
        "time": datetime.now().strftime("%H:%M"),
        "reminders": [
            {"type": "medication", "content": "记得吃降压药", "time": "08:00"}
        ],
    }
