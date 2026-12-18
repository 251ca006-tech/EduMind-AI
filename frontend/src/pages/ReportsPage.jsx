import { useEffect, useState } from 'react'
import { Printer, Award, TrendingUp, CalendarCheck } from 'lucide-react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
} from 'recharts'
import { api } from '../services/api'
import PageHeader from '../components/PageHeader'
import StatCard from '../components/StatCard'
import { LoadingSkeleton } from '../components/LoadingSkeleton'

const GLASS_TOOLTIP = {
  background: 'rgba(10, 15, 32, 0.92)',
  backdropFilter: 'blur(14px)',
  border: '1px solid rgba(0, 229, 255, 0.35)',
  borderRadius: 12,
  color: '#f8fafc',
}

export default function ReportsPage() {
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .getDashboard()
      .then(setDashboard)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        <PageHeader title="Progress Reports & Analytics" subtitle="Compiling your academic analytics dossier..." />
        <LoadingSkeleton cards={3} charts />
      </div>
    )
  }

  if (error || !dashboard) {
    return (
      <div className="card" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}>
        {error || 'Unable to load reports.'}
      </div>
    )
  }

  const { student, kpis, subject_performance, semester_trend, recent_quizzes } = dashboard

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <PageHeader
        badge={<span className="badge badge-info">Academic Analytics Dossier</span>}
        title="Progress Reports & Analytics"
        subtitle={`Performance intelligence summary for ${student.name} (${student.course})`}
        actions={
          <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
            <Printer size={16} /> Print Report
          </button>
        }
      />

      <div className="grid-3">
        <StatCard
          title="Projected Semester Score"
          value={`${kpis.estimated_score}%`}
          subtitle={`Est. SGPA ${kpis.estimated_sgpa} (Target: ${student.target_cgpa})`}
          icon={TrendingUp}
          accent="#00e5ff"
          glow
        />
        <StatCard
          title="Overall Attendance"
          value={`${kpis.overall_attendance}%`}
          subtitle={`Across ${subject_performance.length} tracked subjects`}
          icon={CalendarCheck}
          accent="#21d6a5"
        />
        <StatCard
          title="Average Quiz Mastery"
          value={`${kpis.avg_quiz_score}%`}
          subtitle={`${recent_quizzes.length} recent quiz evaluation(s)`}
          icon={Award}
          accent="#a855f7"
        />
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 14 }}>
            Multi-Semester Score & Attendance Trajectory
          </h3>
          <div style={{ width: '100%', height: 290 }}>
            <ResponsiveContainer>
              <LineChart data={semester_trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="semester" stroke="var(--text-muted)" fontSize={12} />
                <YAxis domain={[50, 100]} stroke="var(--text-muted)" fontSize={12} />
                <Tooltip contentStyle={GLASS_TOOLTIP} />
                <Legend />
                <Line type="monotone" dataKey="percentage" name="Score %" stroke="#00e5ff" strokeWidth={2.5} />
                <Line type="monotone" dataKey="attendance" name="Attendance %" stroke="#21d6a5" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 14 }}>
            Subject Balance Radar (Internal vs Predicted)
          </h3>
          <div style={{ width: '100%', height: 290 }}>
            <ResponsiveContainer>
              <RadarChart data={subject_performance}>
                <PolarGrid stroke="rgba(255,255,255,0.14)" />
                <PolarAngleAxis dataKey="short_name" stroke="var(--text-muted)" fontSize={12} />
                <PolarRadiusAxis domain={[0, 100]} fontSize={10} />
                <Radar name="Internal" dataKey="internal" stroke="#00e5ff" fill="#00e5ff" fillOpacity={0.25} />
                <Radar name="Predicted" dataKey="predicted" stroke="#ec4899" fill="#a855f7" fillOpacity={0.28} />
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {recent_quizzes.length > 0 && (
        <div className="card">
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 14 }}>
            Recent Quiz Score Distribution
          </h3>
          <div style={{ width: '100%', height: 245 }}>
            <ResponsiveContainer>
              <BarChart data={recent_quizzes}>
                <defs>
                  <linearGradient id="quizBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ec4899" />
                    <stop offset="100%" stopColor="#8b5cf6" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="subject" stroke="var(--text-muted)" fontSize={12} />
                <YAxis domain={[0, 100]} stroke="var(--text-muted)" fontSize={12} />
                <Tooltip contentStyle={GLASS_TOOLTIP} />
                <Bar dataKey="percentage" name="Quiz %" fill="url(#quizBarGrad)" radius={[7, 7, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  )
}
