import { useEffect, useState } from 'react'
import { Plus, Trash2, Edit3, CheckCircle2, Circle, Search, CalendarClock } from 'lucide-react'
import { api } from '../services/api'
import PageHeader from '../components/PageHeader'

const INITIAL_FORM = {
  title: '',
  subject: '',
  description: '',
  due_date: '2026-12-25',
  priority: 'medium',
  status: 'pending',
  estimated_hours: 2.5,
}

export default function AssignmentsPage() {
  const [items, setItems] = useState([])
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(INITIAL_FORM)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .listAssignments()
      .then(setItems)
      .catch((err) => setError(err.message))
  }, [])

  const openNew = () => {
    setEditingId(null)
    setForm(INITIAL_FORM)
    setShowForm(true)
  }

  const openEdit = (item) => {
    setEditingId(item.id)
    setForm({
      title: item.title,
      subject: item.subject,
      description: item.description || '',
      due_date: item.due_date,
      priority: item.priority,
      status: item.status,
      estimated_hours: item.estimated_hours,
    })
    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const payload = { ...form, estimated_hours: Number(form.estimated_hours) }
      if (editingId) {
        const updated = await api.updateAssignment(editingId, payload)
        setItems((prev) => prev.map((i) => (i.id === editingId ? updated : i)))
      } else {
        const created = await api.createAssignment(payload)
        setItems((prev) => [...prev, created])
      }
      setShowForm(false)
      setEditingId(null)
      setForm(INITIAL_FORM)
    } catch (err) {
      setError(err.message)
    }
  }

  const toggleComplete = async (item) => {
    const nextStatus = item.status === 'completed' ? 'pending' : 'completed'
    try {
      const updated = await api.updateAssignment(item.id, { status: nextStatus })
      setItems((prev) => prev.map((i) => (i.id === item.id ? updated : i)))
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDelete = async (id) => {
    try {
      await api.deleteAssignment(id)
      setItems((prev) => prev.filter((i) => i.id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  const filtered = items.filter((item) => {
    const matchesStatus = filter === 'all' || item.status === filter
    const q = search.trim().toLowerCase()
    const matchesQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.subject.toLowerCase().includes(q)
    return matchesStatus && matchesQuery
  })

  const pendingCount = items.filter((i) => i.status !== 'completed').length
  const completedCount = items.filter((i) => i.status === 'completed').length

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <PageHeader
        badge={
          <span className="badge badge-info">
            <CalendarClock size={12} /> {pendingCount} Pending • {completedCount} Completed
          </span>
        }
        title="Assignments Manager"
        subtitle="Stay ahead of deadlines, prioritize coursework, and track remaining study effort."
        actions={
          <button type="button" className="btn btn-glow" onClick={openNew}>
            <Plus size={16} /> New Assignment
          </button>
        }
      />

      {error && (
        <div className="card" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}>
          {error}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="card card-active-glow" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>
            {editingId ? 'Edit Assignment' : 'Create New Assignment'}
          </h3>
          <div className="grid-2">
            <div className="field-group">
              <label className="field-label">Assignment Title</label>
              <input
                className="input"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>
            <div className="field-group">
              <label className="field-label">Subject</label>
              <input
                className="input"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="field-group">
            <label className="field-label">Description</label>
            <textarea
              className="textarea"
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="grid-3">
            <div className="field-group">
              <label className="field-label">Due Date</label>
              <input
                type="date"
                className="input"
                value={form.due_date}
                onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                required
              />
            </div>
            <div className="field-group">
              <label className="field-label">Priority</label>
              <select
                className="select"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="field-group">
              <label className="field-label">Status</label>
              <select
                className="select"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-glow">
              {editingId ? 'Save Changes' : 'Add Assignment'}
            </button>
          </div>
        </form>
      )}

      {/* Filters & Search */}
      <div className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {[
            { id: 'all', label: 'All' },
            { id: 'pending', label: 'Pending' },
            { id: 'in_progress', label: 'In Progress' },
            { id: 'completed', label: 'Completed' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`btn btn-sm ${filter === tab.id ? 'btn-glow' : 'btn-secondary'}`}
              onClick={() => setFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div style={{ position: 'relative', minWidth: 240 }}>
          <Search
            size={15}
            style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
          />
          <input
            className="input"
            style={{ paddingLeft: 34 }}
            placeholder="Search assignments..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtered.map((item) => {
          const isDone = item.status === 'completed'
          return (
            <div
              key={item.id}
              className="card card-hover"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                opacity: isDone ? 0.68 : 1,
                borderLeft: `3px solid ${
                  isDone
                    ? '#21d6a5'
                    : item.priority === 'high'
                    ? '#fb7185'
                    : item.priority === 'medium'
                    ? '#fbbf24'
                    : '#00e5ff'
                }`,
              }}
            >
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ padding: 4 }}
                onClick={() => toggleComplete(item)}
                title={isDone ? 'Reopen assignment' : 'Mark completed'}
              >
                {isDone ? (
                  <CheckCircle2 size={22} color="#21d6a5" />
                ) : (
                  <Circle size={22} color="var(--text-muted)" />
                )}
              </button>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontWeight: 700,
                    fontSize: '0.98rem',
                    textDecoration: isDone ? 'line-through' : 'none',
                  }}
                >
                  {item.title}
                </div>
                {item.description && (
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 3 }}>
                    {item.description}
                  </div>
                )}
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 5 }}>
                  {item.subject} • Due {item.due_date} • Est. {item.estimated_hours}h
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span
                  className={`badge ${
                    item.priority === 'high'
                      ? 'badge-danger'
                      : item.priority === 'medium'
                      ? 'badge-warning'
                      : 'badge-info'
                  }`}
                >
                  {item.priority}
                </span>
                <span className={`badge ${isDone ? 'badge-success' : 'badge-violet'}`}>
                  {item.status.replace('_', ' ')}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => openEdit(item)}
                >
                  <Edit3 size={14} />
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(item.id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          )
        })}
        {filtered.length === 0 && (
          <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
            No assignments match the current filter.
          </div>
        )}
      </div>
    </div>
  )
}
