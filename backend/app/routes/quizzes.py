from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.entities import QuizResult
from app.routes.student import get_primary_student
from app.schemas.schemas import QuizSubmission, QuizResultOut
from app.services.quiz_service import list_quiz_catalog, grade_quiz

router = APIRouter(prefix="/api/quizzes", tags=["Quiz Center"])


@router.get("/catalog")
def get_quiz_catalog():
    return list_quiz_catalog()


@router.get("/results", response_model=list[QuizResultOut])
def get_quiz_results(db: Session = Depends(get_db)):
    student = get_primary_student(db)
    return (
        db.query(QuizResult)
        .filter(QuizResult.student_id == student.id)
        .order_by(QuizResult.created_at.desc())
        .all()
    )


@router.post("/submit")
def submit_quiz(payload: QuizSubmission, db: Session = Depends(get_db)):
    student = get_primary_student(db)
    try:
        graded = grade_quiz(payload.subject, payload.answers)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))

    record = QuizResult(
        student_id=student.id,
        subject=graded["subject"],
        topic=payload.topic or graded["topic"],
        score=graded["score"],
        total_questions=graded["total_questions"],
        percentage=graded["percentage"],
        time_taken_seconds=payload.time_taken_seconds,
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    return {
        "result": QuizResultOut.model_validate(record),
        "breakdown": graded["breakdown"],
    }
