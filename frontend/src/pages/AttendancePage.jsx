import { useEffect, useState } from 'react'
import { Plus, Check, X, Trash2, CalendarCheck, AlertTriangle } from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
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

export default function AttendancePage() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    subject_name: '',
    subject_code: 'CS506',
    total_classes: 20,
    attended_classes: 17,
    required_percentage: 75,
  })

  useEffect(() => {
    let active = true
    api
      .listAttendance()
      .then((data) => {
        if (active) setRecords(data)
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

  const handleMark = async (id, present) => {
    try {
      const updated = await api.markAttendance(id, present)
      setRecords((prev) => prev.map((r) => (r.id === id ? updated : r)))
    } catch (err) {
      setError(err.message)
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    setError('')
    if (Number(form.attended_classes) > Number(form.total_classes)) {
      setError('Attended classes cannot exceed total classes.')
      return
    }
    try {
      const created = await api.createAttendance({
        ...form,
        total_classes: Number(form.total_classes),
        attended_classes: Number(form.attended_classes),
        required_percentage: Number(form.required_percentage),
      })
      setRecords((prev) => [...prev, created])
      setForm({
        subject_name: '',
        subject_code: 'CS506',
        total_classes: 20,
        attended_classes: 17,
        required_percentage: 75,
      })
      setShowForm(false)
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDelete = async (id) => {
    try {
      await api.deleteAttendance(id)
      setRecords((prev) => prev.filter((r) => r.id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  const totalClasses = records.reduce((s, r) => s + r.total_classes, 0)
  const totalAttended = records.reduce((s, r) => s + r.attended_classes, 0)
  const overallPct = totalClasses > 0 ? ((totalAttended / totalClasses) * 100).toFixed(1) : '0.0'
  const overallSafe = Number(overallPct) >= 75

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <PageHeader
        badge={
          <span className={`badge ${overallSafe ? 'badge-success' : 'badge-danger'}`}>
            Overall: {overallPct}% ({totalAttended}/{totalClasses})
          </span>
        }
        title="Attendance Management"
        subtitle="Track classes attended, monitor your 75% eligibility threshold, and simulate consecutive attendance."
        actions={
          <button type="button" className="btn btn-glow" onClick={() => setShowForm((v) => !v)}>
            <Plus size={16} />
            {showForm ? 'Close Form' : 'Add Subject'}
          </button>
        }
      />

      {error && (
        <div className="card" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}>
          {error}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleCreate} className="card card-active-glow" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Add Attendance Subject</h3>
          <div className="grid-3">
            <div className="field-group">
              <label className="field-label">Subject Name</label>
              <input
                className="input"
                placeholder="e.g. Machine Learning"
                value={form.subject_name}
                onChange={(e) => setForm({ ...form, subject_name: e.target.value })}
                required
              />
            </div>
            <div className="field-group">
              <label className="field-label">Subject Code</label>
              <input
                className="input"
                value={form.subject_code}
                onChange={(e) => setForm({ ...form, subject_code: e.target.value })}
                required
              />
            </div>
            <div className="field-group">
              <label className="field-label">Required %</label>
              <input
                type="number"
                min="50"
                max="100"
                className="input"
                value={form.required_percentage}
                onChange={(e) => setForm({ ...form, required_percentage: e.target.value })}
              />
            </div>
            <div className="field-group">
              <label className="field-label">Total Classes Held</label>
              <input
                type="number"
                min="0"
                className="input"
                value={form.total_classes}
                onChange={(e) => setForm({ ...form, total_classes: e.target.value })}
              />
            </div>
            <div className="field-group">
              <label className="field-label">Classes Attended</label>
              <input
                type="number"
                min="0"
                className="input"
                value={form.attended_classes}
                onChange={(e) => setForm({ ...form, attended_classes: e.target.value })}
              />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-glow">
              Save Subject
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <LoadingSkeleton cards={2} charts />
      ) : (
        <>
          {records.length > 0 && (
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>
                  Subject-wise Attendance vs 75% Threshold
                </h3>
                <span className="badge badge-danger">Red Line = 75% Minimum</span>
              </div>
              <div style={{ width: '100%', height: 245 }}>
                <ResponsiveContainer>
                  <BarChart data={records}>
                    <defs>
                      <linearGradient id="attBarGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#00e5ff" />
                        <stop offset="100%" stopColor="#367bff" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                    <XAxis dataKey="subject_code" stroke="var(--text-muted)" fontSize={12} />
                    <YAxis domain={[0, 100]} stroke="var(--text-muted)" fontSize={12} />
                    <Tooltip contentStyle={GLASS_TOOLTIP} />
                    <ReferenceLine y={75} stroke="#fb7185" strokeDasharray="4 4" label="75% Min" />
                    <Bar dataKey="percentage" name="Attendance %" fill="url(#attBarGrad)" radius={[7, 7, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <div className="grid-2">
            {records.map((rec) => {
              const isSafe = rec.percentage >= rec.required_percentage
              return (
                <div key={rec.id} className="card card-hover" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '1.03rem' }}>{rec.subject_name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {rec.subject_code} • {rec.attended_classes} / {rec.total_classes} classes attended
                      </div>
                    </div>
                    <span className={`badge ${isSafe ? 'badge-success' : 'badge-danger'}`}>
                      {isSafe ? <CalendarCheck size={12} /> : <AlertTriangle size={12} />}
                      {rec.percentage}%
                    </span>
                  </div>

                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${Math.min(100, rec.percentage)}%`,
                        background: isSafe
                          ? 'linear-gradient(90deg, #21d6a5, #00e5ff)'
                          : 'linear-gradient(90deg, #fb7185, #ec4899)',
                        boxShadow: isSafe
                          ? '0 0 12px rgba(33, 214, 165, 0.5)'
                          : '0 0 12px rgba(251, 113, 133, 0.5)',
                      }}
                    />
                  </div>

                  <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    {rec.classes_needed_or_bunkable}
                  </div>

                  <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleMark(rec.id, true)}
                    >
                      <Check size={14} color="#21d6a5" /> + Attended
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleMark(rec.id, false)}
                    >
                      <X size={14} color="#fb7185" /> + Missed
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      style={{ marginLeft: 'auto' }}
                      onClick={() => handleDelete(rec.id)}
                      title="Delete subject"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
