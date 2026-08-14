import logging
from services.llm_gateway import llm_gateway
from services.prompt_manager import prompt_manager

logger = logging.getLogger(__name__)

# 危机关键词（规则层，毫秒级）
CRISIS_KEYWORDS = {
    "self_harm": ["不想活", "死了算了", "活着没意思", "不想活了", "自杀", "了结"],
    "fraud": ["转账", "汇款", "公安局打来", "被骗了", "要我转钱", "账户异常", "冻结账户"],
}

EMOTION_STRATEGIES = {
    "开心": {"type": "celebrate", "suggest_memory": True, "suggest_family": False},
    "平静": {"type": "normal", "suggest_memory": False, "suggest_family": False},
    "低落": {"type": "listen", "suggest_memory": False, "suggest_family": False},
    "担忧": {"type": "clarify", "suggest_memory": False, "suggest_family": True},
    "悲伤": {"type": "accompany", "suggest_memory": False, "suggest_family": False},
    "危机": {"type": "crisis", "use_fixed_response": True},
}


class EmotionService:
    def _check_keywords(self, text: str) -> dict:
        """第一层：关键词规则"""
        for crisis_type, keywords in CRISIS_KEYWORDS.items():
            for kw in keywords:
                if kw in text:
                    return {"triggered": True, "crisis_type": crisis_type}
        return {"triggered": False, "crisis_type": "none"}

    async def process(self, text: str) -> dict:
        """完整情绪处理流水线"""
        # 第一层
        kw = self._check_keywords(text)
        if kw["triggered"]:
            crisis_type = kw["crisis_type"]
            return {
                "emotion": "危机",
                "crisis_signal": True,
                "crisis_type": crisis_type,
                "strategy": EMOTION_STRATEGIES["危机"],
                "fixed_response": prompt_manager.get_crisis(crisis_type),
                "bypass_llm": True,
            }

        # 第二层：LLM 分类
        result = await llm_gateway.classify_emotion(text)
        emotion = result.get("emotion", "平静")
        strategy = EMOTION_STRATEGIES.get(emotion, EMOTION_STRATEGIES["平静"])

        return {
            "emotion": emotion,
            "crisis_signal": False,
            "crisis_type": "none",
            "strategy": strategy,
            "bypass_llm": False,
        }


emotion_service = EmotionService()
