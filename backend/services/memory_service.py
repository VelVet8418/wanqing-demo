import uuid
import math
import logging
import json
import os
from datetime import datetime
from typing import List, Optional
from difflib import SequenceMatcher

from config import settings

logger = logging.getLogger(__name__)

# ── 预置 Demo 记忆 ──────────────────────────
DEMO_MEMORIES_PATH = os.path.join(os.path.dirname(__file__), "..", "data", "demo_memories.json")


class MemoryService:
    """
    记忆系统 —— 纯 Python 内存实现（Demo 版）
    使用文本相似度替代向量检索，无需 ChromaDB / C++ 编译
    """

    def __init__(self):
        self._store: dict[str, dict] = {}  # memory_id -> {document, metadata}
        self._load_demo_data()
        logger.info(f"MemoryService 初始化完成（内存模式，{len(self._store)} 条记忆）")

    def _load_demo_data(self):
        """加载预置记忆"""
        try:
            if os.path.exists(DEMO_MEMORIES_PATH):
                with open(DEMO_MEMORIES_PATH, "r", encoding="utf-8") as f:
                    items = json.load(f)
                for item in items:
                    mid = f"mem_demo_user_001_{uuid.uuid4().hex[:8]}"
                    meta = {
                        "user_id": "demo_user_001",
                        "source_date": datetime.now().isoformat(),
                        "source_type": item.get("metadata", {}).get("source_type", "预置"),
                        "confidence": item.get("metadata", {}).get("confidence", 1.0),
                        "confirmed_by_user": item.get("metadata", {}).get("confirmed_by_user", True),
                        "sensitivity": item.get("metadata", {}).get("sensitivity", "普通"),
                        "sharing_scope": "仅本人",
                        "allowed_in_family_card": False,
                        "deleted": False,
                        "do_not_mention": False,
                        "retention_policy": "长期",
                        "reference_count": 0,
                    }
                    self._store[mid] = {"document": item["content"], "metadata": meta}
                logger.info(f"已加载 {len(items)} 条预置记忆")
        except Exception as e:
            logger.warning(f"加载预置记忆失败: {e}")

    # ──────────────────────────────────────
    # 内部工具
    # ──────────────────────────────────────
    def _text_similarity(self, a: str, b: str) -> float:
        """基于字符序列的文本相似度（0-1）"""
        return SequenceMatcher(None, a, b).ratio()

    def _keyword_overlap(self, query: str, text: str) -> float:
        """关键词重叠度"""
        q_chars = set(query)
        t_chars = set(text)
        if not q_chars:
            return 0.0
        return len(q_chars & t_chars) / len(q_chars)

    def _score(self, meta: dict, similarity: float) -> float:
        """综合评分：文本相似度 + 时间衰减 + 重要度 + 置信度"""
        try:
            days = (datetime.now() - datetime.fromisoformat(meta["source_date"])).days
            decay = math.exp(-0.05 * days)
        except Exception:
            decay = 0.5

        importance = 1.5 if meta.get("confirmed_by_user") else 0.6
        confidence = float(meta.get("confidence", 1.0))

        return similarity * 0.4 + decay * 0.25 + (importance / 1.5) * 0.2 + confidence * 0.15

    def _pass_filter(self, meta: dict, context: Optional[dict] = None) -> bool:
        """硬性过滤"""
        if meta.get("deleted"):
            return False
        if meta.get("do_not_mention"):
            return False
        if meta.get("sensitivity") == "敏感":
            if context and context.get("module") != "health":
                return False
        return True

    # ──────────────────────────────────────
    # 写操作
    # ──────────────────────────────────────
    async def add(
        self,
        user_id: str,
        content: str,
        metadata: Optional[dict] = None,
    ) -> str:
        memory_id = f"mem_{user_id}_{uuid.uuid4().hex[:8]}"
        meta = {
            "user_id": user_id,
            "source_date": datetime.now().isoformat(),
            "source_type": "对话提取",
            "confidence": 0.85,
            "confirmed_by_user": False,
            "sensitivity": "普通",
            "sharing_scope": "仅本人",
            "allowed_in_family_card": False,
            "deleted": False,
            "do_not_mention": False,
            "retention_policy": "长期",
            "reference_count": 0,
            **(metadata or {}),
        }
        meta = {k: v for k, v in meta.items() if v is not None}
        self._store[memory_id] = {"document": content, "metadata": meta}
        logger.info(f"记忆已添加: {memory_id}")
        return memory_id

    async def confirm(self, memory_id: str) -> bool:
        try:
            entry = self._store.get(memory_id)
            if not entry:
                return False
            entry["metadata"]["confirmed_by_user"] = True
            entry["metadata"]["confirmed_at"] = datetime.now().isoformat()
            return True
        except Exception as e:
            logger.error(f"确认记忆失败: {e}")
            return False

    async def update(self, memory_id: str, updates: dict) -> bool:
        try:
            entry = self._store.get(memory_id)
            if not entry:
                return False
            new_content = updates.pop("content", None)
            if new_content:
                entry["document"] = new_content
            entry["metadata"].update({k: v for k, v in updates.items() if v is not None})
            return True
        except Exception as e:
            logger.error(f"更新记忆失败: {e}")
            return False

    async def delete(self, memory_id: str) -> bool:
        return await self.update(memory_id, {"deleted": True})

    # ──────────────────────────────────────
    # 读操作
    # ──────────────────────────────────────
    async def retrieve(
        self,
        user_id: str,
        query: str,
        n: int = 5,
        confirmed_only: bool = True,
        context: Optional[dict] = None,
    ) -> List[dict]:
        try:
            memories = []
            for mid, entry in self._store.items():
                meta = entry["metadata"]
                doc = entry["document"]

                if meta.get("user_id") != user_id:
                    continue
                if confirmed_only and not meta.get("confirmed_by_user"):
                    continue
                if not self._pass_filter(meta, context):
                    continue

                # 计算相似度（结合序列匹配和关键词重叠）
                sim = self._text_similarity(query, doc) * 0.6 + self._keyword_overlap(query, doc) * 0.4

                memories.append({
                    "id": mid,
                    "content": doc,
                    "score": self._score(meta, sim),
                    "confidence": float(meta.get("confidence", 1.0)),
                    "confirmed": meta.get("confirmed_by_user", False),
                    "source_date": meta.get("source_date"),
                    "metadata": meta,
                })

            memories.sort(key=lambda x: x["score"], reverse=True)
            return memories[: settings.MAX_MEMORIES_PER_RESPONSE]

        except Exception as e:
            logger.error(f"记忆检索失败: {e}")
            return []

    async def get_all(self, user_id: str, include_deleted: bool = False) -> List[dict]:
        try:
            memories = []
            for mid, entry in self._store.items():
                meta = entry["metadata"]
                doc = entry["document"]

                if meta.get("user_id") != user_id:
                    continue
                if not include_deleted and meta.get("deleted"):
                    continue

                memories.append({
                    "id": mid,
                    "content": doc,
                    "confirmed": meta.get("confirmed_by_user", False),
                    "sensitivity": meta.get("sensitivity", "普通"),
                    "source_date": meta.get("source_date"),
                    "metadata": meta,
                })

            memories.sort(key=lambda x: x.get("source_date") or "", reverse=True)
            return memories
        except Exception as e:
            logger.error(f"获取记忆列表失败: {e}")
            return []

    def format_for_prompt(self, memories: List[dict]) -> str:
        if not memories:
            return "暂无相关记忆"
        lines = []
        for m in memories:
            prefix = "- （我可能记错了）" if m["confidence"] < settings.MEMORY_CONFIDENCE_THRESHOLD else "- "
            lines.append(f"{prefix}{m['content']}")
        return "\n".join(lines)

    async def export(self, user_id: str) -> dict:
        memories = await self.get_all(user_id, include_deleted=False)
        return {
            "user_id": user_id,
            "export_time": datetime.now().isoformat(),
            "total": len(memories),
            "memories": memories,
        }


memory_service = MemoryService()
