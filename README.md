# EduMind AI — Your Personal AI Student Success Companion

EduMind AI is a full-stack AI-powered student academic platform built with **React + Vite**, **Python FastAPI**, and **SQLite**. It unifies an interactive ChatGPT-style academic assistant, transparent semester performance prediction, attendance safety tracking, study planning, assignments, concept explanations, practice quizzes, notes, and analytics reports.

## Project Structure

```text
Student-Performance-Prediction/
├── backend/
│   ├── app/
│   │   ├── main.py                # FastAPI entrypoint, CORS, auto-seed lifespan
│   │   ├── config.py              # Environment configuration (LLM & DB)
│   │   ├── database.py            # SQLAlchemy SQLite engine & session
│   │   ├── seed.py                # Realistic initial student academic dataset
│   │   ├── models/entities.py     # 11 SQLite tables
│   │   ├── schemas/schemas.py     # Pydantic validation schemas
│   │   ├── routes/                # Modular REST API routers
│   │   └── services/              # AI engine, prediction formula, quiz grader
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/            # Layout sidebar, StatCard, PageHeader, MarkdownText
│   │   ├── hooks/useTheme.js      # Light / Dark mode hook
│   │   ├── pages/                 # All 12 EduMind AI pages
│   │   ├── services/api.js        # Backend REST client
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css              # Design system tokens & responsive styles
│   ├── package.json
│   └── vite.config.js             # Proxies /api -> http://127.0.0.1:8000
└── README.md
```

## Features & Pages

1. **Landing Page** — Product showcase and module launcher.
2. **Student Dashboard** — Live KPIs, Recharts performance & semester trend charts, upcoming deadlines, and personalized AI recommendations.
3. **AI Chatbot** — Persistent chat history sidebar, New Chat, animated typing indicator, copy/regenerate/clear controls, suggested prompts, and database-grounded answers.
4. **Performance Prediction** — Transparent weighted demo model (`45% Internal + 30% Previous + 15% Attendance + 10% Study Hours`) with subject analysis and improvement tips. *(Estimates are advisory demo projections, not guaranteed official grades.)*
5. **Attendance Management** — Subject-wise attendance tracker with `+ Attended` / `+ Missed` quick actions and 75% safety calculator.
6. **Study Planner** — Weekly timetable slots and trackable study hour goals.
7. **Assignments** — Create, edit, filter, search, complete, and delete assignments.
8. **Learning Assistant** — Structured Beginner / Intermediate / Exam-Prep concept explanations with one-click Save to Notes.
9. **Quiz Center** — Interactive MCQ quizzes across 5 subjects with instant explanations and score history.
10. **Notes & Resources** — Markdown notes with search, subject filter, and pinning.
11. **Progress Reports** — Multi-semester trajectory, radar chart, quiz breakdown, and print view.
12. **Profile & Settings** — Editable student profile, target CGPA, AI tone, and Light/Dark theme switcher.

## Optional External LLM Configuration

By default (`LLM_API_KEY` left blank), EduMind AI runs its **Local Demo Academic Engine**, which reads your real SQLite records to answer academic questions without needing external API keys and clearly displays `Local Demo Academic Engine` in the UI.

To connect an external LLM (OpenAI-compatible or Google Gemini), edit `backend/.env`:

```env
LLM_PROVIDER=auto
LLM_API_KEY=your_api_key_here
LLM_MODEL=gpt-4o-mini
LLM_BASE_URL=https://api.openai.com/v1
GEMINI_MODEL=gemini-2.0-flash
```

Never place API keys in `frontend/` code.

## Running Locally

### 1. Start the Backend (FastAPI + SQLite)

```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

- API runs at `http://127.0.0.1:8000`
- Interactive Swagger docs at `http://127.0.0.1:8000/docs`
- SQLite database (`backend/edumind.db`) is created and seeded automatically on startup.

### 2. Start the Frontend (React + Vite)

Open a second terminal:

```powershell
cd frontend
npm run dev
```

- App runs at `http://localhost:5173`
- Vite automatically proxies `/api/*` requests to `http://127.0.0.1:8000`.
