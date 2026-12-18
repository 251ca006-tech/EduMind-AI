from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.entities import (
    Student,
    AcademicRecord,
    SubjectMark,
    AttendanceRecord,
    Assignment,
    StudySchedule,
    StudyGoal,
    Note,
    QuizResult,
)
from app.schemas.schemas import StudentProfileOut, StudentProfileUpdate, AcademicRecordOut
from app.config import settings

router = APIRouter(prefix="/api", tags=["Student & Dashboard"])


def get_primary_student(db: Session) -> Student:
    student = db.query(Student).first()
    if not student:
        from app.seed import seed_initial_data
        student = seed_initial_data(db)
    return student


@router.get("/profile", response_model=StudentProfileOut)
def get_profile(db: Session = Depends(get_db)):
    return get_primary_student(db)


@router.put("/profile", response_model=StudentProfileOut)
def update_profile(payload: StudentProfileUpdate, db: Session = Depends(get_db)):
    student = get_primary_student(db)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(student, field, value)
    db.commit()
    db.refresh(student)
    return student


@router.get("/academic-records", response_model=list[AcademicRecordOut])
def list_academic_records(db: Session = Depends(get_db)):
    student = get_primary_student(db)
    return (
        db.query(AcademicRecord)
        .filter(AcademicRecord.student_id == student.id)
        .order_by(AcademicRecord.semester_number.asc())
        .all()
    )


@router.get("/dashboard")
def get_dashboard_overview(db: Session = Depends(get_db)):
    student = get_primary_student(db)
    marks = db.query(SubjectMark).filter(SubjectMark.student_id == student.id).all()
    attendance = db.query(AttendanceRecord).filter(AttendanceRecord.student_id == student.id).all()
    assignments = db.query(Assignment).filter(Assignment.student_id == student.id).all()
    schedules = db.query(StudySchedule).filter(StudySchedule.student_id == student.id).all()
    goals = db.query(StudyGoal).filter(StudyGoal.student_id == student.id).all()
    notes_count = db.query(Note).filter(Note.student_id == student.id).count()
    quizzes = (
        db.query(QuizResult)
        .filter(QuizResult.student_id == student.id)
        .order_by(QuizResult.created_at.desc())
        .all()
    )
    records = (
        db.query(AcademicRecord)
        .filter(AcademicRecord.student_id == student.id)
        .order_by(AcademicRecord.semester_number.asc())
        .all()
    )

    avg_predicted = (
        round(sum((m.predicted_score or m.internal_marks) for m in marks) / len(marks), 1)
        if marks
        else 0.0
    )
    estimated_sgpa = round(min(10.0, max(4.0, (avg_predicted / 10.0) + 0.35)), 2) if marks else 0.0

    total_classes = sum(a.total_classes for a in attendance)
    total_attended = sum(a.attended_classes for a in attendance)
    overall_attendance = round((total_attended / total_classes) * 100, 1) if total_classes > 0 else 0.0

    pending_assignments = [a for a in assignments if a.status != "completed"]
    completed_assignments = [a for a in assignments if a.status == "completed"]
    planned_hours = round(sum(s.duration_hours for s in schedules), 1)
    completed_sessions = sum(1 for s in schedules if s.completed)

    avg_quiz_pct = (
        round(sum(q.percentage for q in quizzes) / len(quizzes), 1) if quizzes else 0.0
    )

    weakest = min(marks, key=lambda m: m.predicted_score or m.internal_marks) if marks else None
    strongest = max(marks, key=lambda m: m.predicted_score or m.internal_marks) if marks else None
    low_att = [
        {
            "subject": a.subject_name,
            "percentage": round((a.attended_classes / a.total_classes) * 100, 1) if a.total_classes else 0.0,
        }
        for a in attendance
        if a.total_classes > 0 and (a.attended_classes / a.total_classes) * 100 < a.required_percentage
    ]

    recommendations = []
    if weakest and (weakest.predicted_score or 0) < 75:
        recommendations.append(
            {
                "title": f"Boost {weakest.subject_name}",
                "detail": f"Projected at {weakest.predicted_score}%. Add 2.5 hrs/week in Study Planner and complete a Quiz Center drill.",
                "type": "warning",
                "target_page": "prediction",
            }
        )
    if low_att:
        first_low = low_att[0]
        recommendations.append(
            {
                "title": f"Attendance Alert: {first_low['subject']}",
                "detail": f"Currently at {first_low['percentage']}% (below 75%). Plan your next classes carefully.",
                "type": "alert",
                "target_page": "attendance",
            }
        )
    if pending_assignments:
        high_prio = [a for a in pending_assignments if a.priority == "high"]
        focus_asg = high_prio[0] if high_prio else pending_assignments[0]
        recommendations.append(
            {
                "title": f"Upcoming Deadline: {focus_asg.title}",
                "detail": f"{focus_asg.subject} assignment due {focus_asg.due_date}.",
                "type": "info",
                "target_page": "assignments",
            }
        )
    if strongest:
        recommendations.append(
            {
                "title": f"Keep Momentum in {strongest.subject_name}",
                "detail": f"Leading at {strongest.predicted_score}%! Use spaced repetition to lock in an O/A+ grade.",
                "type": "success",
                "target_page": "chatbot",
            }
        )

    return {
        "student": StudentProfileOut.model_validate(student),
        "ai_mode": "external_llm" if settings.has_external_llm else "local_demo_engine",
        "kpis": {
            "estimated_score": avg_predicted,
            "estimated_sgpa": estimated_sgpa,
            "overall_attendance": overall_attendance,
            "pending_assignments": len(pending_assignments),
            "completed_assignments": len(completed_assignments),
            "weekly_study_hours": planned_hours,
            "completed_sessions": completed_sessions,
            "total_sessions": len(schedules),
            "avg_quiz_score": avg_quiz_pct,
            "notes_count": notes_count,
            "active_goals": len([g for g in goals if not g.completed]),
        },
        "subject_performance": [
            {
                "subject": m.subject_name,
                "short_name": m.subject_code,
                "internal": m.internal_marks,
                "previous": m.previous_marks,
                "predicted": m.predicted_score,
                "attendance": m.attendance_percentage,
                "study_hours": m.study_hours,
                "status": m.status,
            }
            for m in marks
        ],
        "semester_trend": [
            {
                "semester": r.semester_label,
                "sgpa": r.sgpa,
                "percentage": r.percentage,
                "attendance": r.attendance_avg,
            }
            for r in records
        ]
        + (
            [
                {
                    "semester": f"Sem {student.semester} (Est.)",
                    "sgpa": estimated_sgpa,
                    "percentage": avg_predicted,
                    "attendance": overall_attendance,
                }
            ]
            if marks
            else []
        ),
        "attendance_breakdown": [
            {
                "subject": a.subject_name,
                "code": a.subject_code,
                "attended": a.attended_classes,
                "total": a.total_classes,
                "percentage": round((a.attended_classes / a.total_classes) * 100, 1) if a.total_classes else 0.0,
                "required": a.required_percentage,
            }
            for a in attendance
        ],
        "recent_quizzes": [
            {
                "id": q.id,
                "subject": q.subject,
                "topic": q.topic,
                "score": q.score,
                "total_questions": q.total_questions,
                "percentage": q.percentage,
                "created_at": q.created_at,
            }
            for q in quizzes[:5]
        ],
        "upcoming_assignments": [
            {
                "id": a.id,
                "title": a.title,
                "subject": a.subject,
                "due_date": a.due_date,
                "priority": a.priority,
                "status": a.status,
            }
            for a in pending_assignments[:4]
        ],
        "recommendations": recommendations,
    }
