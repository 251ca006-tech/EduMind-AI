import { useState } from 'react'
import {
  LayoutDashboard,
  MessageSquareText,
  TrendingUp,
  CalendarCheck,
  Clock,
  ClipboardList,
  BookOpenCheck,
  HelpCircle,
  StickyNote,
  BarChart3,
  UserCog,
  Sun,
  Moon,
  Menu,
  X,
  Home,
  Cpu,
} from 'lucide-react'
import AiOrb from './AiOrb'

const NAV_SECTIONS = [
  {
    label: 'Core Workspace',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'chatbot', label: 'AI Chatbot', icon: MessageSquareText, badge: 'AI' },
      { id: 'prediction', label: 'Performance Prediction', icon: TrendingUp },
    ],
  },
  {
    label: 'Academics & Planning',
    items: [
      { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
      { id: 'planner', label: 'Study Planner', icon: Clock },
      { id: 'assignments', label: 'Assignments', icon: ClipboardList },
    ],
  },
  {
    label: 'Study & Mastery',
    items: [
      { id: 'learning', label: 'Learning Assistant', icon: BookOpenCheck },
      { id: 'quizzes', label: 'Quiz Center', icon: HelpCircle },
      { id: 'notes', label: 'Notes & Resources', icon: StickyNote },
      { id: 'reports', label: 'Progress Reports', icon: BarChart3 },
    ],
  },
  {
    label: 'Account',
    items: [
      { id: 'profile', label: 'Profile & Settings', icon: UserCog },
      { id: 'landing', label: 'Product Overview', icon: Home },
    ],
  },
]

const PAGE_TITLES = {
  landing: 'Welcome to EduMind AI',
  dashboard: 'Student Dashboard',
  chatbot: 'AI Academic Chatbot',
  prediction: 'Performance Prediction Engine',
  attendance: 'Attendance Management',
  planner: 'Study Planner & Timetable',
  assignments: 'Assignment Tracker',
  learning: 'Learning Assistant',
  quizzes: 'Interactive Quiz Center',
  notes: 'Notes & Resources',
  reports: 'Progress Reports & Analytics',
  profile: 'Profile & Settings',
}

export default function Layout({
  activePage,
  onNavigate,
  theme,
  onToggleTheme,
  student,
  aiMode,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleSelect = (id) => {
    onNavigate(id)
    setMobileOpen(false)
  }

  const initials = (student?.name || 'AS')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  const isChatPage = activePage === 'chatbot'

  return (
    <>
      <div className="ambient-canvas" aria-hidden="true">
        <div className="ambient-grid" />
        <div className="ambient-blob ambient-blob-1" />
        <div className="ambient-blob ambient-blob-2" />
        <div className="ambient-blob ambient-blob-3" />
      </div>

      <div className={`app-shell ${isChatPage ? 'app-shell--chat' : ''}`}>
        {mobileOpen && (
          <div className="sidebar-backdrop" onClick={() => setMobileOpen(false)} />
        )}

        <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
          <div className="sidebar-brand" onClick={() => handleSelect('landing')}>
            <AiOrb size="sm" />
            <div>
              <div className="brand-title">EduMind AI</div>
              <span className="brand-sub">Student Success Companion</span>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setMobileOpen(false)
              }}
              style={{
                marginLeft: 'auto',
                background: 'transparent',
                border: 'none',
                color: '#94a3b8',
                display: mobileOpen ? 'inline-flex' : 'none',
                cursor: 'pointer',
              }}
              aria-label="Close navigation"
            >
              <X size={18} />
            </button>
          </div>

          {NAV_SECTIONS.map((sec) => (
            <div key={sec.label}>
              <div className="nav-section-label">{sec.label}</div>
              <div className="nav-list">
                {sec.items.map((item) => {
                  const Icon = item.icon
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`nav-item ${activePage === item.id ? 'active' : ''}`}
                      onClick={() => handleSelect(item.id)}
                    >
                      <Icon size={17} />
                      <span>{item.label}</span>
                      {item.badge && <span className="nav-badge">{item.badge}</span>}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}

          <div className="sidebar-footer">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 10px',
                borderRadius: 11,
                background: 'rgba(0, 229, 255, 0.08)',
                border: '1px solid rgba(0, 229, 255, 0.2)',
                color: '#bae6fd',
                fontSize: '0.74rem',
                fontWeight: 600,
              }}
            >
              <Cpu size={14} color="#00e5ff" />
              <span>
                {aiMode === 'external_llm'
                  ? 'External LLM Connected'
                  : 'Local Demo AI Active'}
              </span>
            </div>

            <div
              className="student-pill"
              style={{ cursor: 'pointer' }}
              onClick={() => handleSelect('profile')}
            >
              <div className="avatar-circle">{initials}</div>
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    color: '#fff',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {student?.name || 'Aarav Sharma'}
                </div>
                <div
                  style={{
                    fontSize: '0.72rem',
                    color: '#94a3b8',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Sem {student?.semester || 5} • {student?.course || 'B.Tech CSE'}
                </div>
              </div>
            </div>
          </div>
        </aside>

        <div className="main-area">
          <header className="topbar">
            <div className="topbar-left">
              <button
                type="button"
                className="mobile-menu-btn"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
              >
                <Menu size={19} />
              </button>
              <div>
                <div style={{ fontWeight: 700, fontSize: '1rem' }}>
                  {PAGE_TITLES[activePage] || 'EduMind AI'}
                </div>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                  {student?.university || 'Apex Institute of Technology'} •{' '}
                  {student?.roll_number || 'CSE-2024-042'}
                </div>
              </div>
            </div>

            <div className="topbar-actions">
              {activePage !== 'chatbot' && (
                <button
                  type="button"
                  className="btn btn-glow btn-sm"
                  onClick={() => onNavigate('chatbot')}
                >
                  <MessageSquareText size={15} />
                  Ask EduMind AI
                </button>
              )}
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={onToggleTheme}
                title={`Switch to ${theme === 'dark' ? 'daylight' : 'midnight'} glass mode`}
              >
                {theme === 'dark' ? <Sun size={15} color="#fbbf24" /> : <Moon size={15} />}
                {theme === 'dark' ? 'Light Glass' : 'Midnight'}
              </button>
            </div>
          </header>

          <main className={`page-content ${isChatPage ? 'page-content--chat' : ''}`}>{children}</main>
        </div>
      </div>
    </>
  )
}
