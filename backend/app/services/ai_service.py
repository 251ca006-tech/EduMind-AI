from typing import Dict, List, Tuple
import httpx
from sqlalchemy.orm import Session

from app.config import settings
from app.models.entities import (
    Student,
    SubjectMark,
    AttendanceRecord,
    Assignment,
    StudySchedule,
    QuizResult,
    ChatMessage,
)


def build_student_context(db: Session, student: Student) -> Dict:
    """Gather real academic data from SQLite to ground AI responses."""
    marks = db.query(SubjectMark).filter(SubjectMark.student_id == student.id).all()
    attendance = db.query(AttendanceRecord).filter(AttendanceRecord.student_id == student.id).all()
    assignments = db.query(Assignment).filter(Assignment.student_id == student.id).all()
    schedules = db.query(StudySchedule).filter(StudySchedule.student_id == student.id).all()
    quizzes = (
        db.query(QuizResult)
        .filter(QuizResult.student_id == student.id)
        .order_by(QuizResult.created_at.desc())
        .limit(5)
        .all()
    )

    avg_predicted = (
        round(sum((m.predicted_score or m.internal_marks) for m in marks) / len(marks), 1)
        if marks
        else 0.0
    )
    weakest = min(marks, key=lambda m: m.predicted_score or m.internal_marks) if marks else None
    strongest = max(marks, key=lambda m: m.predicted_score or m.internal_marks) if marks else None

    att_summary = []
    low_att_subjects = []
    for a in attendance:
        pct = round((a.attended_classes / a.total_classes) * 100, 1) if a.total_classes > 0 else 0.0
        att_summary.append({"subject": a.subject_name, "pct": pct, "attended": a.attended_classes, "total": a.total_classes, "required": a.required_percentage})
        if pct < a.required_percentage:
            low_att_subjects.append(f"{a.subject_name} ({pct}%)")

    pending_assignments = [asg for asg in assignments if asg.status != "completed"]

    return {
        "student": student,
        "marks": marks,
        "avg_predicted": avg_predicted,
        "weakest": weakest,
        "strongest": strongest,
        "att_summary": att_summary,
        "low_att_subjects": low_att_subjects,
        "pending_assignments": pending_assignments,
        "schedules": schedules,
        "quizzes": quizzes,
    }


def _format_context_for_prompt(ctx: Dict) -> str:
    s: Student = ctx["student"]
    lines = [
        f"Student: {s.name} | Course: {s.course} | Semester: {s.semester} | Target CGPA: {s.target_cgpa}",
        f"Estimated Overall Average: {ctx['avg_predicted']}%",
        "Subjects & Marks:",
    ]
    for m in ctx["marks"]:
        lines.append(
            f"  - {m.subject_name}: Internal {m.internal_marks}%, Previous {m.previous_marks}%, "
            f"Attendance {m.attendance_percentage}%, Study {m.study_hours}h/wk, Predicted {m.predicted_score}% ({m.status})"
        )
    lines.append("Attendance:")
    for a in ctx["att_summary"]:
        lines.append(f"  - {a['subject']}: {a['pct']}% ({a['attended']}/{a['total']} classes, req {a['required']}%)")
    lines.append(f"Pending Assignments ({len(ctx['pending_assignments'])}):")
    for asg in ctx["pending_assignments"][:6]:
        lines.append(f"  - {asg.title} ({asg.subject}) due {asg.due_date}, priority={asg.priority}")
    if ctx["quizzes"]:
        lines.append("Recent Quiz Scores:")
        for q in ctx["quizzes"]:
            lines.append(f"  - {q.subject}: {q.score}/{q.total_questions} ({q.percentage}%)")
    return "\n".join(lines)


async def _call_openai_compatible(system_prompt: str, history: List[Dict[str, str]]) -> str:
    url = f"{settings.LLM_BASE_URL}/chat/completions"
    headers = {
        "Authorization": f"Bearer {settings.LLM_API_KEY}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": settings.LLM_MODEL,
        "messages": [{"role": "system", "content": system_prompt}, *history],
        "temperature": 0.6,
        "max_tokens": 900,
    }
    async with httpx.AsyncClient(timeout=30.0) as client:
        resp = await client.post(url, headers=headers, json=payload)
        resp.raise_for_status()
        data = resp.json()
        return data["choices"][0]["message"]["content"].strip()


async def _call_gemini(system_prompt: str, history: List[Dict[str, str]]) -> str:
    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{settings.GEMINI_MODEL}:generateContent?key={settings.LLM_API_KEY}"
    )
    contents = []
    for msg in history:
        role = "user" if msg["role"] == "user" else "model"
        contents.append({"role": role, "parts": [{"text": msg["content"]}]})

    payload = {
        "system_instruction": {"parts": [{"text": system_prompt}]},
        "contents": contents,
        "generationConfig": {"temperature": 0.6, "maxOutputTokens": 900},
    }
    async with httpx.AsyncClient(timeout=30.0) as client:
        resp = await client.post(url, json=payload)
        resp.raise_for_status()
        data = resp.json()
        return data["candidates"][0]["content"]["parts"][0]["text"].strip()


def _generate_local_demo_response(user_message: str, ctx: Dict, history: List[ChatMessage]) -> str:
    """
    Transparent, context-aware local demo response engine used when no external
    LLM_API_KEY is configured. Grounds answers in real SQLite student records.
    """
    q = user_message.lower().strip()
    s: Student = ctx["student"]
    marks: List[SubjectMark] = ctx["marks"]
    weakest: SubjectMark | None = ctx["weakest"]
    strongest: SubjectMark | None = ctx["strongest"]
    avg_pred: float = ctx["avg_predicted"]
    low_att: List[str] = ctx["low_att_subjects"]
    pending = ctx["pending_assignments"]

    # 1. Weakest subject
    if any(k in q for k in ["weakest", "weak", "struggling", "lowest"]):
        if not weakest:
            return "You don't have subject marks saved yet. Add your marks in the **Performance Prediction** page so I can identify your weakest subject."
        att_note = (
            f"Your attendance in {weakest.subject_name} is {weakest.attendance_percentage:.0f}% — try to bring it above 80%."
            if weakest.attendance_percentage < 78
            else f"Your attendance ({weakest.attendance_percentage:.0f}%) is healthy, so the main lever is targeted practice."
        )
        return (
            f"Based on your saved academic records, **{weakest.subject_name}** currently needs the most attention:\n\n"
            f"- **Internal Marks:** {weakest.internal_marks:.1f}% | **Previous:** {weakest.previous_marks:.1f}%\n"
            f"- **Estimated Final Score:** {weakest.predicted_score:.1f}% ({weakest.status})\n"
            f"- **Current Study Time:** {weakest.study_hours:.1f} hrs/week\n\n"
            f"### Action Plan\n"
            f"1. {att_note}\n"
            f"2. Increase weekly study time for **{weakest.subject_name}** from {weakest.study_hours:.1f}h to **{min(10.0, weakest.study_hours + 2.5):.1f}h**.\n"
            f"3. Take a quick diagnostic in the **Quiz Center** and convert your mistakes into summary flashcards in **Notes & Resources**."
        )

    # 2. Predict semester performance / analyze academic performance
    if any(k in q for k in ["predict", "semester performance", "analyze my academic", "performance", "how am i doing", "marks"]):
        if not marks:
            return "No subject marks found yet. Visit **Performance Prediction** to enter your marks and generate your semester forecast."
        est_sgpa = round(min(10.0, (avg_pred / 10.0) + 0.35), 2)
        rows = "\n".join(
            f"- **{m.subject_name}:** Predicted **{m.predicted_score:.1f}%** (Internal: {m.internal_marks:.0f}%, Attendance: {m.attendance_percentage:.0f}% — *{m.status}*)"
            for m in marks
        )
        improve_hint = (
            f"Raising **{weakest.subject_name}** by +10% alone will lift your overall average noticeably."
            if weakest
            else ""
        )
        return (
            f"### Academic Performance Analysis for {s.name} (Sem {s.semester}, {s.course})\n\n"
            f"- **Estimated Overall Score:** **{avg_pred:.1f}%** (Projected SGPA: **~{est_sgpa}** vs. Target {s.target_cgpa})\n"
            f"- **Strongest Subject:** {strongest.subject_name} ({strongest.predicted_score:.1f}%)\n"
            f"- **Needs Most Focus:** {weakest.subject_name} ({weakest.predicted_score:.1f}%)\n\n"
            f"**Subject Breakdown:**\n{rows}\n\n"
            f"### How to Improve Your Marks\n"
            f"1. {improve_hint}\n"
            f"2. You currently have **{len(pending)} pending assignment(s)** — clearing high-priority submissions early protects internal assessment marks.\n"
            f"3. Use active recall (practice quizzes + past internal questions) rather than passive re-reading.\n\n"
            f"*Note: Projections are demo estimates from your saved records, not guaranteed official grades.*"
        )

    # 3. Attendance analysis
    if "attendance" in q:
        lines = "\n".join(
            f"- **{a['subject']}:** {a['pct']}% ({a['attended']}/{a['total']} classes, target {a['required']}%)"
            for a in ctx["att_summary"]
        )
        alert = (
            f"⚠️ **Attention Needed:** {', '.join(low_att)} {'is' if len(low_att)==1 else 'are'} currently below the required threshold."
            if low_att
            else "✅ **Great news!** All tracked subjects currently meet your required attendance threshold."
        )
        return (
            f"### Attendance Snapshot for {s.name}\n\n{alert}\n\n{lines}\n\n"
            f"**Recommendation:** Open the **Attendance Management** tab to simulate how many consecutive classes you need to attend (or can safely miss) in each subject."
        )

    # 4. Study timetable / weekly schedule / study recommendations
    if any(k in q for k in ["timetable", "schedule", "study plan", "study recommendation", "recommendations"]):
        focus_sub = weakest.subject_name if weakest else "Core Weakest Subject"
        second_sub = marks[1].subject_name if len(marks) > 1 else "Database Management Systems"
        return (
            f"### Personalized Weekly Study Timetable ({s.daily_study_goal_hours:.1f} hrs/day goal)\n\n"
            f"Tailored around your weakest area (**{focus_sub}**) and upcoming deadlines ({len(pending)} pending):\n\n"
            f"- **Monday (07:30–09:30):** {focus_sub} — Concept mastery + solved examples\n"
            f"- **Tuesday (18:00–20:00):** {second_sub} — Problem sets & lab revision\n"
            f"- **Wednesday (07:30–09:00):** Pending Assignments sprint & internal prep\n"
            f"- **Thursday (18:00–20:00):** {focus_sub} — Timed past-paper questions\n"
            f"- **Friday (17:30–19:30):** Active Recall & **Quiz Center** practice (2 subjects)\n"
            f"- **Saturday (10:00–13:00):** Deep project/assignment block + weekly notes consolidation\n"
            f"- **Sunday (16:00–17:30):** Light flashcard review & next-week goal check-in\n\n"
            f"You can customize or check off these blocks anytime in the **Study Planner** page!"
        )

    # 5. Exam prep
    if any(k in q for k in ["exam", "prepare", "revision", "finals", "midterm"]):
        sub_list = ", ".join(m.subject_name for m in marks[:3]) if marks else "your core subjects"
        return (
            f"### 3-Phase Exam Preparation Blueprint\n\n"
            f"Designed for **{s.course} (Semester {s.semester})** covering {sub_list}:\n\n"
            f"1. **Triage (Days 1–3):** Spend 60% of your time on **{weakest.subject_name if weakest else 'high-weight weak units'}** and clear high-weightage syllabus topics first.\n"
            f"2. **Active Recall (Days 4–7):** Solve at least 20 MCQs and 3 long-form problems daily without looking at notes. Track weak spots in **Quiz Center**.\n"
            f"3. **Mock Simulation (Final Days):** Write one timed 90-minute mock test per subject and review every mistake in **Notes & Resources**.\n\n"
            f"Would you like me to generate practice questions on a specific topic right now?"
        )

    # 6. Practice questions
    if any(k in q for k in ["practice question", "quiz", "mcq", "test me", "sample question"]):
        target = "DBMS & Java"
        if "java" in q:
            target = "Java Programming"
        elif "dbms" in q or "sql" in q or "database" in q:
            target = "DBMS"
        elif "dsa" in q or "algorithm" in q or "data structure" in q:
            target = "Data Structures & Algorithms"
        elif "os" in q or "operating" in q:
            target = "Operating Systems"

        if "java" in target.lower():
            return (
                "### Practice Questions: Java Programming\n\n"
                "**Q1.** What is the difference between `==` and `.equals()` in Java?\n"
                "- *Hint:* Think reference equality vs. content equality in `String`.\n\n"
                "**Q2.** Why is `String` immutable in Java, and when should you prefer `StringBuilder`?\n\n"
                "**Q3 (MCQ):** Which collection preserves insertion order and forbids duplicate elements?\n"
                "A) `HashSet`  B) `TreeSet`  C) `LinkedHashSet`  D) `PriorityQueue`\n"
                "*(Answer: C — `LinkedHashSet`)*\n\n"
                "Head to **Quiz Center** for interactive graded quizzes with instant explanations!"
            )
        return (
            f"### Practice Questions ({target})\n\n"
            "**Q1 (DBMS):** Explain the difference between 2NF and 3NF with an example of transitive dependency.\n\n"
            "**Q2 (DSA):** Why does Merge Sort always run in O(n log n) even in the worst case, while Quick Sort can degrade to O(n²)?\n\n"
            "**Q3 (MCQ):** Which ACID property guarantees that partial updates of a failed transaction are rolled back?\n"
            "A) Atomicity  B) Isolation  C) Consistency  D) Durability\n"
            "*(Answer: A — Atomicity)*\n\n"
            "You can take full timed quizzes in the **Quiz Center** tab and save your scores automatically."
        )

    # 7. Explain Java
    if "java" in q:
        return (
            "### Java Programming — Explained Simply\n\n"
            "Java is a **class-based, object-oriented** language built around *\"Write Once, Run Anywhere\"* via the **JVM (Java Virtual Machine)**.\n\n"
            "**4 Core Pillars of Java OOP:**\n"
            "1. **Encapsulation:** Bundle data (`private` fields) and methods together inside a class with controlled getters/setters.\n"
            "2. **Inheritance:** Reuse and extend behavior (`class Car extends Vehicle`).\n"
            "3. **Polymorphism:** Same interface, different behavior (Method Overriding at runtime, Overloading at compile time).\n"
            "4. **Abstraction:** Hide complex details using `abstract` classes and `interface`s.\n\n"
            "```java\n"
            "class Student {\n"
            "    private String name;\n"
            "    Student(String name) { this.name = name; }\n"
            "    void greet() { System.out.println(\"Hi, \" + name); }\n"
            "}\n"
            "```\n\n"
            "Want me to explain **Java Collections**, **Multithreading**, or **Exception Handling** next?"
        )

    # 8. Explain DBMS
    if "dbms" in q or "database" in q or "normalization" in q or "sql" in q:
        return (
            "### DBMS (Database Management System) — Simple Guide\n\n"
            "Think of a **DBMS** as a smart, ultra-reliable digital librarian that stores structured tables, enforces rules, and lets multiple users query data safely at the same time.\n\n"
            "**Key Concepts You Must Know for Exams:**\n"
            "- **Primary Key:** Uniquely identifies every row in a table (never NULL).\n"
            "- **Foreign Key:** Links a row to a Primary Key in another table to maintain referential integrity.\n"
            "- **Normalization (1NF → 2NF → 3NF):** Organizes tables to eliminate duplicate data and update anomalies.\n"
            "- **ACID Properties:** **A**tomicity (all-or-nothing), **C**onsistency (valid rules), **I**solation (no interference), **D**urability (survives crashes).\n\n"
            "Try the **Learning Assistant** tab for step-by-step concept breakdowns across all your subjects!"
        )

    # 9. Explain Operating Systems / DSA / Networks
    if any(k in q for k in ["operating system", "deadlock", "paging", "dsa", "algorithm", "network", "tcp"]):
        return (
            "### Quick Concept Breakdown\n\n"
            "Here is a crisp exam-friendly summary:\n"
            "- **Deadlock (OS):** Occurs when 4 Coffman conditions hold simultaneously — *Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait*.\n"
            "- **BFS vs DFS (DSA):** BFS uses a Queue and finds shortest paths in unweighted graphs; DFS uses a Stack/recursion and excels at cycle detection & topological sort.\n"
            "- **TCP vs UDP (Networks):** TCP guarantees ordered, reliable delivery via 3-way handshake; UDP prioritizes low latency for streaming/gaming.\n\n"
            "Open **Learning Assistant** to generate full beginner, intermediate, or exam-prep guides for any topic!"
        )

    # 10. Assignments / deadlines
    if any(k in q for k in ["assignment", "deadline", "homework", "pending", "task"]):
        if not pending:
            return "🎉 You have **0 pending assignments** right now! Great job staying ahead."
        items = "\n".join(
            f"- **{a.title}** ({a.subject}) — Due `{a.due_date}` | Priority: **{a.priority.upper()}** | ~{a.estimated_hours}h"
            for a in pending[:5]
        )
        return (
            f"### Your Pending Assignments ({len(pending)})\n\n{items}\n\n"
            f"**Tip:** Tackle the highest-priority or nearest deadline first using a focused 90-minute sprint in your **Study Planner**."
        )

    # Default contextual greeting / response
    return (
        f"Hi **{s.name}**! I'm **EduMind AI** (running in **Local Demo Assistant Mode** — no external LLM API key is configured, so all insights come directly from your saved SQLite academic records and built-in academic knowledge base).\n\n"
        f"Here is your live snapshot:\n"
        f"- **Estimated Average:** {avg_pred:.1f}% across {len(marks)} subjects\n"
        f"- **Weakest Subject:** {weakest.subject_name if weakest else 'N/A'}\n"
        f"- **Pending Assignments:** {len(pending)}\n\n"
        f"Try asking me:\n"
        f"- *\"Analyze my academic performance\"*\n"
        f"- *\"Which subject is my weakest?\"*\n"
        f"- *\"Create a weekly study timetable\"*\n"
        f"- *\"Explain DBMS in simple language\"* or *\"Explain Java programming\"*"
    )


async def generate_ai_reply(
    db: Session,
    student: Student,
    user_message: str,
    history: List[ChatMessage],
) -> Tuple[str, str]:
    """
    Returns (reply_text, provider_mode).
    provider_mode is either 'external_llm' or 'local_demo_engine'.
    Never claims external LLM is connected when it is not.
    """
    ctx = build_student_context(db, student)
    context_text = _format_context_for_prompt(ctx)

    system_prompt = (
        "You are EduMind AI, a supportive, structured, and accurate personal AI student success companion. "
        f"Respond in an {student.ai_tone} tone. Use clear markdown headings, bullet points, and actionable study advice. "
        "Base all personalized academic insights strictly on the student's database profile below (never invent grades or attendance):\n\n"
        f"{context_text}\n\n"
        "Remember: predictions and recommendations are advisory academic guidance, not guaranteed official results."
    )

    formatted_history = [
        {"role": m.role, "content": m.content}
        for m in history[-10:]
    ]
    if not formatted_history or formatted_history[-1]["content"] != user_message:
        formatted_history.append({"role": "user", "content": user_message})

    if settings.has_external_llm:
        try:
            provider = settings.LLM_PROVIDER
            use_gemini = provider == "gemini" or (
                provider == "auto" and settings.LLM_API_KEY.startswith("AIza")
            )
            if use_gemini:
                text = await _call_gemini(system_prompt, formatted_history)
            else:
                text = await _call_openai_compatible(system_prompt, formatted_history)
            return text, "external_llm"
        except Exception as exc:
            fallback = _generate_local_demo_response(user_message, ctx, history)
            note = f"\n\n> *External LLM request failed ({type(exc).__name__}); responded using EduMind Local Demo Engine.*"
            return fallback + note, "local_demo_engine"

    return _generate_local_demo_response(user_message, ctx, history), "local_demo_engine"


async def generate_learning_explanation(
    subject: str,
    concept: str,
    level: str,
    student: Student,
) -> Tuple[str, str]:
    """Generate a structured explanation for the Learning Assistant page."""
    if settings.has_external_llm:
        prompt = (
            f"Explain the concept '{concept}' in the subject '{subject}' for a {student.course} "
            f"(Semester {student.semester}) student at the '{level}' level. "
            "Include: 1) Core Intuition, 2) Key Mechanics / Steps, 3) Practical Example or Code/Formula, "
            "4) Common Exam Mistakes, and 5) 2 Quick Self-Check Questions."
        )
        try:
            provider = settings.LLM_PROVIDER
            use_gemini = provider == "gemini" or (
                provider == "auto" and settings.LLM_API_KEY.startswith("AIza")
            )
            msgs = [{"role": "user", "content": prompt}]
            sys_p = "You are EduMind AI Learning Assistant, an expert university tutor."
            text = (
                await _call_gemini(sys_p, msgs)
                if use_gemini
                else await _call_openai_compatible(sys_p, msgs)
            )
            return text, "external_llm"
        except Exception:
            pass

    # Local structured knowledge response
    level_label = {
        "beginner": "Beginner-Friendly Intuition",
        "intermediate": "Intermediate Technical Depth",
        "exam-prep": "Exam-Focused Rapid Revision",
    }.get(level, "Structured Guide")

    c_lower = concept.lower()
    s_lower = subject.lower()

    if "java" in s_lower or "oop" in c_lower or "polymorphism" in c_lower or "thread" in c_lower:
        body = (
            f"## {concept} ({subject}) — {level_label}\n\n"
            f"### 1. Core Intuition\n"
            f"`{concept}` helps Java developers write modular, reusable, and type-safe programs that run cleanly on the JVM.\n\n"
            f"### 2. Key Principles\n"
            f"- Separate interface (what it does) from implementation (how it does it).\n"
            f"- Favor composition and clear encapsulation (`private` state + well-defined methods).\n"
            f"- Understand compile-time checks vs. runtime dispatch on the JVM.\n\n"
            f"### 3. Code Example\n"
            f"```java\n"
            f"interface StudyModule {{\n"
            f"    void review();\n"
            f"}}\n"
            f"class JavaModule implements StudyModule {{\n"
            f"    public void review() {{ System.out.println(\"Practicing {concept}\"); }}\n"
            f"}}\n"
            f"```\n\n"
            f"### 4. Common Exam Pitfalls\n"
            f"- Confusing method overloading (compile-time, different parameters) with overriding (runtime, same signature).\n"
            f"- Forgetting `NullPointerException` guards or thread-safety when sharing mutable objects.\n\n"
            f"### 5. Quick Self-Check\n"
            f"1. Can you explain `{concept}` in one sentence without using jargon?\n"
            f"2. What happens at runtime if an inherited method is marked `final`?"
        )
    elif "dbms" in s_lower or "database" in s_lower or "normal" in c_lower or "acid" in c_lower or "sql" in c_lower:
        body = (
            f"## {concept} ({subject}) — {level_label}\n\n"
            f"### 1. Core Intuition\n"
            f"In relational databases, `{concept}` ensures data remains accurate, fast to query, and free from update anomalies.\n\n"
            f"### 2. Step-by-Step Breakdown\n"
            f"- **Why it exists:** Prevents redundant rows and inconsistent updates across concurrent transactions.\n"
            f"- **How it works:** Relies on keys (Primary/Foreign), functional dependencies, or write-ahead logging.\n\n"
            f"### 3. Practical SQL / Schema Example\n"
            f"```sql\n"
            f"SELECT subject_name, AVG(score) AS avg_score\n"
            f"FROM student_marks\n"
            f"GROUP BY subject_name\n"
            f"HAVING AVG(score) >= 75;\n"
            f"```\n\n"
            f"### 4. Exam Tip\n"
            f"- Always show a small 3-row before/after table when explaining normalization or anomalies — graders award full marks for concrete examples.\n\n"
            f"### 5. Quick Self-Check\n"
            f"1. Why does `HAVING` run after `GROUP BY` while `WHERE` runs before?\n"
            f"2. Which anomaly happens when deleting one entity accidentally deletes unrelated info?"
        )
    else:
        body = (
            f"## {concept} ({subject}) — {level_label}\n\n"
            f"### 1. Core Intuition\n"
            f"`{concept}` is a foundational building block in **{subject}**. Think of it as a structured rule or mechanism for solving recurring engineering problems predictably and efficiently.\n\n"
            f"### 2. Key Mechanics\n"
            f"- **Inputs & State:** Identify what data or resources enter the system.\n"
            f"- **Transformation / Rule:** Trace the exact invariant or algorithm applied step by step.\n"
            f"- **Trade-offs:** Evaluate time, space, reliability, or complexity limits.\n\n"
            f"### 3. Study & Exam Strategy ({level_label})\n"
            f"- Draw a labeled diagram of `{concept}` from memory.\n"
            f"- Work through one small boundary/edge case by hand.\n"
            f"- Summarize the definition, formula/rule, and 2 real-world uses in your **Notes & Resources**.\n\n"
            f"### 4. Quick Self-Check\n"
            f"1. What problem would occur if `{concept}` were removed from {subject}?\n"
            f"2. What is the main trade-off or limitation of `{concept}`?"
        )

    return body, "local_demo_engine"
