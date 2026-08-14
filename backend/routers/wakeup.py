from fastapi import APIRouter
router = APIRouter(prefix="/wakeup", tags=["唤醒"])
# 唤醒逻辑已集成在 chat.py 的 /chat/wakeup/{user_id}
