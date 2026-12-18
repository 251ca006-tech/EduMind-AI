import {
  Sparkles,
  MessageSquareText,
  TrendingUp,
  CalendarCheck,
  Clock,
  ClipboardList,
  BookOpenCheck,
  StickyNote,
  BarChart3,
  ArrowRight,
  ShieldCheck,
  Zap,
  BrainCircuit,
  Layers,
} from 'lucide-react'
import AiOrb from '../components/AiOrb'

const FEATURES = [
  {
    id: 'chatbot',
    icon: MessageSquareText,
    title: 'Context-Aware AI Chatbot',
    desc: 'ChatGPT-style academic companion grounded in your real marks, attendance, and upcoming deadlines.',
    color: '#00e5ff',
  },
  {
    id: 'prediction',
    icon: TrendingUp,
    title: 'Performance Prediction Engine',
    desc: 'Transparent weighted estimation across internal marks, previous scores, attendance, and study hours.',
    color: '#367bff',
  },
  {
    id: 'attendance',
    icon: CalendarCheck,
    title: 'Smart Attendance Tracker',
    desc: 'Subject-wise 75% safety calculator telling you exactly how many classes you must attend or can miss.',
    color: '#21d6a5',
  },
  {
    id: 'planner',
    icon: Clock,
    title: 'Weekly Study Planner',
    desc: 'Build a balanced weekly timetable and track subject-wise study goals with logged hours.',
    color: '#8b5cf6',
  },
  {
    id: 'assignments',
    icon: ClipboardList,
    title: 'Assignment Manager',
    desc: 'Track priorities, due dates, and completion progress so internal assessments never slip.',
    color: '#fbbf24',
  },
  {
    id: 'learning',
    icon: BookOpenCheck,
    title: 'Learning Assistant & Quizzes',
    desc: 'Instant beginner-to-exam concept guides plus timed MCQ quizzes with detailed explanations.',
    color: '#ec4899',
  },
  {
    id: 'notes',
    icon: StickyNote,
    title: 'Notes & Knowledge Vault',
    desc: 'Create, tag, pin, and search study notes with clean Markdown rendering.',
    color: '#38bdf8',
  },
  {
    id: 'reports',
    icon: BarChart3,
    title: 'Visual Progress Reports',
    desc: 'Multi-semester SGPA trends, subject radar comparisons, and printable performance summaries.',
    color: '#a855f7',
  },
]

const BENEFITS = [
  { icon: BrainCircuit, label: 'Database-Grounded AI Guidance', color: '#00e5ff' },
  { icon: ShieldCheck, label: 'SQLite Local Persistence', color: '#21d6a5' },
  { icon: Zap, label: 'Transparent Prediction Weights', color: '#367bff' },
  { icon: Layers, label: '12 Integrated Academic Modules', color: '#ec4899' },
]

export default function LandingPage({ onNavigate, student }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <section className="landing-hero">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
            gap: 36,
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span className="badge badge-info">
                <Sparkles size={13} />
                EduMind AI • Glassmorphism Pro
              </span>
              <span className="badge badge-violet">Academic Intelligence OS</span>
            </div>

            <h1
              className="gradient-text"
              style={{
                fontSize: 'clamp(2.15rem, 3.8vw, 3.15rem)',
                fontWeight: 800,
                lineHeight: 1.1,
              }}
            >
              Your Personal AI Student Success Companion
            </h1>

            <p style={{ color: 'var(--text-secondary)', fontSize: '1.02rem', maxWidth: 580 }}>
              Predict semester outcomes, converse with an AI tutor connected directly to
              your academic records, protect your 75% attendance margin, and orchestrate
              every assignment, quiz, and study block inside one futuristic workspace.
            </p>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 4 }}>
              <button
                type="button"
                className="btn btn-glow"
                onClick={() => onNavigate('dashboard')}
              >
                Open Student Dashboard
                <ArrowRight size={17} />
              </button>
              <button
                type="button"
                className="btn btn-cyan"
                onClick={() => onNavigate('chatbot')}
              >
                <MessageSquareText size={17} />
                Launch AI Chatbot
              </button>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                gap: 10,
                marginTop: 6,
              }}
            >
              {BENEFITS.map((b) => {
                const Icon = b.icon
                return (
                  <div
                    key={b.label}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 9,
                      padding: '8px 12px',
                      borderRadius: 12,
                      background: 'var(--bg-surface-2)',
                      border: '1px solid var(--border)',
                      fontSize: '0.8rem',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <Icon size={15} color={b.color} />
                    <span>{b.label}</span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Right Animated Orb + Live Preview Card */}
          <div
            className="card card-active-glow"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
              background:
                'linear-gradient(145deg, rgba(54, 123, 255, 0.12), rgba(139, 92, 246, 0.11), rgba(8, 11, 24, 0.65))',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <AiOrb size="md" />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 800, fontSize: '1.05rem' }}>EduMind Core</span>
                  <span className="badge badge-success">Live Profile Synced</span>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  {student?.name || 'Aarav Sharma'} • Sem {student?.semester || 5} •{' '}
                  {student?.course || 'B.Tech CSE'}
                </div>
              </div>
            </div>

            <div
              style={{
                padding: 15,
                borderRadius: 14,
                background: 'rgba(8, 11, 24, 0.55)',
                border: '1px solid rgba(0, 229, 255, 0.25)',
              }}
            >
              <div
                style={{
                  fontSize: '0.73rem',
                  fontWeight: 700,
                  color: 'var(--neon-cyan)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                }}
              >
                AI Insight Preview
              </div>
              <div style={{ fontSize: '0.9rem', marginTop: 6, color: 'var(--text-primary)' }}>
                &ldquo;Operating Systems is projected at 67.2% with 71% attendance. Attending
                your next 5 classes and adding 2.5 hrs/wk brings you safely back on track.&rdquo;
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
              <div
                style={{
                  padding: 12,
                  borderRadius: 12,
                  background: 'var(--bg-surface-2)',
                  border: '1px solid var(--border)',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Platform</div>
                <div style={{ fontWeight: 800, fontSize: '1.15rem', color: 'var(--neon-cyan)' }}>
                  12 Pages
                </div>
              </div>
              <div
                style={{
                  padding: 12,
                  borderRadius: 12,
                  background: 'var(--bg-surface-2)',
                  border: '1px solid var(--border)',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Quiz Bank</div>
                <div style={{ fontWeight: 800, fontSize: '1.15rem', color: 'var(--purple)' }}>
                  5 Subjects
                </div>
              </div>
              <div
                style={{
                  padding: 12,
                  borderRadius: 12,
                  background: 'var(--bg-surface-2)',
                  border: '1px solid var(--border)',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Storage</div>
                <div style={{ fontWeight: 800, fontSize: '1.15rem', color: 'var(--success)' }}>
                  SQLite
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div style={{ marginBottom: 16 }}>
          <h2 className="gradient-text" style={{ fontSize: '1.45rem', fontWeight: 800 }}>
            Explore Every Intelligent Module
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: 4 }}>
            Select any glass module card to launch that workspace immediately.
          </p>
        </div>

        <div className="grid-3">
          {FEATURES.map((f) => {
            const Icon = f.icon
            return (
              <div
                key={f.id}
                className="card card-hover"
                onClick={() => onNavigate(f.id)}
                style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 12 }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 13,
                    background: `${f.color}22`,
                    border: `1px solid ${f.color}48`,
                    color: f.color,
                    display: 'grid',
                    placeItems: 'center',
                    boxShadow: `0 0 18px ${f.color}28`,
                  }}
                >
                  <Icon size={20} />
                </div>
                <h3 style={{ fontSize: '1.04rem', fontWeight: 700 }}>{f.title}</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', flex: 1 }}>
                  {f.desc}
                </p>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    color: f.color,
                  }}
                >
                  Launch Workspace <ArrowRight size={14} />
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
