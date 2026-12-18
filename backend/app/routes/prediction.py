from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.entities import SubjectMark
from app.routes.student import get_primary_student
from app.schemas.schemas import (
    PredictionRequest,
    PredictionResponse,
    SubjectMarkOut,
)
from app.services.prediction_service import run_performance_prediction

router = APIRouter(prefix="/api/prediction", tags=["Performance Prediction"])


@router.get("/subjects", response_model=list[SubjectMarkOut])
def get_saved_subject_marks(db: Session = Depends(get_db)):
    student = get_primary_student(db)
    return db.query(SubjectMark).filter(SubjectMark.student_id == student.id).all()


@router.post("/analyze", response_model=PredictionResponse)
def analyze_and_predict(payload: PredictionRequest, db: Session = Depends(get_db)):
    result = run_performance_prediction(payload)

    if payload.save_to_profile:
        student = get_primary_student(db)
        student.name = payload.student_name
        student.course = payload.course
        student.semester = payload.semester

        # Replace existing subject marks with the updated prediction set
        db.query(SubjectMark).filter(SubjectMark.student_id == student.id).delete()
        for inp, analysis in zip(payload.subjects, result.subject_analysis):
            db.add(
                SubjectMark(
                    student_id=student.id,
                    subject_name=inp.subject_name,
                    subject_code=inp.subject_code,
                    credits=inp.credits,
                    internal_marks=inp.internal_marks,
                    previous_marks=inp.previous_marks,
                    attendance_percentage=inp.attendance_percentage,
                    study_hours=inp.study_hours,
                    predicted_score=analysis.predicted_score,
                    status=analysis.status,
                )
            )
        db.commit()

    return result
