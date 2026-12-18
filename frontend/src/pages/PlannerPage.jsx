import { useEffect, useState } from 'react'
import { Plus, Trash2, CheckCircle2, Circle, Target, Clock, Calendar } from 'lucide-react'
import { api } from '../services/api'
import PageHeader from '../components/PageHeader'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export default function PlannerPage() {
  const [schedules, setSchedules] = useState([])
  const [goals, setGoals] = useState([])
  const [dayFilter, setDayFilter] = useState('All')
  const [error, setError] = useState('')

  const [slotForm, setSlotForm] = useState({
    day_of_week: 'Monday',
    time_slot: '19:00 - 20:30',
    subject: '',
    topic: '',
    duration_hours: 1.5,
    focus_type: 'Concept Study',
  })

  const [goalForm, setGoalForm] = useState({
    title: '',
    subject: '',
    target_hours: 6,
  })

  useEffect(() => {
    Promise.all([api.listSchedules(), api.listGoals()])
      .then(([sched, gl]) => {
        setSchedules(sched)
        setGoals(gl)
      })
      .catch((err) => setError(err.message))
  }, [])

  const handleAddSlot = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const created = await api.createSchedule({
        ...slotForm,
        duration_hours: Number(slotForm.duration_hours),
      })
      setSchedules((prev) => [...prev, created])
      setSlotForm({ ...slotForm, subject: '', topic: '' })
    } catch (err) {
      setError(err.message)
    }
  }

  const toggleSlot = async (slot) => {
    try {
      const updated = await api.updateSchedule(slot.id, { completed: !slot.completed })
      setSchedules((prev) => prev.map((s) => (s.id === slot.id ? updated : s)))
    } catch (err) {
      setError(err.message)
    }
  }

  const deleteSlot = async (id) => {
    try {
      await api.deleteSchedule(id)
      setSchedules((prev) => prev.filter((s) => s.id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  const handleAddGoal = async (e) => {
    e.preventDefault()
    try {
      const created = await api.createGoal({
        title: goalForm.title,
        subject: goalForm.subject || 'General',
        target_hours: Number(goalForm.target_hours),
        logged_hours: 0,
        completed: false,
      })
      setGoals((prev) => [...prev, created])
      setGoalForm({ title: '', subject: '', target_hours: 6 })
    } catch (err) {
      setError(err.message)
    }
  }

  const logGoalHour = async (goal, delta = 0.5) => {
    const nextLogged = Math.min(goal.target_hours, Number((goal.logged_hours + delta).toFixed(1)))
    try {
      const updated = await api.updateGoal(goal.id, {
        logged_hours: nextLogged,
        completed: nextLogged >= goal.target_hours,
      })
      setGoals((prev) => prev.map((g) => (g.id === goal.id ? updated : g)))
    } catch (err) {
      setError(err.message)
    }
  }

  const deleteGoal = async (id) => {
    try {
      await api.deleteGoal(id)
      setGoals((prev) => prev.filter((g) => g.id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  const visibleSlots =
    dayFilter === 'All'
      ? schedules
      : schedules.filter((s) => s.day_of_week === dayFilter)

  const totalHours = schedules.reduce((acc, s) => acc + s.duration_hours, 0)
  const doneHours = schedules
    .filter((s) => s.completed)
    .reduce((acc, s) => acc + s.duration_hours, 0)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <PageHeader
        badge={
          <span className="badge badge-info">
            <Calendar size={12} /> {doneHours.toFixed(1)}h / {totalHours.toFixed(1)}h Completed
          </span>
        }
        title="Study Planner & Weekly Timetable"
        subtitle="Orchestrate your daily study schedule, track subject hours, and hit weekly milestones."
      />

      {error && (
        <div className="card" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}>
          {error}
        </div>
      )}

      {/* Weekly Calendar Strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(115px, 1fr))',
          gap: 10,
        }}
      >
        {DAYS.map((day) => {
          const daySlots = schedules.filter((s) => s.day_of_week === day)
          const dayHrs = daySlots.reduce((acc, s) => acc + s.duration_hours, 0)
          const active = dayFilter === day
          return (
            <button
              key={day}
              type="button"
              onClick={() => setDayFilter(active ? 'All' : day)}
              className={`card card-hover ${active ? 'card-active-glow' : ''}`}
              style={{
                padding: '12px 10px',
                textAlign: 'center',
                cursor: 'pointer',
              }}
            >
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: active ? 'var(--neon-cyan)' : 'var(--text-muted)' }}>
                {day.slice(0, 3)}
              </div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, marginTop: 4 }}>
                {dayHrs.toFixed(1)}h
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                {daySlots.length} block{daySlots.length === 1 ? '' : 's'}
              </div>
            </button>
          )
        })}
      </div>

      <div className="grid-asymmetric">
        {/* Left: Weekly Timetable */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <form onSubmit={handleAddSlot} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Clock size={17} color="#00e5ff" /> Add Study Block
            </h3>
            <div className="grid-3">
              <div className="field-group">
                <label className="field-label">Day</label>
                <select
                  className="select"
                  value={slotForm.day_of_week}
                  onChange={(e) => setSlotForm({ ...slotForm, day_of_week: e.target.value })}
                >
                  {DAYS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div className="field-group">
                <label className="field-label">Time Slot</label>
                <input
                  className="input"
                  value={slotForm.time_slot}
                  onChange={(e) => setSlotForm({ ...slotForm, time_slot: e.target.value })}
                  required
                />
              </div>
              <div className="field-group">
                <label className="field-label">Hours</label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="8"
                  className="input"
                  value={slotForm.duration_hours}
                  onChange={(e) => setSlotForm({ ...slotForm, duration_hours: e.target.value })}
                />
              </div>
            </div>
            <div className="grid-3">
              <div className="field-group">
                <label className="field-label">Subject</label>
                <input
                  className="input"
                  placeholder="e.g. Operating Systems"
                  value={slotForm.subject}
                  onChange={(e) => setSlotForm({ ...slotForm, subject: e.target.value })}
                  required
                />
              </div>
              <div className="field-group">
                <label className="field-label">Topic</label>
                <input
                  className="input"
                  placeholder="e.g. Virtual Memory"
                  value={slotForm.topic}
                  onChange={(e) => setSlotForm({ ...slotForm, topic: e.target.value })}
                  required
                />
              </div>
              <div className="field-group">
                <label className="field-label">Focus Type</label>
                <select
                  className="select"
                  value={slotForm.focus_type}
                  onChange={(e) => setSlotForm({ ...slotForm, focus_type: e.target.value })}
                >
                  <option>Concept Study</option>
                  <option>Deep Focus</option>
                  <option>Coding Practice</option>
                  <option>Problem Solving</option>
                  <option>Mock Test</option>
                  <option>Active Recall</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-glow btn-sm">
                <Plus size={15} /> Add to Timetable
              </button>
            </div>
          </form>

          <div className="card">
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
              {['All', ...DAYS].map((d) => (
                <button
                  key={d}
                  type="button"
                  className={`btn btn-sm ${dayFilter === d ? 'btn-glow' : 'btn-secondary'}`}
                  onClick={() => setDayFilter(d)}
                >
                  {d}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {visibleSlots.map((slot) => (
                <div
                  key={slot.id}
                  style={{
                    padding: '13px 15px',
                    borderRadius: 13,
                    background: 'var(--bg-surface-2)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    opacity: slot.completed ? 0.68 : 1,
                  }}
                >
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ padding: 4 }}
                    onClick={() => toggleSlot(slot)}
                    title="Mark complete"
                  >
                    {slot.completed ? (
                      <CheckCircle2 size={20} color="#21d6a5" />
                    ) : (
                      <Circle size={20} color="var(--text-muted)" />
                    )}
                  </button>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: '0.92rem',
                        textDecoration: slot.completed ? 'line-through' : 'none',
                      }}
                    >
                      {slot.subject} — {slot.topic}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {slot.day_of_week} • {slot.time_slot} • {slot.duration_hours}h
                    </div>
                  </div>
                  <span className="badge badge-violet">{slot.focus_type}</span>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => deleteSlot(slot.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              {visibleSlots.length === 0 && (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                  No study blocks scheduled for {dayFilter}.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Study Goals */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <form onSubmit={handleAddGoal} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Target size={17} color="#ec4899" /> New Study Goal
            </h3>
            <div className="field-group">
              <label className="field-label">Goal Title</label>
              <input
                className="input"
                placeholder="e.g. Solve 25 Dynamic Programming problems"
                value={goalForm.title}
                onChange={(e) => setGoalForm({ ...goalForm, title: e.target.value })}
                required
              />
            </div>
            <div className="grid-2">
              <div className="field-group">
                <label className="field-label">Subject</label>
                <input
                  className="input"
                  placeholder="DSA"
                  value={goalForm.subject}
                  onChange={(e) => setGoalForm({ ...goalForm, subject: e.target.value })}
                />
              </div>
              <div className="field-group">
                <label className="field-label">Target Hours</label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  className="input"
                  value={goalForm.target_hours}
                  onChange={(e) => setGoalForm({ ...goalForm, target_hours: e.target.value })}
                />
              </div>
            </div>
            <button type="submit" className="btn btn-glow btn-sm">
              <Plus size={15} /> Create Goal
            </button>
          </form>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Active Study Goals</h3>
            {goals.map((g) => {
              const pct = Math.min(100, Math.round((g.logged_hours / Math.max(1, g.target_hours)) * 100))
              return (
                <div
                  key={g.id}
                  style={{
                    padding: 13,
                    borderRadius: 13,
                    background: 'var(--bg-surface-2)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{g.title}</div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        {g.subject} • {g.logged_hours} / {g.target_hours} hrs ({pct}%)
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => deleteGoal(g.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className={`badge ${g.completed ? 'badge-success' : 'badge-info'}`}>
                      {g.completed ? 'Achieved' : 'In Progress'}
                    </span>
                    {!g.completed && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => logGoalHour(g, 0.5)}
                      >
                        +0.5h Logged
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
