from typing import List
from app.schemas.schemas import (
    PredictionRequest,
    PredictionResponse,
    PredictionSubjectAnalysis,
)


def compute_subject_prediction(
    internal_marks: float,
    previous_marks: float,
    attendance_percentage: float,
    study_hours: float,
) -> float:
    """
    Transparent weighted academic estimation model:
    - 45% weight on current internal assessment marks
    - 30% weight on previous semester / baseline performance
    - 15% weight on attendance consistency (0-100 scale)
    - 10% weight on weekly focused study hours (capped at 10 hrs/wk = 100%)
    """
    normalized_study = min(study_hours / 10.0, 1.0) * 100.0
    raw_score = (
        0.45 * internal_marks
        + 0.30 * previous_marks
        + 0.15 * attendance_percentage
        + 0.10 * normalized_study
    )
    # Small consistency bonus/penalty for strong attendance & study habits
    if attendance_percentage >= 85 and study_hours >= 6:
        raw_score += 2.0
    elif attendance_percentage < 70:
        raw_score -= 3.5

    return round(max(0.0, min(100.0, raw_score)), 1)


def score_to_grade_band(score: float) -> str:
    if score >= 90:
        return "O (Outstanding)"
    if score >= 80:
        return "A+ (Excellent)"
    if score >= 70:
        return "A (Very Good)"
    if score >= 60:
        return "B+ (Good)"
    if score >= 50:
        return "B (Average)"
    return "C (Needs Focus)"


def score_to_status(score: float, attendance: float) -> str:
    if score >= 82 and attendance >= 75:
        return "Strong"
    if score >= 68 and attendance >= 75:
        return "On Track"
    return "Needs Attention"


def run_performance_prediction(payload: PredictionRequest) -> PredictionResponse:
    analyses: List[PredictionSubjectAnalysis] = []
    strong_subjects: List[str] = []
    weak_subjects: List[str] = []
    weighted_sum = 0.0
    total_credits = 0

    for sub in payload.subjects:
        pred = compute_subject_prediction(
            internal_marks=sub.internal_marks,
            previous_marks=sub.previous_marks,
            attendance_percentage=sub.attendance_percentage,
            study_hours=sub.study_hours,
        )
        status = score_to_status(pred, sub.attendance_percentage)
        grade_band = score_to_grade_band(pred)
        gap = round(max(0.0, 85.0 - pred), 1)

        if status == "Strong":
            strong_subjects.append(sub.subject_name)
            tip = f"Maintain momentum with {max(2.0, sub.study_hours):.1f}h/week and timed mock papers."
        elif status == "On Track":
            tip = (
                f"Increase weekly practice by +1.5h and review past internal errors to push past 82%."
            )
        else:
            weak_subjects.append(sub.subject_name)
            if sub.attendance_percentage < 75:
                tip = (
                    f"Priority: raise attendance from {sub.attendance_percentage:.0f}% toward 80%+ "
                    f"and schedule 2 extra guided revision blocks."
                )
            else:
                tip = (
                    f"Focus on fundamentals: break {sub.subject_name} into 3 core modules, solve 15 MCQs/day, "
                    f"and bump study time to {max(6.0, sub.study_hours + 2.0):.1f}h/week."
                )

        analyses.append(
            PredictionSubjectAnalysis(
                subject_name=sub.subject_name,
                subject_code=sub.subject_code,
                internal_marks=round(sub.internal_marks, 1),
                previous_marks=round(sub.previous_marks, 1),
                attendance_percentage=round(sub.attendance_percentage, 1),
                study_hours=round(sub.study_hours, 1),
                predicted_score=pred,
                grade_band=grade_band,
                status=status,
                gap_to_target=gap,
                action_tip=tip,
            )
        )
        weighted_sum += pred * sub.credits
        total_credits += sub.credits

    overall = round(weighted_sum / max(total_credits, 1), 1)
    estimated_sgpa = round(min(10.0, max(4.0, (overall / 10.0) + 0.35)), 2)

    if overall >= 80 and not weak_subjects:
        risk_level = "Low Risk (High Readiness)"
    elif overall >= 68:
        risk_level = "Moderate Readiness"
    else:
        risk_level = "At-Risk (Immediate Plan Recommended)"

    suggestions: List[str] = []
    if weak_subjects:
        suggestions.append(
            f"Prioritize {', '.join(weak_subjects)} in your high-focus morning study blocks (at least 6 hrs/week combined)."
        )
    low_att = [s.subject_name for s in payload.subjects if s.attendance_percentage < 75]
    if low_att:
        suggestions.append(
            f"Attendance alert in {', '.join(low_att)}: attending the next 4-5 consecutive classes prevents eligibility penalties and boosts score stability."
        )
    if strong_subjects:
        suggestions.append(
            f"Leverage your strength in {', '.join(strong_subjects)} using spaced repetition (2-3 hrs/week) so you can reallocate hours to weaker topics."
        )
    suggestions.append(
        "Complete 2 timed practice quizzes per week in the EduMind Quiz Center to convert passive reading into exam-ready recall."
    )

    return PredictionResponse(
        student_name=payload.student_name,
        course=payload.course,
        semester=payload.semester,
        estimated_overall_score=overall,
        estimated_sgpa=estimated_sgpa,
        risk_level=risk_level,
        confidence_note=(
            "Transparent demo model weights: 45% Internal Marks + 30% Previous Marks + "
            "15% Attendance + 10% Weekly Study Hours (with attendance consistency adjustments)."
        ),
        disclaimer=(
            "Note: These projections are statistical demo estimates for academic planning only and are not guaranteed official university results."
        ),
        subject_analysis=analyses,
        strong_subjects=strong_subjects,
        subjects_needing_improvement=weak_subjects,
        personalized_suggestions=suggestions,
    )
