from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from enum import Enum


class SensitivityLevel(str, Enum):
    NORMAL = "普通"
    SENSITIVE = "敏感"
    PRIVATE = "私密"


class SharingScope(str, Enum):
    SELF_ONLY = "仅本人"
    FAMILY_CARD = "可进入家情卡"
    ALL_FAMILY = "家人可见"


class MemoryCreate(BaseModel):
    content: str
    source_type: str = "老人主动添加"
    confidence: float = 1.0
    sensitivity: SensitivityLevel = SensitivityLevel.NORMAL
    confirmed_by_user: bool = True


class MemoryUpdate(BaseModel):
    content: Optional[str] = None
    confirmed_by_user: Optional[bool] = None
    sharing_scope: Optional[SharingScope] = None
    allowed_in_family_card: Optional[bool] = None
    do_not_mention: Optional[bool] = None
    deleted: Optional[bool] = None
