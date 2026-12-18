from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, engine, SessionLocal
from app.seed import seed_initial_data
from app.routes import (
    student,
    chat,
    prediction,
    attendance,
    assignments,
    planner,
    notes,
    quizzes,
    learning,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_initial_data(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="EduMind AI — Personal AI Student Success Companion API",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(student.router)
app.include_router(chat.router)
app.include_router(prediction.router)
app.include_router(attendance.router)
app.include_router(assignments.router)
app.include_router(planner.router)
app.include_router(notes.router)
app.include_router(quizzes.router)
app.include_router(learning.router)


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "external_llm_configured": settings.has_external_llm,
    }
