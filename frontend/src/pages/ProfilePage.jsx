import { useState } from 'react'
import { Save, CheckCircle2, Sun, Moon, Sparkles } from 'lucide-react'
import { api } from '../services/api'
import PageHeader from '../components/PageHeader'

export default function ProfilePage({ student, onStudentUpdated, theme, onSetTheme }) {
  const [form, setForm] = useState(() => ({
    name: student?.name || '',
    email: student?.email || '',
    course: student?.course || '',
    semester: student?.semester || 5,
    roll_number: student?.roll_number || '',
    university: student?.university || '',
    target_cgpa: student?.target_cgpa || 9.0,
    daily_study_goal_hours: student?.daily_study_goal_hours || 4.5,
    preferred_theme: theme || student?.preferred_theme || 'dark',
    ai_tone: student?.ai_tone || 'encouraging',
    notifications_enabled: Boolean(student?.notifications_enabled ?? true),
  }))
  const [saving, setSaving] = useState(false)
  const [savedBanner, setSavedBanner] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSavedBanner(false)
    try {
      const updated = await api.updateProfile({
        ...form,
        semester: Number(form.semester),
        target_cgpa: Number(form.target_cgpa),
        daily_study_goal_hours: Number(form.daily_study_goal_hours),
      })
      onSetTheme(updated.preferred_theme)
      if (onStudentUpdated) onStudentUpdated(updated)
      setSavedBanner(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, maxWidth: 920 }}>
      <PageHeader
        badge={<span className="badge badge-info"><Sparkles size={12} /> SQLite Synced Profile</span>}
        title="Profile & Preferences"
        subtitle="Manage your student identity, academic goals, AI tutor tone, and Glassmorphism theme."
      />

      {savedBanner && (
        <div
          className="card"
          style={{
            borderColor: 'var(--success)',
            background: 'var(--success-bg)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <CheckCircle2 size={18} color="#21d6a5" />
          <span>Profile and preferences saved to SQLite database.</span>
        </div>
      )}

      {error && (
        <div className="card" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Academic Identity</h3>
        <div className="grid-2">
          <div className="field-group">
            <label className="field-label">Full Name</label>
            <input
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div className="field-group">
            <label className="field-label">University Email</label>
            <input
              type="email"
              className="input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div className="field-group">
            <label className="field-label">Course / Program</label>
            <input
              className="input"
              value={form.course}
              onChange={(e) => setForm({ ...form, course: e.target.value })}
              required
            />
          </div>
          <div className="field-group">
            <label className="field-label">University / Institution</label>
            <input
              className="input"
              value={form.university}
              onChange={(e) => setForm({ ...form, university: e.target.value })}
              required
            />
          </div>
          <div className="field-group">
            <label className="field-label">Roll Number</label>
            <input
              className="input"
              value={form.roll_number}
              onChange={(e) => setForm({ ...form, roll_number: e.target.value })}
              required
            />
          </div>
          <div className="field-group">
            <label className="field-label">Current Semester</label>
            <input
              type="number"
              min="1"
              max="12"
              className="input"
              value={form.semester}
              onChange={(e) => setForm({ ...form, semester: e.target.value })}
            />
          </div>
          <div className="field-group">
            <label className="field-label">Target CGPA</label>
            <input
              type="number"
              step="0.1"
              min="4"
              max="10"
              className="input"
              value={form.target_cgpa}
              onChange={(e) => setForm({ ...form, target_cgpa: e.target.value })}
            />
          </div>
          <div className="field-group">
            <label className="field-label">Daily Study Goal (Hours)</label>
            <input
              type="number"
              step="0.5"
              min="0.5"
              max="16"
              className="input"
              value={form.daily_study_goal_hours}
              onChange={(e) => setForm({ ...form, daily_study_goal_hours: e.target.value })}
            />
          </div>
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid var(--border)' }} />

        <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Glassmorphism & AI Preferences</h3>
        <div className="grid-2">
          <div className="field-group">
            <label className="field-label">Interface Theme</label>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                className={`btn btn-sm ${form.preferred_theme === 'dark' ? 'btn-glow' : 'btn-secondary'}`}
                onClick={() => {
                  setForm({ ...form, preferred_theme: 'dark' })
                  onSetTheme('dark')
                }}
              >
                <Moon size={14} /> Midnight Glass
              </button>
              <button
                type="button"
                className={`btn btn-sm ${form.preferred_theme === 'light' ? 'btn-glow' : 'btn-secondary'}`}
                onClick={() => {
                  setForm({ ...form, preferred_theme: 'light' })
                  onSetTheme('light')
                }}
              >
                <Sun size={14} /> Light Glass
              </button>
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">AI Tutor Tone</label>
            <select
              className="select"
              value={form.ai_tone}
              onChange={(e) => setForm({ ...form, ai_tone: e.target.value })}
            >
              <option value="encouraging">Encouraging & Supportive</option>
              <option value="concise">Concise & Direct</option>
              <option value="academic">Formal & Academic</option>
            </select>
          </div>
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.9rem', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={form.notifications_enabled}
            onChange={(e) => setForm({ ...form, notifications_enabled: e.target.checked })}
          />
          Enable attendance and assignment deadline alerts on dashboard
        </label>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-glow" disabled={saving}>
            <Save size={16} />
            {saving ? 'Saving...' : 'Save Profile & Settings'}
          </button>
        </div>
      </form>
    </div>
  )
}
