from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.models.entities import ChatConversation, ChatMessage
from app.routes.student import get_primary_student
from app.schemas.schemas import (
    ChatConversationCreate,
    ChatConversationOut,
    ChatConversationDetailOut,
    ChatMessageCreate,
    ChatMessageOut,
)
from app.services.ai_service import generate_ai_reply

router = APIRouter(prefix="/api/chat", tags=["AI Chatbot"])


@router.get("/status")
def chat_engine_status():
    return {
        "external_llm_configured": settings.has_external_llm,
        "provider_mode": "external_llm" if settings.has_external_llm else "local_demo_engine",
        "model_label": (
            settings.GEMINI_MODEL
            if (settings.LLM_PROVIDER == "gemini" or settings.LLM_API_KEY.startswith("AIza"))
            else settings.LLM_MODEL
        )
        if settings.has_external_llm
        else "EduMind Local Academic Engine (Demo Mode)",
    }


@router.get("/conversations", response_model=list[ChatConversationOut])
def list_conversations(db: Session = Depends(get_db)):
    student = get_primary_student(db)
    convs = (
        db.query(ChatConversation)
        .filter(ChatConversation.student_id == student.id)
        .order_by(ChatConversation.updated_at.desc())
        .all()
    )
    result = []
    for c in convs:
        last_msg = c.messages[-1].content[:90] if c.messages else None
        result.append(
            ChatConversationOut(
                id=c.id,
                title=c.title,
                created_at=c.created_at,
                updated_at=c.updated_at,
                last_message_preview=last_msg,
            )
        )
    return result


@router.post("/conversations", response_model=ChatConversationDetailOut, status_code=201)
def create_conversation(payload: ChatConversationCreate, db: Session = Depends(get_db)):
    student = get_primary_student(db)
    conv = ChatConversation(
        student_id=student.id,
        title=(payload.title or "New Academic Chat").strip()[:180],
    )
    db.add(conv)
    db.commit()
    db.refresh(conv)
    return conv


@router.get("/conversations/{conversation_id}", response_model=ChatConversationDetailOut)
def get_conversation(conversation_id: int, db: Session = Depends(get_db)):
    conv = db.query(ChatConversation).filter(ChatConversation.id == conversation_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conv


@router.delete("/conversations/{conversation_id}")
def delete_conversation(conversation_id: int, db: Session = Depends(get_db)):
    conv = db.query(ChatConversation).filter(ChatConversation.id == conversation_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    db.delete(conv)
    db.commit()
    return {"deleted": True, "id": conversation_id}


@router.delete("/conversations/{conversation_id}/messages")
def clear_conversation_messages(conversation_id: int, db: Session = Depends(get_db)):
    conv = db.query(ChatConversation).filter(ChatConversation.id == conversation_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    db.query(ChatMessage).filter(ChatMessage.conversation_id == conversation_id).delete()
    conv.updated_at = datetime.now(timezone.utc)
    db.commit()
    return {"cleared": True, "id": conversation_id}


@router.post("/conversations/{conversation_id}/messages")
async def send_message(
    conversation_id: int,
    payload: ChatMessageCreate,
    db: Session = Depends(get_db),
):
    student = get_primary_student(db)
    conv = db.query(ChatConversation).filter(ChatConversation.id == conversation_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    user_text = payload.content.strip()
    user_msg = ChatMessage(
        conversation_id=conv.id,
        role="user",
        content=user_text,
    )
    db.add(user_msg)

    # Auto-title new conversations from first user message
    if conv.title in ("New Academic Chat", "New Chat") or len(conv.messages) == 0:
        conv.title = (user_text[:48] + "...") if len(user_text) > 48 else user_text

    db.flush()
    history = (
        db.query(ChatMessage)
        .filter(ChatMessage.conversation_id == conv.id)
        .order_by(ChatMessage.created_at.asc())
        .all()
    )

    reply_text, provider_mode = await generate_ai_reply(db, student, user_text, history)

    ai_msg = ChatMessage(
        conversation_id=conv.id,
        role="assistant",
        content=reply_text,
        provider_mode=provider_mode,
    )
    db.add(ai_msg)
    conv.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(user_msg)
    db.refresh(ai_msg)

    return {
        "conversation_id": conv.id,
        "conversation_title": conv.title,
        "user_message": ChatMessageOut.model_validate(user_msg),
        "assistant_message": ChatMessageOut.model_validate(ai_msg),
    }


@router.post("/conversations/{conversation_id}/regenerate")
async def regenerate_last_response(conversation_id: int, db: Session = Depends(get_db)):
    student = get_primary_student(db)
    conv = db.query(ChatConversation).filter(ChatConversation.id == conversation_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    messages = (
        db.query(ChatMessage)
        .filter(ChatMessage.conversation_id == conv.id)
        .order_by(ChatMessage.created_at.asc())
        .all()
    )
    if not messages:
        raise HTTPException(status_code=400, detail="No messages to regenerate")

    # Find last user message; remove trailing assistant messages after it
    last_user_idx = -1
    for i in range(len(messages) - 1, -1, -1):
        if messages[i].role == "user":
            last_user_idx = i
            break
    if last_user_idx == -1:
        raise HTTPException(status_code=400, detail="No user prompt found to regenerate from")

    last_user_msg = messages[last_user_idx]
    for msg in messages[last_user_idx + 1 :]:
        db.delete(msg)
    db.flush()

    remaining_history = messages[: last_user_idx + 1]
    reply_text, provider_mode = await generate_ai_reply(
        db, student, last_user_msg.content, remaining_history
    )
    ai_msg = ChatMessage(
        conversation_id=conv.id,
        role="assistant",
        content=reply_text,
        provider_mode=provider_mode,
    )
    db.add(ai_msg)
    conv.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(ai_msg)

    return {"assistant_message": ChatMessageOut.model_validate(ai_msg)}
