import math
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.entities import AttendanceRecord
from app.routes.student import get_primary_student
from app.schemas.schemas import AttendanceCreate, AttendanceUpdate, AttendanceOut

router = APIRouter(prefix="/api/attendance", tags=["Attendance"])


def _to_out(rec: AttendanceRecord) -> AttendanceOut:
    pct = round((rec.attended_classes / rec.total_classes) * 100, 1) if rec.total_classes > 0 else 0.0
    req_ratio = rec.required_percentage / 100.0
    if rec.total_classes == 0:
        status = "No Classes"
        msg = "Log your first class to start tracking."
    elif pct >= rec.required_percentage:
        status = "Safe"
        # max classes missable: floor((attended - req * total) / req)
        bunkable = math.floor((rec.attended_classes - req_ratio * rec.total_classes) / req_ratio) if req_ratio > 0 else 0
        bunkable = max(0, bunkable)
        msg = f"Can safely miss {bunkable} class(es) and stay ≥ {rec.required_percentage:.0f}%."
    else:
        status = "Low"
        # needed consecutive: ceil((req * total - attended) / (1 - req))
        denom = max(0.01, 1.0 - req_ratio)
        needed = math.ceil((req_ratio * rec.total_classes - rec.attended_classes) / denom)
        needed = max(1, needed)
        msg = f"Attend next {needed} consecutive class(es) to reach {rec.required_percentage:.0f}%."

    return AttendanceOut(
        id=rec.id,
        subject_name=rec.subject_name,
        subject_code=rec.subject_code,
        total_classes=rec.total_classes,
        attended_classes=rec.attended_classes,
        required_percentage=rec.required_percentage,
        percentage=pct,
        status=status,
        classes_needed_or_bunkable=msg,
    )


@router.get("", response_model=list[AttendanceOut])
def list_attendance(db: Session = Depends(get_db)):
    student = get_primary_student(db)
    records = db.query(AttendanceRecord).filter(AttendanceRecord.student_id == student.id).all()
    return [_to_out(r) for r in records]


@router.post("", response_model=AttendanceOut, status_code=201)
def create_attendance(payload: AttendanceCreate, db: Session = Depends(get_db)):
    if payload.attended_classes > payload.total_classes:
        raise HTTPException(status_code=400, detail="Attended classes cannot exceed total classes")
    student = get_primary_student(db)
    rec = AttendanceRecord(student_id=student.id, **payload.model_dump())
    db.add(rec)
    db.commit()
    db.refresh(rec)
    return _to_out(rec)


@router.put("/{record_id}", response_model=AttendanceOut)
def update_attendance(record_id: int, payload: AttendanceUpdate, db: Session = Depends(get_db)):
    rec = db.query(AttendanceRecord).filter(AttendanceRecord.id == record_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Attendance record not found")
    data = payload.model_dump(exclude_unset=True)
    new_total = data.get("total_classes", rec.total_classes)
    new_att = data.get("attended_classes", rec.attended_classes)
    if new_att > new_total:
        raise HTTPException(status_code=400, detail="Attended classes cannot exceed total classes")
    for k, v in data.items():
        setattr(rec, k, v)
    db.commit()
    db.refresh(rec)
    return _to_out(rec)


@router.post("/{record_id}/mark", response_model=AttendanceOut)
def mark_class(record_id: int, present: bool = True, db: Session = Depends(get_db)):
    rec = db.query(AttendanceRecord).filter(AttendanceRecord.id == record_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Attendance record not found")
    rec.total_classes += 1
    if present:
        rec.attended_classes += 1
    db.commit()
    db.refresh(rec)
    return _to_out(rec)


@router.delete("/{record_id}")
def delete_attendance(record_id: int, db: Session = Depends(get_db)):
    rec = db.query(AttendanceRecord).filter(AttendanceRecord.id == record_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Attendance record not found")
    db.delete(rec)
    db.commit()
    return {"deleted": True, "id": record_id}
