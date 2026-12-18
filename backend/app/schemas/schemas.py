from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field


# ---------- Student Profile ----------
class StudentProfileOut(BaseModel):
    id: int
    name: str
    email: str
    course: str
    semester: int
    roll_number: str
    university: str
    target_cgpa: float
    daily_study_goal_hours: float
    preferred_theme: str
    ai_tone: str
    notifications_enabled: bool

    model_config = {"from_attributes": True}


class StudentProfileUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=120)
    email: Optional[str] = Field(None, min_length=5, max_length=180)
    course: Optional[str] = Field(None, min_length=2, max_length=120)
    semester: Optional[int] = Field(None, ge=1, le=12)
    roll_number: Optional[str] = Field(None, min_length=2, max_length=50)
    university: Optional[str] = Field(None, min_length=2, max_length=180)
    target_cgpa: Optional[float] = Field(None, ge=4.0, le=10.0)
    daily_study_goal_hours: Optional[float] = Field(None, ge=0.5, le=16.0)
    preferred_theme: Optional[str] = Field(None, pattern="^(light|dark)$")
    ai_tone: Optional[str] = Field(None, max_length=40)
    notifications_enabled: Optional[bool] = None


# ---------- Prediction & Marks ----------
class SubjectMarkInput(BaseModel):
    subject_name: str = Field(..., min_length=1, max_length=120)
    subject_code: str = Field("SUB101", max_length=30)
    credits: int = Field(4, ge=1, le=10)
    internal_marks: float = Field(..., ge=0, le=100)
    previous_marks: float = Field(..., ge=0, le=100)
    attendance_percentage: float = Field(..., ge=0, le=100)
    study_hours: float = Field(..., ge=0, le=40)


class SubjectMarkOut(SubjectMarkInput):
    id: int
    predicted_score: Optional[float] = None
    status: str

    model_config = {"from_attributes": True}


class PredictionRequest(BaseModel):
    student_name: str = Field(..., min_length=2, max_length=120)
    course: str = Field(..., min_length=2, max_length=120)
    semester: int = Field(..., ge=1, le=12)
    subjects: List[SubjectMarkInput] = Field(..., min_length=1)
    save_to_profile: bool = True


class PredictionSubjectAnalysis(BaseModel):
    subject_name: str
    subject_code: str
    internal_marks: float
    previous_marks: float
    attendance_percentage: float
    study_hours: float
    predicted_score: float
    grade_band: str
    status: str
    gap_to_target: float
    action_tip: str


class PredictionResponse(BaseModel):
    student_name: str
    course: str
    semester: int
    estimated_overall_score: float
    estimated_sgpa: float
    risk_level: str
    confidence_note: str
    disclaimer: str
    subject_analysis: List[PredictionSubjectAnalysis]
    strong_subjects: List[str]
    subjects_needing_improvement: List[str]
    personalized_suggestions: List[str]


class AcademicRecordOut(BaseModel):
    id: int
    semester_label: str
    semester_number: int
    sgpa: float
    percentage: float
    attendance_avg: float
    study_hours_weekly: float
    predicted_score: Optional[float] = None
    notes: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


# ---------- Attendance ----------
class AttendanceCreate(BaseModel):
    subject_name: str = Field(..., min_length=1, max_length=120)
    subject_code: str = Field("CS501", max_length=30)
    total_classes: int = Field(..., ge=0, le=500)
    attended_classes: int = Field(..., ge=0, le=500)
    required_percentage: float = Field(75.0, ge=50.0, le=100.0)


class AttendanceUpdate(BaseModel):
    subject_name: Optional[str] = Field(None, min_length=1, max_length=120)
    subject_code: Optional[str] = Field(None, max_length=30)
    total_classes: Optional[int] = Field(None, ge=0, le=500)
    attended_classes: Optional[int] = Field(None, ge=0, le=500)
    required_percentage: Optional[float] = Field(None, ge=50.0, le=100.0)


class AttendanceOut(BaseModel):
    id: int
    subject_name: str
    subject_code: str
    total_classes: int
    attended_classes: int
    required_percentage: float
    percentage: float
    status: str
    classes_needed_or_bunkable: str

    model_config = {"from_attributes": True}


# ---------- Assignments ----------
class AssignmentCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    subject: str = Field(..., min_length=1, max_length=120)
    description: Optional[str] = ""
    due_date: str = Field(..., min_length=4, max_length=30)
    priority: str = Field("medium", pattern="^(low|medium|high)$")
    status: str = Field("pending", pattern="^(pending|in_progress|completed)$")
    estimated_hours: float = Field(2.0, ge=0.5, le=100.0)


class AssignmentUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    subject: Optional[str] = Field(None, min_length=1, max_length=120)
    description: Optional[str] = None
    due_date: Optional[str] = Field(None, min_length=4, max_length=30)
    priority: Optional[str] = Field(None, pattern="^(low|medium|high)$")
    status: Optional[str] = Field(None, pattern="^(pending|in_progress|completed)$")
    estimated_hours: Optional[float] = Field(None, ge=0.5, le=100.0)


class AssignmentOut(BaseModel):
    id: int
    title: str
    subject: str
    description: Optional[str]
    due_date: str
    priority: str
    status: str
    estimated_hours: float
    created_at: datetime

    model_config = {"from_attributes": True}


# ---------- Study Planner ----------
class StudyScheduleCreate(BaseModel):
    day_of_week: str = Field(..., min_length=3, max_length=20)
    time_slot: str = Field(..., min_length=3, max_length=50)
    subject: str = Field(..., min_length=1, max_length=120)
    topic: str = Field(..., min_length=1, max_length=200)
    duration_hours: float = Field(1.5, ge=0.5, le=12.0)
    focus_type: str = Field("Concept Study", max_length=40)
    completed: bool = False


class StudyScheduleUpdate(BaseModel):
    day_of_week: Optional[str] = None
    time_slot: Optional[str] = None
    subject: Optional[str] = None
    topic: Optional[str] = None
    duration_hours: Optional[float] = Field(None, ge=0.5, le=12.0)
    focus_type: Optional[str] = None
    completed: Optional[bool] = None


class StudyScheduleOut(BaseModel):
    id: int
    day_of_week: str
    time_slot: str
    subject: str
    topic: str
    duration_hours: float
    focus_type: str
    completed: bool

    model_config = {"from_attributes": True}


class StudyGoalCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    subject: str = Field("General", max_length=120)
    target_hours: float = Field(5.0, ge=0.5, le=100.0)
    logged_hours: float = Field(0.0, ge=0.0, le=100.0)
    completed: bool = False


class StudyGoalUpdate(BaseModel):
    title: Optional[str] = None
    subject: Optional[str] = None
    target_hours: Optional[float] = Field(None, ge=0.5, le=100.0)
    logged_hours: Optional[float] = Field(None, ge=0.0, le=100.0)
    completed: Optional[bool] = None


class StudyGoalOut(BaseModel):
    id: int
    title: str
    subject: str
    target_hours: float
    logged_hours: float
    completed: bool
    created_at: datetime

    model_config = {"from_attributes": True}


# ---------- Notes ----------
class NoteCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    subject: str = Field(..., min_length=1, max_length=120)
    tags: str = ""
    content: str = Field(..., min_length=1)
    is_pinned: bool = False


class NoteUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    subject: Optional[str] = Field(None, min_length=1, max_length=120)
    tags: Optional[str] = None
    content: Optional[str] = None
    is_pinned: Optional[bool] = None


class NoteOut(BaseModel):
    id: int
    title: str
    subject: str
    tags: str
    content: str
    is_pinned: bool
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


# ---------- Chat ----------
class ChatConversationCreate(BaseModel):
    title: Optional[str] = "New Academic Chat"


class ChatMessageCreate(BaseModel):
    content: str = Field(..., min_length=1, max_length=4000)


class ChatMessageOut(BaseModel):
    id: int
    conversation_id: int
    role: str
    content: str
    provider_mode: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class ChatConversationOut(BaseModel):
    id: int
    title: str
    created_at: datetime
    updated_at: datetime
    last_message_preview: Optional[str] = None

    model_config = {"from_attributes": True}


class ChatConversationDetailOut(BaseModel):
    id: int
    title: str
    created_at: datetime
    updated_at: datetime
    messages: List[ChatMessageOut]

    model_config = {"from_attributes": True}


# ---------- Quizzes ----------
class QuizSubmission(BaseModel):
    subject: str
    topic: str
    answers: dict[str, int]  # question_id -> selected option index
    time_taken_seconds: int = Field(120, ge=1, le=7200)


class QuizResultOut(BaseModel):
    id: int
    subject: str
    topic: str
    score: int
    total_questions: int
    percentage: float
    time_taken_seconds: int
    created_at: datetime

    model_config = {"from_attributes": True}


# ---------- Learning Assistant ----------
class LearningExplainRequest(BaseModel):
    subject: str = Field(..., min_length=1, max_length=120)
    concept: str = Field(..., min_length=1, max_length=200)
    level: str = Field("beginner", pattern="^(beginner|intermediate|exam-prep)$")
