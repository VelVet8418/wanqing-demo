from fastapi import APIRouter, HTTPException
from models.memory import MemoryCreate, MemoryUpdate
from services.memory_service import memory_service

router = APIRouter(prefix="/memory", tags=["记忆"])


def _group(memories: list) -> dict:
    groups = {"family": [], "preferences": [], "events": [], "health": [], "others": []}
    for m in memories:
        c = m["content"]
        s = m.get("metadata", {}).get("sensitivity", "普通")
        if s == "敏感":
            groups["health"].append(m)
        elif any(w in c for w in ["女儿", "儿子", "孙子", "外孙", "家人", "老伴", "孩子"]):
            groups["family"].append(m)
        elif any(w in c for w in ["喜欢", "爱吃", "爱听", "不爱", "偏好"]):
            groups["preferences"].append(m)
        elif any(w in c for w in ["今天", "昨天", "上次", "那次", "发生"]):
            groups["events"].append(m)
        else:
            groups["others"].append(m)
    return groups


@router.get("/{user_id}/list")
async def list_memories(user_id: str, include_deleted: bool = False):
    memories = await memory_service.get_all(user_id, include_deleted)
    return {
        "user_id": user_id,
        "total": len(memories),
        "grouped": _group(memories),
        "all": memories,
    }


@router.post("/{user_id}/add")
async def add_memory(user_id: str, body: MemoryCreate):
    mid = await memory_service.add(
        user_id=user_id,
        content=body.content,
        metadata={
            "source_type": body.source_type,
            "confidence": body.confidence,
            "sensitivity": body.sensitivity.value,
            "confirmed_by_user": body.confirmed_by_user,
        },
    )
    return {"success": True, "memory_id": mid}


@router.post("/{memory_id}/confirm")
async def confirm_memory(memory_id: str):
    ok = await memory_service.confirm(memory_id)
    if not ok:
        raise HTTPException(404, "记忆不存在")
    return {"success": True}


@router.put("/{memory_id}/update")
async def update_memory(memory_id: str, body: MemoryUpdate):
    ok = await memory_service.update(memory_id, body.dict(exclude_none=True))
    if not ok:
        raise HTTPException(404, "记忆不存在")
    return {"success": True}


@router.delete("/{memory_id}")
async def delete_memory(memory_id: str):
    ok = await memory_service.delete(memory_id)
    if not ok:
        raise HTTPException(404, "记忆不存在")
    return {"success": True}


@router.get("/{user_id}/export")
async def export_memories(user_id: str):
    return await memory_service.export(user_id)
