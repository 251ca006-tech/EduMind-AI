from datetime import datetime, timezone
from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    Boolean,
    Text,
    DateTime,
    ForeignKey,
)
from sqlalchemy.orm import relationship
from app.database import Base


def utcnow():
    return datetime.now(timezone.utc)


class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    email = Column(String(180), nullable=False, unique=True)
    course = Column(String(120), nullable=False)
    semester = Column(Integer, nullable=False, default=5)
    roll_number = Column(String(50), nullable=False, default="CS-2026-042")
    university = Column(String(180), nullable=False, default="National Institute of Technology")
    target_cgpa = Column(Float, nullable=False, default=9.0)
    daily_study_goal_hours = Column(Float, nullable=False, default=4.5)
    preferred_theme = Column(String(20), nullable=False, default="light")
    ai_tone = Column(String(40), nullable=False, default="encouraging")
    notifications_enabled = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    academic_records = relationship("AcademicRecord", back_populates="student", cascade="all, delete-orphan")
    subject_marks = relationship("SubjectMark", back_populates="student", cascade="all, delete-orphan")
    attendance_records = relationship("AttendanceRecord", back_populates="student", cascade="all, delete-orphan")
    assignments = relationship("Assignment", back_populates="student", cascade="all, delete-orphan")
    study_schedules = relationship("StudySchedule", back_populates="student", cascade="all, delete-orphan")
    study_goals = relationship("StudyGoal", back_populates="student", cascade="all, delete-orphan")
    notes = relationship("Note", back_populates="student", cascade="all, delete-orphan")
    conversations = relationship("ChatConversation", back_populates="student", cascade="all, delete-orphan")
    quiz_results = relationship("QuizResult", back_populates="student", cascade="all, delete-orphan")


class AcademicRecord(Base):
    __tablename__ = "academic_records"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False)
    semester_label = Column(String(60), nullable=False)
    semester_number = Column(Integer, nullable=False)
    sgpa = Column(Float, nullable=False)
    percentage = Column(Float, nullable=False)
    attendance_avg = Column(Float, nullable=False, default=85.0)
    study_hours_weekly = Column(Float, nullable=False, default=24.0)
    predicted_score = Column(Float, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    student = relationship("Student", back_populates="academic_records")


class SubjectMark(Base):
    __tablename__ = "subject_marks"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False)
    subject_name = Column(String(120), nullable=False)
    subject_code = Column(String(30), nullable=False, default="CS501")
    credits = Column(Integer, nullable=False, default=4)
    internal_marks = Column(Float, nullable=False)  # out of 100 (or normalized percentage)
    previous_marks = Column(Float, nullable=False)  # out of 100
    attendance_percentage = Column(Float, nullable=False)
    study_hours = Column(Float, nullable=False)  # hours/week
    predicted_score = Column(Float, nullable=True)
    status = Column(String(30), nullable=False, default="On Track")
    created_at = Column(DateTime(timezone=True), default=utcnow)

    student = relationship("Student", back_populates="subject_marks")


class AttendanceRecord(Base):
    __tablename__ = "attendance_records"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False)
    subject_name = Column(String(120), nullable=False)
    subject_code = Column(String(30), nullable=False, default="CS501")
    total_classes = Column(Integer, nullable=False, default=0)
    attended_classes = Column(Integer, nullable=False, default=0)
    required_percentage = Column(Float, nullable=False, default=75.0)
    last_updated = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    student = relationship("Student", back_populates="attendance_records")


class Assignment(Base):
    __tablename__ = "assignments"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(200), nullable=False)
    subject = Column(String(120), nullable=False)
    description = Column(Text, nullable=True)
    due_date = Column(String(30), nullable=False)
    priority = Column(String(20), nullable=False, default="medium")  # low, medium, high
    status = Column(String(30), nullable=False, default="pending")  # pending, in_progress, completed
    estimated_hours = Column(Float, nullable=False, default=2.0)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    student = relationship("Student", back_populates="assignments")


class StudySchedule(Base):
    __tablename__ = "study_schedules"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False)
    day_of_week = Column(String(20), nullable=False)  # Monday..Sunday
    time_slot = Column(String(50), nullable=False)  # e.g. 09:00 - 10:30
    subject = Column(String(120), nullable=False)
    topic = Column(String(200), nullable=False)
    duration_hours = Column(Float, nullable=False, default=1.5)
    focus_type = Column(String(40), nullable=False, default="Concept Study")
    completed = Column(Boolean, nullable=False, default=False)

    student = relationship("Student", back_populates="study_schedules")


class StudyGoal(Base):
    __tablename__ = "study_goals"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(200), nullable=False)
    subject = Column(String(120), nullable=False, default="General")
    target_hours = Column(Float, nullable=False, default=5.0)
    logged_hours = Column(Float, nullable=False, default=0.0)
    completed = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    student = relationship("Student", back_populates="study_goals")


class Note(Base):
    __tablename__ = "notes"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(200), nullable=False)
    subject = Column(String(120), nullable=False)
    tags = Column(String(250), nullable=False, default="")
    content = Column(Text, nullable=False)
    is_pinned = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime(timezone=True), default=utcnow)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    student = relationship("Student", back_populates="notes")


class ChatConversation(Base):
    __tablename__ = "chat_conversations"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(200), nullable=False, default="New Academic Chat")
    created_at = Column(DateTime(timezone=True), default=utcnow)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    student = relationship("Student", back_populates="conversations")
    messages = relationship(
        "ChatMessage",
        back_populates="conversation",
        cascade="all, delete-orphan",
        order_by="ChatMessage.created_at",
    )


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(Integer, primary_key=True, index=True)
    conversation_id = Column(Integer, ForeignKey("chat_conversations.id", ondelete="CASCADE"), nullable=False)
    role = Column(String(20), nullable=False)  # user | assistant
    content = Column(Text, nullable=False)
    provider_mode = Column(String(50), nullable=True)  # external_llm | local_demo_engine
    created_at = Column(DateTime(timezone=True), default=utcnow)

    conversation = relationship("ChatConversation", back_populates="messages")


class QuizResult(Base):
    __tablename__ = "quiz_results"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False)
    subject = Column(String(120), nullable=False)
    topic = Column(String(180), nullable=False)
    score = Column(Integer, nullable=False)
    total_questions = Column(Integer, nullable=False)
    percentage = Column(Float, nullable=False)
    time_taken_seconds = Column(Integer, nullable=False, default=120)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    student = relationship("Student", back_populates="quiz_results")
