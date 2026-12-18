from typing import Dict, List

QUIZ_BANK: Dict[str, Dict] = {
    "Java Programming": {
        "topic": "OOP, Collections & Concurrency",
        "description": "Core Java fundamentals, polymorphism, exception handling, and memory model.",
        "questions": [
            {
                "id": "java_1",
                "question": "Which principle allows a subclass in Java to provide a specific implementation of a method already defined in its superclass?",
                "options": ["Method Overloading", "Method Overriding", "Encapsulation", "Abstraction"],
                "correct_index": 1,
                "explanation": "Method overriding occurs when a subclass redefines an inherited method with the exact same signature, enabling runtime polymorphism.",
            },
            {
                "id": "java_2",
                "question": "Which Java collection guarantees unique elements AND maintains insertion order?",
                "options": ["HashSet", "TreeSet", "LinkedHashSet", "ArrayList"],
                "correct_index": 2,
                "explanation": "LinkedHashSet uses a hash table with a doubly-linked list running through its entries, preserving insertion order without duplicates.",
            },
            {
                "id": "java_3",
                "question": "What happens if an unchecked RuntimeException is thrown and not caught in Java?",
                "options": [
                    "Code fails to compile",
                    "JVM propagates it up the call stack and terminates the thread if unhandled",
                    "It is silently ignored by the garbage collector",
                    "It converts automatically into a checked IOException",
                ],
                "correct_index": 1,
                "explanation": "Unchecked exceptions (subclasses of RuntimeException) do not require compile-time handling; if uncaught, they terminate the current thread.",
            },
            {
                "id": "java_4",
                "question": "Which keyword prevents a class from being subclassed in Java?",
                "options": ["static", "abstract", "final", "volatile"],
                "correct_index": 2,
                "explanation": "Marking a class as 'final' prevents inheritance (e.g., java.lang.String is a final class).",
            },
            {
                "id": "java_5",
                "question": "In Java, where are object instances created with 'new' stored?",
                "options": ["Stack memory", "Heap memory", "CPU Registers", "Method Area only"],
                "correct_index": 1,
                "explanation": "All objects created with 'new' are allocated on the Heap, while local primitive variables and object references live on the thread Stack.",
            },
        ],
    },
    "Database Management Systems": {
        "topic": "Normalization, SQL & Transactions",
        "description": "ACID properties, relational algebra, indexing, and normal forms (1NF-BCNF).",
        "questions": [
            {
                "id": "dbms_1",
                "question": "Which ACID property ensures that a transaction takes the database from one valid state to another, respecting all constraints?",
                "options": ["Atomicity", "Consistency", "Isolation", "Durability"],
                "correct_index": 1,
                "explanation": "Consistency ensures all integrity constraints, foreign keys, and domain rules remain satisfied before and after a transaction.",
            },
            {
                "id": "dbms_2",
                "question": "A relation is in Second Normal Form (2NF) if it is in 1NF and has no:",
                "options": [
                    "Transitive dependencies",
                    "Partial dependencies on a composite primary key",
                    "Multi-valued attributes",
                    "Foreign keys",
                ],
                "correct_index": 1,
                "explanation": "2NF eliminates partial dependencies where a non-prime attribute depends on only part of a composite candidate key.",
            },
            {
                "id": "dbms_3",
                "question": "Which SQL clause is used to filter groups created by GROUP BY?",
                "options": ["WHERE", "ORDER BY", "HAVING", "DISTINCT"],
                "correct_index": 2,
                "explanation": "WHERE filters individual rows before grouping, whereas HAVING filters aggregated groups after GROUP BY.",
            },
            {
                "id": "dbms_4",
                "question": "Which data structure is most commonly used by relational databases to implement B-Tree / B+ Tree indexes?",
                "options": [
                    "Balanced multi-way search tree",
                    "Singly linked list",
                    "Stack",
                    "Adjacency matrix",
                ],
                "correct_index": 0,
                "explanation": "B+ Trees are balanced multi-way search trees optimized for disk/page reads and efficient range queries.",
            },
            {
                "id": "dbms_5",
                "question": "What phenomenon occurs when Transaction T1 reads uncommitted data written by Transaction T2, which later rolls back?",
                "options": ["Phantom Read", "Dirty Read", "Lost Update", "Deadlock"],
                "correct_index": 1,
                "explanation": "A Dirty Read happens when a transaction reads uncommitted changes from another concurrent transaction that fails or rolls back.",
            },
        ],
    },
    "Data Structures & Algorithms": {
        "topic": "Trees, Graphs & Time Complexity",
        "description": "Asymptotic analysis, sorting, graph traversals, and dynamic programming.",
        "questions": [
            {
                "id": "dsa_1",
                "question": "What is the average-case time complexity of searching for an element in a balanced Binary Search Tree (like AVL or Red-Black Tree)?",
                "options": ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
                "correct_index": 1,
                "explanation": "Balanced BSTs keep tree height at O(log n), so search, insertion, and deletion run in O(log n).",
            },
            {
                "id": "dsa_2",
                "question": "Which graph traversal algorithm guarantees finding the shortest path in an unweighted graph?",
                "options": [
                    "Depth-First Search (DFS)",
                    "Breadth-First Search (BFS)",
                    "Topological Sort",
                    "Kruskal's Algorithm",
                ],
                "correct_index": 1,
                "explanation": "BFS explores vertices layer by layer in order of distance from the source, guaranteeing the shortest path in unweighted graphs.",
            },
            {
                "id": "dsa_3",
                "question": "Which sorting algorithm has O(n log n) worst-case time complexity and is stable?",
                "options": ["Quick Sort", "Heap Sort", "Merge Sort", "Selection Sort"],
                "correct_index": 2,
                "explanation": "Merge Sort guarantees O(n log n) in best, average, and worst cases while preserving relative order of equal elements.",
            },
            {
                "id": "dsa_4",
                "question": "A Min-Heap supports extracting the minimum element in:",
                "options": ["O(1)", "O(log n)", "O(n)", "O(n^2)"],
                "correct_index": 1,
                "explanation": "Viewing the minimum is O(1), but extracting it requires swapping the root with the last leaf and heapifying down, taking O(log n).",
            },
            {
                "id": "dsa_5",
                "question": "Which data structure is ideal for implementing an LRU (Least Recently Used) Cache in O(1) time?",
                "options": [
                    "Stack + Array",
                    "Hash Map + Doubly Linked List",
                    "Binary Tree + Queue",
                    "Priority Queue only",
                ],
                "correct_index": 1,
                "explanation": "A Hash Map gives O(1) key lookup while a Doubly Linked List gives O(1) node promotion and eviction.",
            },
        ],
    },
    "Operating Systems": {
        "topic": "Processes, Scheduling & Deadlocks",
        "description": "CPU scheduling, virtual memory, paging, synchronization, and semaphores.",
        "questions": [
            {
                "id": "os_1",
                "question": "Which of the following is NOT one of the four Coffman conditions required for deadlock?",
                "options": ["Mutual Exclusion", "Hold and Wait", "Preemption", "Circular Wait"],
                "correct_index": 2,
                "explanation": "The 4 Coffman conditions are Mutual Exclusion, Hold and Wait, NO Preemption, and Circular Wait.",
            },
            {
                "id": "os_2",
                "question": "What is Thrashing in virtual memory management?",
                "options": [
                    "CPU overheating due to high clock speed",
                    "Excessive paging where the system spends more time swapping pages than executing instructions",
                    "Memory fragmentation inside a single cache line",
                    "Deadlock between two kernel threads",
                ],
                "correct_index": 1,
                "explanation": "Thrashing occurs when working sets exceed available physical frames, causing constant page faults and collapsing CPU utilization.",
            },
            {
                "id": "os_3",
                "question": "Which CPU scheduling algorithm minimizes average waiting time for a known set of burst times?",
                "options": ["First-Come First-Served", "Round Robin", "Shortest Job First (SJF)", "Priority Aging"],
                "correct_index": 2,
                "explanation": "SJF (provably optimal for average waiting time) executes processes with the smallest CPU burst next.",
            },
            {
                "id": "os_4",
                "question": "Which IPC mechanism allows processes to communicate fastest without kernel copying per read/write?",
                "options": ["Pipes", "Message Queues", "Shared Memory", "Sockets"],
                "correct_index": 2,
                "explanation": "Once mapped into address spaces, Shared Memory lets processes read/write directly at memory speed without repeated syscalls.",
            },
            {
                "id": "os_5",
                "question": "What is a Page Fault?",
                "options": [
                    "A hardware failure in RAM chips",
                    "An interrupt raised when a process accesses a virtual page not currently loaded in physical RAM",
                    "A syntax error in OS kernel code",
                    "A corrupted disk sector",
                ],
                "correct_index": 1,
                "explanation": "The MMU triggers a page fault trap so the OS can fetch the required page from secondary storage into a free frame.",
            },
        ],
    },
    "Computer Networks": {
        "topic": "OSI Model, TCP/IP & Routing",
        "description": "Transport layer reliability, HTTP/DNS, subnetting, and congestion control.",
        "questions": [
            {
                "id": "cn_1",
                "question": "At which layer of the OSI model do Routers primarily operate?",
                "options": ["Data Link Layer (Layer 2)", "Network Layer (Layer 3)", "Transport Layer (Layer 4)", "Session Layer (Layer 5)"],
                "correct_index": 1,
                "explanation": "Routers inspect IP addresses and forward packets across networks at Layer 3 (Network Layer).",
            },
            {
                "id": "cn_2",
                "question": "Which sequence accurately describes the TCP 3-way handshake?",
                "options": [
                    "SYN -> ACK -> FIN",
                    "SYN -> SYN-ACK -> ACK",
                    "ACK -> SYN -> SYN-ACK",
                    "HELLO -> SYN -> ACK",
                ],
                "correct_index": 1,
                "explanation": "Client sends SYN, server replies SYN-ACK, and client confirms with ACK to establish a reliable full-duplex connection.",
            },
            {
                "id": "cn_3",
                "question": "Which protocol resolves a domain name like edumind.ai into an IPv4/IPv6 address?",
                "options": ["ARP", "DHCP", "DNS", "ICMP"],
                "correct_index": 2,
                "explanation": "DNS (Domain Name System) translates human-readable hostnames into IP addresses.",
            },
            {
                "id": "cn_4",
                "question": "Why is UDP preferred over TCP for live video conferencing and online gaming?",
                "options": [
                    "UDP encrypts all packets automatically",
                    "UDP avoids connection setup and retransmission delays, lowering latency",
                    "UDP guarantees 100% packet delivery",
                    "UDP uses larger IP headers",
                ],
                "correct_index": 1,
                "explanation": "Real-time apps prefer low latency over perfect reliability; a late retransmitted frame is useless for live audio/video.",
            },
            {
                "id": "cn_5",
                "question": "Which HTTP status code indicates that a new resource was successfully created on the server?",
                "options": ["200 OK", "201 Created", "304 Not Modified", "403 Forbidden"],
                "correct_index": 1,
                "explanation": "201 Created indicates the request succeeded and led to one or more new resources being created.",
            },
        ],
    },
}


def list_quiz_catalog() -> List[Dict]:
    catalog = []
    for subject, data in QUIZ_BANK.items():
        catalog.append(
            {
                "subject": subject,
                "topic": data["topic"],
                "description": data["description"],
                "question_count": len(data["questions"]),
                "questions": [
                    {
                        "id": q["id"],
                        "question": q["question"],
                        "options": q["options"],
                    }
                    for q in data["questions"]
                ],
            }
        )
    return catalog


def grade_quiz(subject: str, answers: Dict[str, int]) -> Dict:
    quiz = QUIZ_BANK.get(subject)
    if not quiz:
        # fallback to matching partial
        for key, val in QUIZ_BANK.items():
            if subject.lower() in key.lower():
                quiz = val
                subject = key
                break
    if not quiz:
        raise ValueError(f"Quiz subject '{subject}' not found.")

    questions = quiz["questions"]
    correct_count = 0
    breakdown = []

    for q in questions:
        selected = answers.get(q["id"], -1)
        is_correct = selected == q["correct_index"]
        if is_correct:
            correct_count += 1
        breakdown.append(
            {
                "id": q["id"],
                "question": q["question"],
                "selected_index": selected,
                "correct_index": q["correct_index"],
                "is_correct": is_correct,
                "explanation": q["explanation"],
            }
        )

    total = len(questions)
    percentage = round((correct_count / max(total, 1)) * 100.0, 1)
    return {
        "subject": subject,
        "topic": quiz["topic"],
        "score": correct_count,
        "total_questions": total,
        "percentage": percentage,
        "breakdown": breakdown,
    }
