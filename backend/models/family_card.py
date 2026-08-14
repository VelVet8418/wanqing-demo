from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class FamilyCardItem(BaseModel):
    id: int
    content: str
    original_quote: Optional[str] = None
    item_type: str = "message"  # message | happy_event | reminder
    approved: bool = False


class FamilyCard(BaseModel):
    card_id: str
    user_id: str
    recipient_name: str
    items: List[FamilyCardItem] = []
    status: str = "draft"  # draft | approved | sent | responded
    created_at: Optional[str] = None
    sent_at: Optional[str] = None
    family_response: Optional[str] = None


class CreateDraftRequest(BaseModel):
    user_id: str
    recipient_name: str = "小红"
    conversation_snippet: str
    intention: str = "想联系家人"


class ApproveCardRequest(BaseModel):
    approved_ids: List[int] = []


class FamilyRespondRequest(BaseModel):
    response_text: str

