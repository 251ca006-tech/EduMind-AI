from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.database import get_db
from app.models.entities import Note
from app.routes.student import get_primary_student
from app.schemas.schemas import NoteCreate, NoteUpdate, NoteOut

router = APIRouter(prefix="/api/notes", tags=["Notes"])


@router.get("", response_model=list[NoteOut])
def list_notes(
    search: Optional[str] = None,
    subject: Optional[str] = None,
    db: Session = Depends(get_db),
):
    student = get_primary_student(db)
    query = db.query(Note).filter(Note.student_id == student.id)
    if subject and subject != "All":
        query = query.filter(Note.subject == subject)
    if search:
        pattern = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Note.title.ilike(pattern),
                Note.content.ilike(pattern),
                Note.tags.ilike(pattern),
                Note.subject.ilike(pattern),
            )
        )
    return query.order_by(Note.is_pinned.desc(), Note.updated_at.desc()).all()


@router.post("", response_model=NoteOut, status_code=201)
def create_note(payload: NoteCreate, db: Session = Depends(get_db)):
    student = get_primary_student(db)
    note = Note(student_id=student.id, **payload.model_dump())
    db.add(note)
    db.commit()
    db.refresh(note)
    return note


@router.put("/{note_id}", response_model=NoteOut)
def update_note(note_id: int, payload: NoteUpdate, db: Session = Depends(get_db)):
    note = db.query(Note).filter(Note.id == note_id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(note, k, v)
    db.commit()
    db.refresh(note)
    return note


@router.delete("/{note_id}")
def delete_note(note_id: int, db: Session = Depends(get_db)):
    note = db.query(Note).filter(Note.id == note_id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    db.delete(note)
    db.commit()
    return {"deleted": True, "id": note_id}
