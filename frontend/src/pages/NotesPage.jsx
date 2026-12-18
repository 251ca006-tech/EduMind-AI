import { useEffect, useState } from 'react'
import { Plus, Search, Pin, Trash2, Edit3, Eye, Save } from 'lucide-react'
import { api } from '../services/api'
import PageHeader from '../components/PageHeader'
import MarkdownText from '../components/MarkdownText'

export default function NotesPage() {
  const [notes, setNotes] = useState([])
  const [selectedNote, setSelectedNote] = useState(null)
  const [search, setSearch] = useState('')
  const [subjectFilter, setSubjectFilter] = useState('All')
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({
    title: '',
    subject: 'Java Programming',
    tags: '',
    content: '',
    is_pinned: false,
  })
  const [error, setError] = useState('')

  const loadNotes = async (q = search, sub = subjectFilter) => {
    try {
      const list = await api.listNotes(q, sub)
      setNotes(list)
      if (list.length > 0 && !selectedNote) {
        setSelectedNote(list[0])
      }
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    let active = true
    api
      .listNotes('', 'All')
      .then((list) => {
        if (!active) return
        setNotes(list)
        if (list.length > 0) setSelectedNote(list[0])
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
    return () => {
      active = false
    }
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    loadNotes(search, subjectFilter)
  }

  const startNewNote = () => {
    setSelectedNote(null)
    setForm({
      title: '',
      subject: 'Database Management Systems',
      tags: '',
      content: '# New Study Note\n\nWrite key definitions, formulas, or exam tips here.',
      is_pinned: false,
    })
    setEditing(true)
  }

  const startEdit = (note) => {
    setSelectedNote(note)
    setForm({
      title: note.title,
      subject: note.subject,
      tags: note.tags,
      content: note.content,
      is_pinned: note.is_pinned,
    })
    setEditing(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setError('')
    try {
      let saved
      if (selectedNote?.id) {
        saved = await api.updateNote(selectedNote.id, form)
        setNotes((prev) => prev.map((n) => (n.id === saved.id ? saved : n)))
      } else {
        saved = await api.createNote(form)
        setNotes((prev) => [saved, ...prev])
      }
      setSelectedNote(saved)
      setEditing(false)
    } catch (err) {
      setError(err.message)
    }
  }

  const handleTogglePin = async (note) => {
    try {
      const updated = await api.updateNote(note.id, { is_pinned: !note.is_pinned })
      setNotes((prev) => prev.map((n) => (n.id === note.id ? updated : n)))
      if (selectedNote?.id === note.id) setSelectedNote(updated)
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDelete = async (id) => {
    try {
      await api.deleteNote(id)
      const remaining = notes.filter((n) => n.id !== id)
      setNotes(remaining)
      if (selectedNote?.id === id) {
        setSelectedNote(remaining[0] || null)
        setEditing(false)
      }
    } catch (err) {
      setError(err.message)
    }
  }

  const uniqueSubjects = ['All', ...new Set(notes.map((n) => n.subject))]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <PageHeader
        badge={<span className="badge badge-info">Markdown Knowledge Vault</span>}
        title="Notes & Resources"
        subtitle="Create, search, pin, and organize Markdown study notes across all subjects."
        actions={
          <button type="button" className="btn btn-glow" onClick={startNewNote}>
            <Plus size={16} /> New Note
          </button>
        }
      />

      {error && (
        <div className="card" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}>
          {error}
        </div>
      )}

      <form
        onSubmit={handleSearch}
        className="card"
        style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}
      >
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <Search
            size={15}
            style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
          />
          <input
            className="input"
            style={{ paddingLeft: 34 }}
            placeholder="Search notes by title, content, or tag..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="select"
          style={{ width: 220 }}
          value={subjectFilter}
          onChange={(e) => {
            setSubjectFilter(e.target.value)
            loadNotes(search, e.target.value)
          }}
        >
          {uniqueSubjects.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <button type="submit" className="btn btn-secondary">
          Filter
        </button>
      </form>

      <div className="grid-asymmetric">
        {/* Note Viewer / Editor */}
        <div className="card" style={{ minHeight: 420 }}>
          {editing ? (
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>
                  {selectedNote ? 'Edit Note' : 'Create Study Note'}
                </h3>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setEditing(false)}
                >
                  <Eye size={14} /> Cancel
                </button>
              </div>
              <div className="grid-2">
                <div className="field-group">
                  <label className="field-label">Title</label>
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
                <label className="field-label">Tags (comma-separated)</label>
                <input
                  className="input"
                  placeholder="dbms,exam,cheatsheet"
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                />
              </div>
              <div className="field-group">
                <label className="field-label">Content (Markdown supported)</label>
                <textarea
                  className="textarea"
                  rows={11}
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  required
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-glow">
                  <Save size={15} /> Save Note
                </button>
              </div>
            </form>
          ) : selectedNote ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <span className="badge badge-violet">{selectedNote.subject}</span>
                  <h2 className="gradient-text" style={{ fontSize: '1.35rem', fontWeight: 800, marginTop: 8 }}>
                    {selectedNote.title}
                  </h2>
                  {selectedNote.tags && (
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
                      Tags: {selectedNote.tags}
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleTogglePin(selectedNote)}
                  >
                    <Pin size={14} color={selectedNote.is_pinned ? '#00e5ff' : undefined} />
                    {selectedNote.is_pinned ? 'Pinned' : 'Pin'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => startEdit(selectedNote)}
                  >
                    <Edit3 size={14} /> Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(selectedNote.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div
                style={{
                  padding: 18,
                  borderRadius: 14,
                  background: 'var(--bg-surface-2)',
                  border: '1px solid var(--border)',
                }}
              >
                <MarkdownText text={selectedNote.content} />
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>
              Select a note from the list or click <strong>New Note</strong>.
            </div>
          )}
        </div>

        {/* Notes List */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 4 }}>
            Saved Notes ({notes.length})
          </h3>
          {notes.map((note) => {
            const active = selectedNote?.id === note.id
            return (
              <div
                key={note.id}
                onClick={() => {
                  setSelectedNote(note)
                  setEditing(false)
                }}
                style={{
                  padding: 13,
                  borderRadius: 13,
                  cursor: 'pointer',
                  background: active
                    ? 'linear-gradient(135deg, rgba(54,123,255,0.18), rgba(139,92,246,0.22))'
                    : 'var(--bg-surface-2)',
                  border: active
                    ? '1px solid rgba(0,229,255,0.45)'
                    : '1px solid var(--border)',
                  transition: 'all 0.18s ease',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <strong style={{ fontSize: '0.9rem' }}>{note.title}</strong>
                  {note.is_pinned && <Pin size={13} color="#00e5ff" />}
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  {note.subject}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
