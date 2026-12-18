import { useEffect, useState } from 'react'
import {
  TrendingUp,
  Plus,
  Trash2,
  Sparkles,
  Info,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { api } from '../services/api'
import PageHeader from '../components/PageHeader'
import { LoadingSkeleton } from '../components/LoadingSkeleton'

const GLASS_TOOLTIP = {
  background: 'rgba(10, 15, 32, 0.92)',
  backdropFilter: 'blur(14px)',
  border: '1px solid rgba(0, 229, 255, 0.35)',
  borderRadius: 12,
  color: '#f8fafc',
}

const EMPTY_SUBJECT = {
  subject_name: '',
  subject_code: 'CS50X',
  credits: 4,
  internal_marks: 75,
  previous_marks: 75,
  attendance_percentage: 85,
  study_hours: 5,
}

export default function PredictionPage({ student, onStudentUpdated }) {
  const [studentName, setStudentName] = useState(student?.name || 'Aarav Sharma')
  const [course, setCourse] = useState(student?.course || 'B.Tech Computer Science & Engineering')
  const [semester, setSemester] = useState(student?.semester || 5)
  const [subjects, setSubjects] = useState([])
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [running, setRunning] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const initName = student?.name || 'Aarav Sharma'
    const initCourse = student?.course || 'B.Tech Computer Science & Engineering'
    const initSem = student?.semester || 5
    api
      .getSavedSubjects()
      .then((rows) => {
        if (!active) return null
        if (rows.length > 0) {
          setSubjects(rows)
          return api.analyzePrediction({
            student_name: initName,
            course: initCourse,
            semester: initSem,
            subjects: rows.map((r) => ({
              subject_name: r.subject_name,
              subject_code: r.subject_code,
              credits: r.credits,
              internal_marks: r.internal_marks,
              previous_marks: r.previous_marks,
              attendance_percentage: r.attendance_percentage,
              study_hours: r.study_hours,
            })),
            save_to_profile: false,
          })
        }
        setSubjects([{ ...EMPTY_SUBJECT, subject_name: 'Java Programming', subject_code: 'CS501' }])
        return null
      })
      .then((pred) => {
        if (active && pred) setResult(pred)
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const updateRow = (idx, field, value) => {
    setSubjects((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
    )
  }

  const addSubjectRow = () => {
    setSubjects((prev) => [...prev, { ...EMPTY_SUBJECT }])
  }

  const removeSubjectRow = (idx) => {
    if (subjects.length <= 1) return
    setSubjects((prev) => prev.filter((_, i) => i !== idx))
  }

  const handlePredict = async (e) => {
    e.preventDefault()
    setError('')
    const invalid = subjects.some((s) => !s.subject_name.trim())
    if (invalid) {
      setError('Please enter a name for every subject card.')
      return
    }
    setRunning(true)
    try {
      const payload = {
        student_name: studentName.trim(),
        course: course.trim(),
        semester: Number(semester),
        subjects: subjects.map((s) => ({
          subject_name: s.subject_name.trim(),
          subject_code: (s.subject_code || 'SUB').trim(),
          credits: Number(s.credits) || 4,
          internal_marks: Number(s.internal_marks),
          previous_marks: Number(s.previous_marks),
          attendance_percentage: Number(s.attendance_percentage),
          study_hours: Number(s.study_hours),
        })),
        save_to_profile: true,
      }
      const res = await api.analyzePrediction(payload)
      setResult(res)
      if (onStudentUpdated) onStudentUpdated()
    } catch (err) {
      setError(err.message)
    } finally {
      setRunning(false)
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        <PageHeader title="Performance Prediction Engine" subtitle="Loading your academic prediction model..." />
        <LoadingSkeleton cards={3} charts />
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <PageHeader
        badge={<span className="badge badge-info">Transparent ML-Style Demo Estimator</span>}
        title="Performance Prediction Engine"
        subtitle="Adjust marks, attendance, and weekly study hours to forecast semester scores and save them to SQLite."
      />

      <form onSubmit={handlePredict} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div className="grid-3">
          <div className="field-group">
            <label className="field-label">Student Name</label>
            <input
              className="input"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              required
            />
          </div>
          <div className="field-group">
            <label className="field-label">Course / Degree</label>
            <input
              className="input"
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              required
            />
          </div>
          <div className="field-group">
            <label className="field-label">Semester</label>
            <input
              type="number"
              min="1"
              max="12"
              className="input"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              required
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
          <h3 style={{ fontSize: '1.02rem', fontWeight: 700 }}>Subject Input Cards ({subjects.length})</h3>
          <button type="button" className="btn btn-secondary btn-sm" onClick={addSubjectRow}>
            <Plus size={15} />
            Add Subject
          </button>
        </div>

        <div className="grid-2">
          {subjects.map((sub, idx) => (
            <div
              key={idx}
              style={{
                padding: 16,
                borderRadius: 14,
                background: 'var(--bg-surface-2)',
                border: '1px solid var(--border)',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <input
                  className="input"
                  placeholder="Subject name (e.g. Operating Systems)"
                  value={sub.subject_name}
                  onChange={(e) => updateRow(idx, 'subject_name', e.target.value)}
                  required
                  style={{ flex: 1 }}
                />
                <input
                  className="input"
                  value={sub.subject_code}
                  onChange={(e) => updateRow(idx, 'subject_code', e.target.value)}
                  style={{ width: 92 }}
                  title="Subject code"
                />
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => removeSubjectRow(idx)}
                  disabled={subjects.length <= 1}
                  title="Remove subject"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <div className="grid-2" style={{ gap: 10 }}>
                <div className="field-group">
                  <label className="field-label">Internal Marks (0-100)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.5"
                    className="input"
                    value={sub.internal_marks}
                    onChange={(e) => updateRow(idx, 'internal_marks', e.target.value)}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label">Previous Marks (0-100)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.5"
                    className="input"
                    value={sub.previous_marks}
                    onChange={(e) => updateRow(idx, 'previous_marks', e.target.value)}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label">Attendance %</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.5"
                    className="input"
                    value={sub.attendance_percentage}
                    onChange={(e) => updateRow(idx, 'attendance_percentage', e.target.value)}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label">Study Hrs / Week</label>
                  <input
                    type="number"
                    min="0"
                    max="40"
                    step="0.5"
                    className="input"
                    value={sub.study_hours}
                    onChange={(e) => updateRow(idx, 'study_hours', e.target.value)}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {error && <div style={{ color: 'var(--danger)', fontSize: '0.86rem' }}>{error}</div>}

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-glow" disabled={running}>
            <TrendingUp size={16} />
            {running ? 'Running Prediction...' : 'Predict Semester Performance & Save'}
          </button>
        </div>
      </form>

      {result && (
        <>
          <div
            className="card"
            style={{
              background: 'rgba(0, 229, 255, 0.06)',
              borderColor: 'rgba(0, 229, 255, 0.28)',
              display: 'flex',
              gap: 12,
              alignItems: 'flex-start',
            }}
          >
            <Info size={18} color="#00e5ff" style={{ marginTop: 2, flexShrink: 0 }} />
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <strong style={{ color: 'var(--text-primary)' }}>Transparent Weighting:</strong>{' '}
              {result.confidence_note}
              <br />
              <span>{result.disclaimer}</span>
            </div>
          </div>

          <div className="grid-3">
            <div className="card card-hover card-active-glow">
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Estimated Overall Score
              </div>
              <div
                className="gradient-text"
                style={{
                  fontSize: '2.35rem',
                  fontWeight: 800,
                  fontFamily: 'var(--font-heading)',
                  marginTop: 6,
                }}
              >
                {result.estimated_overall_score}%
              </div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                Projected SGPA: <strong style={{ color: 'var(--neon-cyan)' }}>{result.estimated_sgpa} / 10.0</strong>
              </div>
            </div>

            <div className="card card-hover">
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Readiness & Strong Subjects</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, marginTop: 8 }}>
                {result.risk_level}
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
                {result.strong_subjects.map((s) => (
                  <span key={s} className="badge badge-success">
                    <CheckCircle2 size={12} /> {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="card card-hover">
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Subjects Needing Improvement
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
                {result.subjects_needing_improvement.length === 0 ? (
                  <span className="badge badge-success">None! All subjects on track</span>
                ) : (
                  result.subjects_needing_improvement.map((s) => (
                    <span key={s} className="badge badge-warning">
                      <AlertCircle size={12} /> {s}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="grid-asymmetric">
            <div className="card">
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 14 }}>
                Subject-wise Score Projection
              </h3>
              <div style={{ width: '100%', height: 290 }}>
                <ResponsiveContainer>
                  <BarChart data={result.subject_analysis}>
                    <defs>
                      <linearGradient id="predPrevGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#94a3b8" />
                        <stop offset="100%" stopColor="#475569" />
                      </linearGradient>
                      <linearGradient id="predIntGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#00e5ff" />
                        <stop offset="100%" stopColor="#367bff" />
                      </linearGradient>
                      <linearGradient id="predOutGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ec4899" />
                        <stop offset="100%" stopColor="#8b5cf6" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                    <XAxis dataKey="subject_code" stroke="var(--text-muted)" fontSize={12} />
                    <YAxis domain={[0, 100]} stroke="var(--text-muted)" fontSize={12} />
                    <Tooltip contentStyle={GLASS_TOOLTIP} />
                    <Legend />
                    <Bar dataKey="internal_marks" name="Internal" fill="url(#predIntGrad)" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="previous_marks" name="Previous" fill="url(#predPrevGrad)" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="predicted_score" name="Predicted" fill="url(#predOutGrad)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <Sparkles size={18} color="#00e5ff" className="icon-float" />
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>AI Improvement Recommendations</h3>
              </div>
              <ul style={{ paddingLeft: 18, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {result.personalized_suggestions.map((tip, i) => (
                  <li key={i} style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 14 }}>
              Detailed Subject Breakdown
            </h3>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Predicted Score</th>
                    <th>Grade Band</th>
                    <th>Status</th>
                    <th>Action Tip</th>
                  </tr>
                </thead>
                <tbody>
                  {result.subject_analysis.map((item) => (
                    <tr key={item.subject_name}>
                      <td>
                        <strong>{item.subject_name}</strong>{' '}
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                          ({item.subject_code})
                        </span>
                      </td>
                      <td>
                        <strong style={{ color: 'var(--neon-cyan)' }}>{item.predicted_score}%</strong>
                      </td>
                      <td>{item.grade_band}</td>
                      <td>
                        <span
                          className={`badge ${
                            item.status === 'Strong'
                              ? 'badge-success'
                              : item.status === 'On Track'
                              ? 'badge-info'
                              : 'badge-warning'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                        {item.action_tip}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
