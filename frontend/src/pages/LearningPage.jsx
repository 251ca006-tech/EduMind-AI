import { useEffect, useState } from 'react'
import { BookOpenCheck, Sparkles, BookmarkPlus, Check } from 'lucide-react'
import { api } from '../services/api'
import PageHeader from '../components/PageHeader'
import MarkdownText from '../components/MarkdownText'

const LEVEL_MODES = [
  { id: 'beginner', label: 'Beginner' },
  { id: 'intermediate', label: 'Intermediate' },
  { id: 'exam-prep', label: 'Exam Prep' },
]

export default function LearningPage() {
  const [topics, setTopics] = useState([])
  const [subject, setSubject] = useState('Java Programming')
  const [concept, setConcept] = useState('OOP & Polymorphism')
  const [level, setLevel] = useState('beginner')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [savedNote, setSavedNote] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .getLearningTopics()
      .then((list) => {
        setTopics(list)
        if (list.length > 0) {
          setSubject(list[0].subject)
          setConcept(list[0].topics[0])
        }
      })
      .catch((err) => setError(err.message))
  }, [])

  const handleExplain = async (customSub = subject, customConcept = concept) => {
    if (!customConcept.trim()) return
    setLoading(true)
    setError('')
    setSavedNote(false)
    try {
      const res = await api.explainConcept({
        subject: customSub,
        concept: customConcept.trim(),
        level,
      })
      setResult(res)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveAsNote = async () => {
    if (!result) return
    try {
      await api.createNote({
        title: `${result.concept} (${result.level})`,
        subject: result.subject,
        tags: `learning-assistant,${result.level}`,
        content: result.explanation,
        is_pinned: false,
      })
      setSavedNote(true)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <PageHeader
        badge={<span className="badge badge-violet">Interactive Subject Explorer</span>}
        title="Subject-wise Learning Assistant"
        subtitle="Explore concepts in Beginner, Intermediate, or Exam-Prep modes with code examples and one-click note saving."
      />

      <div className="grid-asymmetric">
        {/* Controls & Explanation */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleExplain()
            }}
            className="card"
            style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
          >
            <div className="grid-2">
              <div className="field-group">
                <label className="field-label">Subject</label>
                <input
                  className="input"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                />
              </div>
              <div className="field-group">
                <label className="field-label">Concept / Topic</label>
                <input
                  className="input"
                  value={concept}
                  onChange={(e) => setConcept(e.target.value)}
                  placeholder="e.g. Normalization 3NF"
                  required
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {LEVEL_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`btn btn-sm ${level === m.id ? 'btn-cyan' : 'btn-secondary'}`}
                    onClick={() => setLevel(m.id)}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <button type="submit" className="btn btn-glow" disabled={loading}>
                <Sparkles size={16} />
                {loading ? 'Generating Explanation...' : 'Explain Concept'}
              </button>
            </div>

            {error && <div style={{ color: 'var(--danger)', fontSize: '0.85rem' }}>{error}</div>}
          </form>

          {loading ? (
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="skeleton" style={{ height: 22, width: '40%' }} />
              <div className="skeleton" style={{ height: 14, width: '90%' }} />
              <div className="skeleton" style={{ height: 14, width: '82%' }} />
              <div className="skeleton" style={{ height: 120, width: '100%' }} />
            </div>
          ) : result ? (
            <div className="card card-active-glow" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <BookOpenCheck size={19} color="#00e5ff" />
                  <span style={{ fontWeight: 700 }}>{result.subject}</span>
                  <span className="badge badge-violet">{result.level}</span>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleSaveAsNote}
                  disabled={savedNote}
                >
                  {savedNote ? <Check size={14} color="#21d6a5" /> : <BookmarkPlus size={14} />}
                  {savedNote ? 'Saved to Notes' : 'Save as Note'}
                </button>
              </div>

              <div
                style={{
                  padding: 18,
                  borderRadius: 14,
                  background: 'var(--bg-surface-2)',
                  border: '1px solid var(--border)',
                }}
              >
                <MarkdownText text={result.explanation} />
              </div>
            </div>
          ) : (
            <div className="card" style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
              Pick a topic from the explorer or enter any concept above and click <strong>Explain Concept</strong>.
            </div>
          )}
        </div>

        {/* Curated Topics Sidebar */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Curated Subject Explorer</h3>
          {topics.map((group) => (
            <div key={group.subject} style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--neon-cyan)' }}>
                {group.subject}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {group.topics.map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={`btn btn-sm ${
                      subject === group.subject && concept === t ? 'btn-glow' : 'btn-secondary'
                    }`}
                    style={{ fontSize: '0.76rem' }}
                    onClick={() => {
                      setSubject(group.subject)
                      setConcept(t)
                      handleExplain(group.subject, t)
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
