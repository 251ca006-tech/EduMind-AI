from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.routes.student import get_primary_student
from app.schemas.schemas import LearningExplainRequest
from app.services.ai_service import generate_learning_explanation

router = APIRouter(prefix="/api/learning", tags=["Learning Assistant"])

CURATED_TOPICS = [
    {
        "subject": "Java Programming",
        "topics": ["OOP & Polymorphism", "Java Collections Framework", "Exception Handling", "Multithreading & Concurrency"],
    },
    {
        "subject": "Database Management Systems",
        "topics": ["Normalization (1NF to BCNF)", "ACID Properties & Transactions", "SQL Joins & Indexing", "B+ Tree Storage"],
    },
    {
        "subject": "Data Structures & Algorithms",
        "topics": ["Binary Search Trees & AVL", "BFS & DFS Graph Traversal", "Dynamic Programming Patterns", "Time & Space Complexity"],
    },
    {
        "subject": "Operating Systems",
        "topics": ["Deadlocks & Banker's Algorithm", "CPU Scheduling Algorithms", "Virtual Memory & Paging", "Semaphores & Mutexes"],
    },
    {
        "subject": "Computer Networks",
        "topics": ["OSI vs TCP/IP Model", "TCP 3-Way Handshake", "DNS & HTTP Lifecycle", "IP Subnetting"],
    },
]


@router.get("/topics")
def get_learning_topics():
    return CURATED_TOPICS


@router.post("/explain")
async def explain_concept(payload: LearningExplainRequest, db: Session = Depends(get_db)):
    student = get_primary_student(db)
    explanation, provider_mode = await generate_learning_explanation(
        subject=payload.subject,
        concept=payload.concept,
        level=payload.level,
        student=student,
    )
    return {
        "subject": payload.subject,
        "concept": payload.concept,
        "level": payload.level,
        "explanation": explanation,
        "provider_mode": provider_mode,
    }
