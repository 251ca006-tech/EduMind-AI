import { useCallback, useEffect, useState } from 'react'
import { api } from './services/api'
import { useTheme } from './hooks/useTheme'
import Layout from './components/Layout'
import LandingPage from './pages/LandingPage'
import DashboardPage from './pages/DashboardPage'
import ChatbotPage from './pages/ChatbotPage'
import PredictionPage from './pages/PredictionPage'
import AttendancePage from './pages/AttendancePage'
import PlannerPage from './pages/PlannerPage'
import AssignmentsPage from './pages/AssignmentsPage'
import LearningPage from './pages/LearningPage'
import QuizPage from './pages/QuizPage'
import NotesPage from './pages/NotesPage'
import ReportsPage from './pages/ReportsPage'
import ProfilePage from './pages/ProfilePage'

export default function App() {
  const [activePage, setActivePage] = useState(() => {
    const hash = window.location.hash.replace('#', '')
    return hash || 'landing'
  })
  const [student, setStudent] = useState(null)
  const [aiMode, setAiMode] = useState('local_demo_engine')
  const { theme, setTheme, toggleTheme } = useTheme('dark')

  const refreshProfile = useCallback(async () => {
    try {
      const [profile, status] = await Promise.all([
        api.getProfile(),
        api.getChatStatus(),
      ])
      setStudent(profile)
      setAiMode(status.provider_mode)
    } catch {
      // Backend error handled gracefully inside individual pages
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([api.getProfile(), api.getChatStatus()])
      .then(([profile, status]) => {
        if (!active) return
        setStudent(profile)
        setAiMode(status.provider_mode)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const navigate = (page) => {
    setActivePage(page)
    window.location.hash = page
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  useEffect(() => {
    const onHash = () => {
      const h = window.location.hash.replace('#', '')
      if (h) setActivePage(h)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const renderPage = () => {
    switch (activePage) {
      case 'landing':
        return <LandingPage onNavigate={navigate} student={student} />
      case 'dashboard':
        return <DashboardPage onNavigate={navigate} />
      case 'chatbot':
        return <ChatbotPage student={student} />
      case 'prediction':
        return (
          <PredictionPage
            key={student?.id || 'pred'}
            student={student}
            onStudentUpdated={() => refreshProfile()}
          />
        )
      case 'attendance':
        return <AttendancePage />
      case 'planner':
        return <PlannerPage />
      case 'assignments':
        return <AssignmentsPage />
      case 'learning':
        return <LearningPage />
      case 'quizzes':
        return <QuizPage />
      case 'notes':
        return <NotesPage />
      case 'reports':
        return <ReportsPage />
      case 'profile':
        return (
          <ProfilePage
            key={`${student?.id || 'prof'}-${student?.name || ''}`}
            student={student}
            onStudentUpdated={(updated) => setStudent(updated)}
            theme={theme}
            onSetTheme={setTheme}
          />
        )
      default:
        return <DashboardPage onNavigate={navigate} />
    }
  }

  return (
    <Layout
      activePage={activePage}
      onNavigate={navigate}
      theme={theme}
      onToggleTheme={toggleTheme}
      student={student}
      aiMode={aiMode}
    >
      {renderPage()}
    </Layout>
  )
}
