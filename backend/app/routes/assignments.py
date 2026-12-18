from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.entities import Assignment
from app.routes.student import get_primary_student
from app.schemas.schemas import AssignmentCreate, AssignmentUpdate, AssignmentOut

router = APIRouter(prefix="/api/assignments", tags=["Assignments"])


@router.get("", response_model=list[AssignmentOut])
def list_assignments(db: Session = Depends(get_db)):
    student = get_primary_student(db)
    return (
        db.query(Assignment)
        .filter(Assignment.student_id == student.id)
        .order_by(Assignment.due_date.asc())
        .all()
    )


@router.post("", response_model=AssignmentOut, status_code=201)
def create_assignment(payload: AssignmentCreate, db: Session = Depends(get_db)):
    student = get_primary_student(db)
    item = Assignment(student_id=student.id, **payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put("/{assignment_id}", response_model=AssignmentOut)
def update_assignment(assignment_id: int, payload: AssignmentUpdate, db: Session = Depends(get_db)):
    item = db.query(Assignment).filter(Assignment.id == assignment_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Assignment not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(item, k, v)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/{assignment_id}")
def delete_assignment(assignment_id: int, db: Session = Depends(get_db)):
    item = db.query(Assignment).filter(Assignment.id == assignment_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Assignment not found")
    db.delete(item)
    db.commit()
    return {"deleted": True, "id": assignment_id}
