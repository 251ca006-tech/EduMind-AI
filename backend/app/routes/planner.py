from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.entities import StudySchedule, StudyGoal
from app.routes.student import get_primary_student
from app.schemas.schemas import (
    StudyScheduleCreate,
    StudyScheduleUpdate,
    StudyScheduleOut,
    StudyGoalCreate,
    StudyGoalUpdate,
    StudyGoalOut,
)

router = APIRouter(prefix="/api/planner", tags=["Study Planner"])


@router.get("/schedules", response_model=list[StudyScheduleOut])
def list_schedules(db: Session = Depends(get_db)):
    student = get_primary_student(db)
    return db.query(StudySchedule).filter(StudySchedule.student_id == student.id).all()


@router.post("/schedules", response_model=StudyScheduleOut, status_code=201)
def create_schedule(payload: StudyScheduleCreate, db: Session = Depends(get_db)):
    student = get_primary_student(db)
    item = StudySchedule(student_id=student.id, **payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put("/schedules/{schedule_id}", response_model=StudyScheduleOut)
def update_schedule(schedule_id: int, payload: StudyScheduleUpdate, db: Session = Depends(get_db)):
    item = db.query(StudySchedule).filter(StudySchedule.id == schedule_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Schedule slot not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(item, k, v)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/schedules/{schedule_id}")
def delete_schedule(schedule_id: int, db: Session = Depends(get_db)):
    item = db.query(StudySchedule).filter(StudySchedule.id == schedule_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Schedule slot not found")
    db.delete(item)
    db.commit()
    return {"deleted": True, "id": schedule_id}


@router.get("/goals", response_model=list[StudyGoalOut])
def list_goals(db: Session = Depends(get_db)):
    student = get_primary_student(db)
    return db.query(StudyGoal).filter(StudyGoal.student_id == student.id).all()


@router.post("/goals", response_model=StudyGoalOut, status_code=201)
def create_goal(payload: StudyGoalCreate, db: Session = Depends(get_db)):
    student = get_primary_student(db)
    item = StudyGoal(student_id=student.id, **payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put("/goals/{goal_id}", response_model=StudyGoalOut)
def update_goal(goal_id: int, payload: StudyGoalUpdate, db: Session = Depends(get_db)):
    item = db.query(StudyGoal).filter(StudyGoal.id == goal_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Study goal not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(item, k, v)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/goals/{goal_id}")
def delete_goal(goal_id: int, db: Session = Depends(get_db)):
    item = db.query(StudyGoal).filter(StudyGoal.id == goal_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Study goal not found")
    db.delete(item)
    db.commit()
    return {"deleted": True, "id": goal_id}
