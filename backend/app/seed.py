from sqlalchemy.orm import Session
from app.models.entities import (
    Student,
    AcademicRecord,
    SubjectMark,
    AttendanceRecord,
    Assignment,
    StudySchedule,
    StudyGoal,
    Note,
    ChatConversation,
    ChatMessage,
    QuizResult,
)
from app.services.prediction_service import compute_subject_prediction, score_to_status


def seed_initial_data(db: Session) -> Student:
    """Populate realistic sample academic data if database is empty."""
    existing = db.query(Student).first()
    if existing:
        return existing

    student = Student(
        name="Aarav Sharma",
        email="aarav.sharma@university.edu",
        course="B.Tech Computer Science & Engineering",
        semester=5,
        roll_number="CSE-2024-042",
        university="Apex Institute of Technology",
        target_cgpa=9.0,
        daily_study_goal_hours=4.5,
        preferred_theme="light",
        ai_tone="encouraging",
        notifications_enabled=True,
    )
    db.add(student)
    db.flush()

    # Historical academic records (Semesters 1-4 + current Sem 5 projection)
    records = [
        AcademicRecord(
            student_id=student.id,
            semester_label="Sem 1",
            semester_number=1,
            sgpa=8.1,
            percentage=77.5,
            attendance_avg=88.0,
            study_hours_weekly=20.0,
            predicted_score=78.0,
            notes="Strong foundation in C Programming and Engineering Mathematics.",
        ),
        AcademicRecord(
            student_id=student.id,
            semester_label="Sem 2",
            semester_number=2,
            sgpa=8.4,
            percentage=80.2,
            attendance_avg=86.5,
            study_hours_weekly=22.0,
            predicted_score=80.5,
            notes="Improved lab consistency in Data Structures.",
        ),
        AcademicRecord(
            student_id=student.id,
            semester_label="Sem 3",
            semester_number=3,
            sgpa=8.2,
            percentage=78.9,
            attendance_avg=81.0,
            study_hours_weekly=21.5,
            predicted_score=79.0,
            notes="Discrete Math midterms dipped slightly; recovered in finals.",
        ),
        AcademicRecord(
            student_id=student.id,
            semester_label="Sem 4",
            semester_number=4,
            sgpa=8.6,
            percentage=82.4,
            attendance_avg=84.0,
            study_hours_weekly=25.0,
            predicted_score=82.5,
            notes="Consistent gains across Algorithms and Computer Organization.",
        ),
    ]
    db.add_all(records)

    # Current semester subject marks
    subjects_seed = [
        ("Java Programming", "CS501", 4, 88.0, 84.0, 91.0, 6.5),
        ("Database Management Systems", "CS502", 4, 79.0, 76.0, 82.0, 5.0),
        ("Data Structures & Algorithms", "CS503", 4, 91.0, 87.0, 93.0, 7.5),
        ("Operating Systems", "CS504", 4, 66.0, 70.0, 71.0, 3.5),
        ("Computer Networks", "CS505", 3, 75.0, 74.0, 78.0, 4.0),
    ]
    for name, code, credits, internal, prev, att, hrs in subjects_seed:
        pred = compute_subject_prediction(internal, prev, att, hrs)
        db.add(
            SubjectMark(
                student_id=student.id,
                subject_name=name,
                subject_code=code,
                credits=credits,
                internal_marks=internal,
                previous_marks=prev,
                attendance_percentage=att,
                study_hours=hrs,
                predicted_score=pred,
                status=score_to_status(pred, att),
            )
        )

    # Attendance records matching subjects
    attendance_seed = [
        ("Java Programming", "CS501", 34, 31, 75.0),
        ("Database Management Systems", "CS502", 34, 28, 75.0),
        ("Data Structures & Algorithms", "CS503", 30, 28, 75.0),
        ("Operating Systems", "CS504", 31, 22, 75.0),
        ("Computer Networks", "CS505", 32, 25, 75.0),
    ]
    for name, code, total, attended, req in attendance_seed:
        db.add(
            AttendanceRecord(
                student_id=student.id,
                subject_name=name,
                subject_code=code,
                total_classes=total,
                attended_classes=attended,
                required_percentage=req,
            )
        )

    # Assignments
    assignments_seed = [
        (
            "ER Diagram & BCNF Normalization Lab",
            "Database Management Systems",
            "Design normalized relational schema for a university portal and write 10 SQL join queries.",
            "2026-12-22",
            "high",
            "in_progress",
            3.5,
        ),
        (
            "CPU Scheduling Simulator (SJF & Round Robin)",
            "Operating Systems",
            "Implement preemptive and non-preemptive scheduling metrics in C/Python.",
            "2026-12-20",
            "high",
            "pending",
            4.0,
        ),
        (
            "Multithreaded Banking System in Java",
            "Java Programming",
            "Demonstrate synchronized deposits, ReentrantLock, and ExecutorService thread pools.",
            "2026-12-26",
            "medium",
            "pending",
            3.0,
        ),
        (
            "Dijkstra & Minimum Spanning Tree Worksheet",
            "Data Structures & Algorithms",
            "Solve 6 weighted graph problems with complexity proofs.",
            "2026-12-19",
            "medium",
            "completed",
            2.5,
        ),
        (
            "TCP Socket Echo Server & Wireshark Trace",
            "Computer Networks",
            "Capture 3-way handshake packets and document sequence/ack numbers.",
            "2026-12-28",
            "low",
            "pending",
            2.0,
        ),
    ]
    for title, sub, desc, due, prio, status, hrs in assignments_seed:
        db.add(
            Assignment(
                student_id=student.id,
                title=title,
                subject=sub,
                description=desc,
                due_date=due,
                priority=prio,
                status=status,
                estimated_hours=hrs,
            )
        )

    # Weekly study schedule
    schedule_seed = [
        ("Monday", "07:30 - 09:00", "Operating Systems", "Deadlocks, Banker's Algorithm & Paging", 1.5, "Deep Focus", True),
        ("Monday", "18:00 - 19:30", "Database Management Systems", "Normalization (3NF & BCNF) Practice", 1.5, "Problem Solving", False),
        ("Tuesday", "07:30 - 09:00", "Data Structures & Algorithms", "Dynamic Programming & Graph Shortest Paths", 1.5, "Coding Practice", True),
        ("Wednesday", "18:30 - 20:00", "Operating Systems", "Virtual Memory & Page Replacement", 1.5, "Concept Repair", False),
        ("Thursday", "07:30 - 09:00", "Java Programming", "Collections Framework & Streams API", 1.5, "Lab Prep", False),
        ("Friday", "17:30 - 19:00", "Computer Networks", "Subnetting & TCP Congestion Control", 1.5, "Revision", False),
        ("Saturday", "10:00 - 12:00", "Operating Systems", "Timed Mock Questions & Quiz Review", 2.0, "Mock Test", False),
        ("Sunday", "16:00 - 17:30", "All Subjects", "Weekly Flashcards & Note Consolidation", 1.5, "Active Recall", False),
    ]
    for day, slot, sub, topic, hrs, ftype, done in schedule_seed:
        db.add(
            StudySchedule(
                student_id=student.id,
                day_of_week=day,
                time_slot=slot,
                subject=sub,
                topic=topic,
                duration_hours=hrs,
                focus_type=ftype,
                completed=done,
            )
        )

    # Study goals
    goals_seed = [
        ("Bring Operating Systems predicted score above 78%", "Operating Systems", 8.0, 3.5, False),
        ("Complete 40 SQL & Normalization practice problems", "Database Management Systems", 6.0, 4.5, False),
        ("Master Graph Traversals & DP Patterns", "Data Structures & Algorithms", 7.0, 7.0, True),
    ]
    for title, sub, target, logged, done in goals_seed:
        db.add(
            StudyGoal(
                student_id=student.id,
                title=title,
                subject=sub,
                target_hours=target,
                logged_hours=logged,
                completed=done,
            )
        )

    # Notes
    notes_seed = [
        (
            "ACID Properties & Transaction Isolation Levels",
            "Database Management Systems",
            "dbms,acid,sql,exam",
            "# ACID Properties Cheat Sheet\n\n- **Atomicity:** All operations in a transaction succeed or none do (Undo/Redo logs).\n- **Consistency:** Database invariants remain valid before and after commit.\n- **Isolation:** Concurrent transactions do not corrupt intermediate states (Read Uncommitted -> Serializable).\n- **Durability:** Committed data survives power/crash failures.\n\n**Exam Tip:** Remember Dirty Read, Non-Repeatable Read, and Phantom Read anomalies!",
            True,
        ),
        (
            "Deadlock Conditions & Prevention Strategies",
            "Operating Systems",
            "os,deadlock,coffman,important",
            "# Four Coffman Conditions for Deadlock\n\n1. **Mutual Exclusion**\n2. **Hold and Wait**\n3. **No Preemption**\n4. **Circular Wait**\n\nBreak *any one* condition to prevent deadlock! Banker's Algorithm checks for a **Safe Sequence** before allocating resources.",
            True,
        ),
        (
            "Java Collections Hierarchy Quick Map",
            "Java Programming",
            "java,collections,oop",
            "# Choosing the Right Java Collection\n\n- `ArrayList`: Fast random access O(1), slow middle insert.\n- `LinkedHashSet`: Unique items + insertion order.\n- `HashMap`: O(1) average key-value lookup.\n- `TreeMap`: Sorted keys in O(log n).",
            False,
        ),
    ]
    for title, sub, tags, content, pinned in notes_seed:
        db.add(
            Note(
                student_id=student.id,
                title=title,
                subject=sub,
                tags=tags,
                content=content,
                is_pinned=pinned,
            )
        )

    # Sample quiz results
    quiz_seed = [
        ("Java Programming", "OOP, Collections & Concurrency", 5, 5, 100.0, 95),
        ("Database Management Systems", "Normalization, SQL & Transactions", 4, 5, 80.0, 140),
        ("Operating Systems", "Processes, Scheduling & Deadlocks", 3, 5, 60.0, 165),
    ]
    for sub, topic, score, total, pct, secs in quiz_seed:
        db.add(
            QuizResult(
                student_id=student.id,
                subject=sub,
                topic=topic,
                score=score,
                total_questions=total,
                percentage=pct,
                time_taken_seconds=secs,
            )
        )

    # Sample persistent chat conversation
    conv = ChatConversation(
        student_id=student.id,
        title="Semester 5 Academic Check-in",
    )
    db.add(conv)
    db.flush()

    db.add_all(
        [
            ChatMessage(
                conversation_id=conv.id,
                role="user",
                content="Analyze my academic performance and tell me which subject needs the most attention.",
            ),
            ChatMessage(
                conversation_id=conv.id,
                role="assistant",
                provider_mode="local_demo_engine",
                content=(
                    "### Academic Snapshot for Aarav Sharma (Sem 5)\n\n"
                    "- **Strongest Subject:** Data Structures & Algorithms (**89.3%** predicted)\n"
                    "- **Needs Most Attention:** **Operating Systems** (**67.2%** predicted, **71%** attendance)\n\n"
                    "### Priority Actions\n"
                    "1. Attend the next 5 consecutive Operating Systems classes to cross the 75% safety threshold.\n"
                    "2. Add 2.5 focused hours/week on Deadlocks & Virtual Memory in your **Study Planner**.\n"
                    "3. Complete your upcoming OS CPU Scheduling assignment early to boost internal marks."
                ),
            ),
        ]
    )

    db.commit()
    db.refresh(student)
    return student
