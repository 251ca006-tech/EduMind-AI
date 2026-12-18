import { useEffect, useState } from 'react'
import {
  TrendingUp,
  CalendarCheck,
  ClipboardList,
  Award,
  Sparkles,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  MessageSquareText,
  BookOpen,
  Clock,
  HelpCircle,
} from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  AreaChart,
  Area,
  Legend,
} from 'recharts'
import { api } from '../services/api'
import PageHeader from '../components/PageHeader'
import StatCard from '../components/StatCard'
import { LoadingSkeleton } from '../components/LoadingSkeleton'

const GLASS_TOOLTIP_STYLE = {
  background: 'rgba(10, 15, 32, 0.92)',
  backdropFilter: 'blur(14px)',
  border: '1px solid rgba(0, 229, 255, 0.35)',
  borderRadius: 12,
  color: '#f8fafc',
}

export default function DashboardPage({ onNavigate }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    api
      .getDashboard()
      .then((res) => {
        if (active) {
          setData(res)
          setError('')
        }
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        <PageHeader
          title="Student Command Center"
          subtitle="Syncing your semester metrics, predictions, and AI insights..."
        />
        <LoadingSkeleton cards={4} charts />
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="card" style={{ padding: 28, borderColor: 'var(--danger)' }}>
        <h3 style={{ color: 'var(--danger)' }}>Could not load dashboard</h3>
        <p style={{ marginTop: 8, color: 'var(--text-secondary)' }}>
          {error || 'Make sure the FastAPI backend is running on port 8000.'}
        </p>
      </div>
    )
  }

  const {
    student,
    kpis,
    subject_performance,
    semester_trend,
    upcoming_assignments,
    recommendations,
  } = data

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <PageHeader
        badge={<span className="badge badge-info">Semester {student.semester} Intelligence</span>}
        title={`Welcome back, ${student.name}`}
        subtitle={`${student.course} • Target CGPA: ${student.target_cgpa} • Daily Study Goal: ${student.daily_study_goal_hours}h`}
        actions={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onNavigate('prediction')}
            >
              <TrendingUp size={16} />
              Run Predictor
            </button>
            <button
              type="button"
              className="btn btn-glow"
              onClick={() => onNavigate('chatbot')}
            >
              <MessageSquareText size={16} />
              Ask EduMind AI
            </button>
          </>
        }
      />

      {/* Quick Action Glass Strip */}
      <div
        className="card"
        style={{
          padding: '12px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--neon-cyan)' }}>
          Quick Launch:
        </span>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('attendance')}>
            <CalendarCheck size={14} color="#21d6a5" /> Attendance
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('planner')}>
            <Clock size={14} color="#8b5cf6" /> Study Planner
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('assignments')}>
            <ClipboardList size={14} color="#fbbf24" /> Assignments
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('quizzes')}>
            <HelpCircle size={14} color="#ec4899" /> Take Quiz
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="kpi-grid">
        <StatCard
          title="Estimated Semester Score"
          value={`${kpis.estimated_score}%`}
          subtitle={`Projected SGPA ~${kpis.estimated_sgpa} (Demo Estimate)`}
          icon={TrendingUp}
          accent="#00e5ff"
          glow
          badge={<span className="badge badge-info">Forecast</span>}
        />
        <StatCard
          title="Overall Attendance"
          value={`${kpis.overall_attendance}%`}
          subtitle={
            kpis.overall_attendance >= 75
              ? 'Above 75% safety threshold'
              : 'Action needed in low subjects'
          }
          icon={CalendarCheck}
          accent={kpis.overall_attendance >= 75 ? '#21d6a5' : '#fb7185'}
          badge={
            <span
              className={`badge ${
                kpis.overall_attendance >= 75 ? 'badge-success' : 'badge-danger'
              }`}
            >
              {kpis.overall_attendance >= 75 ? 'Safe' : 'Alert'}
            </span>
          }
        />
        <StatCard
          title="Pending Assignments"
          value={kpis.pending_assignments}
          subtitle={`${kpis.completed_assignments} completed this term`}
          icon={ClipboardList}
          accent="#fbbf24"
        />
        <StatCard
          title="Quiz Avg & Study Hours"
          value={`${kpis.avg_quiz_score}%`}
          subtitle={`${kpis.weekly_study_hours}h planned • ${kpis.notes_count} saved notes`}
          icon={Award}
          accent="#a855f7"
        />
      </div>

      {/* Charts Row */}
      <div className="grid-asymmetric">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>
                Subject Performance: Internal vs Predicted
              </h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Compare current internal marks against your estimated semester scores
              </p>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => onNavigate('prediction')}>
              Details <ArrowRight size={14} />
            </button>
          </div>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={subject_performance} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="barBlueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00e5ff" />
                    <stop offset="100%" stopColor="#367bff" />
                  </linearGradient>
                  <linearGradient id="barVioletGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ec4899" />
                    <stop offset="100%" stopColor="#8b5cf6" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="short_name" stroke="var(--text-muted)" fontSize={12} />
                <YAxis domain={[0, 100]} stroke="var(--text-muted)" fontSize={12} />
                <Tooltip contentStyle={GLASS_TOOLTIP_STYLE} />
                <Legend />
                <Bar
                  dataKey="internal"
                  name="Internal %"
                  fill="url(#barBlueGrad)"
                  radius={[7, 7, 0, 0]}
                  animationDuration={700}
                />
                <Bar
                  dataKey="predicted"
                  name="Predicted %"
                  fill="url(#barVioletGrad)"
                  radius={[7, 7, 0, 0]}
                  animationDuration={900}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Semester Progress Trend</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Historical percentage & current semester estimate
              </p>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => onNavigate('reports')}>
              Reports <ArrowRight size={14} />
            </button>
          </div>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <AreaChart data={semester_trend} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="dashTrendGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00e5ff" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="semester" stroke="var(--text-muted)" fontSize={12} />
                <YAxis domain={[50, 100]} stroke="var(--text-muted)" fontSize={12} />
                <Tooltip contentStyle={GLASS_TOOLTIP_STYLE} />
                <Area
                  type="monotone"
                  dataKey="percentage"
                  name="Score %"
                  stroke="#00e5ff"
                  strokeWidth={2.5}
                  fill="url(#dashTrendGrad)"
                  animationDuration={850}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recommendations + Upcoming Assignments */}
      <div className="grid-2">
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <Sparkles size={18} color="#00e5ff" className="icon-float" />
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Personalized AI Recommendations</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {recommendations.map((rec, idx) => (
              <div
                key={idx}
                onClick={() => onNavigate(rec.target_page)}
                style={{
                  padding: '13px 15px',
                  borderRadius: 13,
                  background: 'var(--bg-surface-2)',
                  border: '1px solid var(--border)',
                  borderLeft: `3px solid ${
                    rec.type === 'alert' || rec.type === 'warning' ? '#fbbf24' : '#21d6a5'
                  }`,
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 12,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                {rec.type === 'alert' || rec.type === 'warning' ? (
                  <AlertTriangle size={18} color="#fbbf24" style={{ marginTop: 2, flexShrink: 0 }} />
                ) : (
                  <CheckCircle2 size={18} color="#21d6a5" style={{ marginTop: 2, flexShrink: 0 }} />
                )}
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{rec.title}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                    {rec.detail}
                  </div>
                </div>
                <ArrowRight size={15} color="var(--neon-cyan)" style={{ marginTop: 4 }} />
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <BookOpen size={18} color="#a855f7" />
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Upcoming Deadlines</h3>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => onNavigate('assignments')}>
              View All <ArrowRight size={14} />
            </button>
          </div>
          {upcoming_assignments.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              All assignments completed!
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {upcoming_assignments.map((asg) => (
                <div
                  key={asg.id}
                  style={{
                    padding: '13px 15px',
                    borderRadius: 13,
                    background: 'var(--bg-surface-2)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{asg.title}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {asg.subject} • Due {asg.due_date}
                    </div>
                  </div>
                  <span
                    className={`badge ${
                      asg.priority === 'high'
                        ? 'badge-danger'
                        : asg.priority === 'medium'
                        ? 'badge-warning'
                        : 'badge-info'
                    }`}
                  >
                    {asg.priority}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
