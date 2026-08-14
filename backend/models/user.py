from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class FamilyMember(BaseModel):
    name: str
    relation: str
    contact: Optional[str] = None


class Medication(BaseModel):
    name: str
    time: str
    note: Optional[str] = None


class UserProfile(BaseModel):
    user_id: str
    name: str
    city: str = "深圳"
    birth_year: Optional[int] = None
    family_members: List[FamilyMember] = []
    emergency_contact: Optional[str] = None
    wakeup_time: str = "08:00"
    activity_level: str = "居家"
    emotional_need: str = "倾诉"
    reminder_preference: str = "早间"
    medications: List[Medication] = []
    created_at: Optional[datetime] = None
    last_active: Optional[datetime] = None


class ConversationMessage(BaseModel):
    role: str
    content: str
    timestamp: Optional[str] = None


class ChatRequest(BaseModel):
    user_id: str
    message: str
    conversation_history: List[ConversationMessage] = []


class ChatResponse(BaseModel):
    response: str
    emotion_detected: str = "平静"
    memory_suggestions: List[dict] = []
    family_card_suggestion: Optional[dict] = None
    action_type: str = "normal"


# Demo 默认用户
DEMO_USER = UserProfile(
    user_id="demo_user_001",
    name="王阿姨",
    city="深圳",
    family_members=[
        FamilyMember(name="小红", relation="女儿", contact="family_001")
    ],
    emergency_contact="小红",
    wakeup_time="08:00",
    medications=[
        Medication(name="降压药", time="08:00", note="饭后服用")
    ],
)
