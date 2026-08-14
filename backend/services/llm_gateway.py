import json
import logging
from typing import List, Dict, Any, Optional
from openai import AsyncOpenAI
from config import settings
from services.prompt_manager import prompt_manager

logger = logging.getLogger(__name__)


class LLMGateway:
    """
    模型网关 —— 统一管理所有 LLM 调用
    使用 SiliconFlow + DeepSeek-V3.2
    """

    def __init__(self):
        self.client = AsyncOpenAI(
            api_key=settings.SILICONFLOW_API_KEY,
            base_url=settings.SILICONFLOW_BASE_URL,
        )
        self.model = settings.LLM_MODEL
        logger.info(f"LLM Gateway 初始化: model={self.model}")

    # ────────────────────────────────────────
    # 基础调用
    # ────────────────────────────────────────
    async def _call(
        self,
        messages: List[Dict[str, str]],
        temperature: float = 0.8,
        max_tokens: int = 500,
        json_mode: bool = False,
    ) -> str:
        """底层调用，统一错误处理"""
        kwargs: Dict[str, Any] = dict(
            model=self.model,
            messages=messages,
            temperature=temperature,
            max_tokens=max_tokens,
        )
        if json_mode:
            kwargs["response_format"] = {"type": "json_object"}

        try:
            resp = await self.client.chat.completions.create(**kwargs)
            return resp.choices[0].message.content.strip()
        except Exception as e:
            logger.error(f"LLM 调用失败: {e}")
            if json_mode:
                return "{}"
            return "稍等一下，我想想怎么说......"

    async def _call_json(
        self,
        messages: List[Dict[str, str]],
        temperature: float = 0.3,
        max_tokens: int = 600,
    ) -> dict:
        raw = await self._call(messages, temperature, max_tokens, json_mode=True)
        try:
            return json.loads(raw)
        except json.JSONDecodeError:
            logger.error(f"JSON 解析失败，原始内容: {raw}")
            return {}

    # ────────────────────────────────────────
    # 对外接口
    # ────────────────────────────────────────
    async def chat(
        self,
        system_prompt: str,
        history: List[Dict[str, str]],
        temperature: float = 0.8,
    ) -> str:
        """核心对话"""
        messages = [{"role": "system", "content": system_prompt}, *history]
        return await self._call(messages, temperature=temperature, max_tokens=500)

    async def extract_memories(self, conversation: str) -> dict:
        """从对话提取记忆候选"""
        prompt = prompt_manager.MEMORY_EXTRACT.format(conversation=conversation)
        return await self._call_json(
            [{"role": "user", "content": prompt}],
            temperature=0.2,
        )

    async def classify_emotion(self, text: str) -> dict:
        """情绪分类"""
        prompt = prompt_manager.EMOTION_CLASSIFY.format(text=text)
        result = await self._call_json(
            [{"role": "user", "content": prompt}],
            temperature=0.1,
            max_tokens=150,
        )
        return result or {
            "emotion": "平静",
            "confidence": 0.5,
            "crisis_signal": False,
            "crisis_type": "none",
        }

    async def generate_family_card_draft(
        self,
        user_name: str,
        recipient_name: str,
        conversation_content: str,
        intention: str,
    ) -> dict:
        """生成家情卡草稿"""
        prompt = prompt_manager.FAMILY_CARD_DRAFT.format(
            user_name=user_name,
            recipient_name=recipient_name,
            conversation_content=conversation_content,
            intention=intention,
        )
        result = await self._call_json(
            [{"role": "user", "content": prompt}],
            temperature=0.6,
            max_tokens=300,
        )
        return result or {"main_message": "想联系您", "happy_event": None, "reminder": None}

    async def generate_morning_wakeup(self, **kwargs) -> str:
        """生成晨间唤醒"""
        prompt = prompt_manager.format_morning(**kwargs)
        return await self._call(
            [
                {"role": "system", "content": "你是晚晴，一个温暖的 AI 家庭助手。"},
                {"role": "user", "content": prompt},
            ],
            temperature=0.9,
            max_tokens=150,
        )

    async def generate_story(self, conversation: str, category: str) -> dict:
        """生成人生故事"""
        from services.prompt_manager import prompt_manager as pm
        prompt = pm.STORY_GENERATE.format(
            conversation=conversation, category=category
        )
        result = await self._call_json(
            [{"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=400,
        )
        return result or {
            "title": "我的故事",
            "content": "这是一段珍贵的记忆。",
            "memorable_quote": "",
        }


llm_gateway = LLMGateway()
