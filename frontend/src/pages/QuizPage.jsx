import { useEffect, useState } from 'react'
import { HelpCircle, Play, CheckCircle2, XCircle, RotateCcw, Award, Clock } from 'lucide-react'
import { api } from '../services/api'
import PageHeader from '../components/PageHeader'

export default function QuizPage() {
  const [catalog, setCatalog] = useState([])
  const [results, setResults] = useState([])
  const [activeQuiz, setActiveQuiz] = useState(null)
  const [answers, setAnswers] = useState({})
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [submission, setSubmission] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api.getQuizCatalog(), api.getQuizResults()])
      .then(([cat, res]) => {
        setCatalog(cat)
        setResults(res)
      })
      .catch((err) => setError(err.message))
  }, [])

  useEffect(() => {
    if (!activeQuiz || submission) return undefined
    const timer = setInterval(() => {
      setElapsedSeconds((s) => s + 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [activeQuiz, submission])

  const startQuiz = (quiz) => {
    setActiveQuiz(quiz)
    setAnswers({})
    setSubmission(null)
    setElapsedSeconds(0)
    setError('')
  }

  const selectOption = (qId, optionIdx) => {
    if (submission) return
    setAnswers((prev) => ({ ...prev, [qId]: optionIdx }))
  }

  const handleSubmit = async () => {
    if (!activeQuiz) return
    setSubmitting(true)
    setError('')
    const elapsed = Math.max(5, elapsedSeconds)
    try {
      const res = await api.submitQuiz({
        subject: activeQuiz.subject,
        topic: activeQuiz.topic,
        answers,
        time_taken_seconds: elapsed,
      })
      setSubmission(res)
      setResults((prev) => [res.result, ...prev])
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <PageHeader
        badge={<span className="badge badge-violet">5 Core CS Subjects</span>}
        title="Interactive Quiz Center"
        subtitle="Practice timed MCQs with instant scoring, glass explanations, and SQLite score tracking."
        actions={
          activeQuiz && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setActiveQuiz(null)
                setSubmission(null)
              }}
            >
              Back to Quiz Catalog
            </button>
          )
        }
      />

      {error && (
        <div className="card" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}>
          {error}
        </div>
      )}

      {!activeQuiz ? (
        <>
          <div className="grid-3">
            {catalog.map((quiz) => (
              <div key={quiz.subject} className="card card-hover" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <HelpCircle size={21} color="#00e5ff" />
                  <span className="badge badge-violet">{quiz.question_count} MCQs</span>
                </div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{quiz.subject}</h3>
                <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--neon-cyan)' }}>
                  {quiz.topic}
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', flex: 1 }}>
                  {quiz.description}
                </p>
                <button type="button" className="btn btn-glow btn-sm" onClick={() => startQuiz(quiz)}>
                  <Play size={14} /> Start Quiz
                </button>
              </div>
            ))}
          </div>

          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <Award size={18} color="#a855f7" />
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Recent Quiz Attempts</h3>
            </div>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Topic</th>
                    <th>Score</th>
                    <th>Percentage</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r) => (
                    <tr key={r.id}>
                      <td><strong>{r.subject}</strong></td>
                      <td>{r.topic}</td>
                      <td>{r.score} / {r.total_questions}</td>
                      <td>
                        <span className={`badge ${r.percentage >= 80 ? 'badge-success' : r.percentage >= 60 ? 'badge-warning' : 'badge-danger'}`}>
                          {r.percentage}%
                        </span>
                      </td>
                      <td>{r.time_taken_seconds}s</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card card-active-glow" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h2 className="gradient-text" style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                {activeQuiz.subject}
              </h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{activeQuiz.topic}</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span className="badge badge-info">
                <Clock size={12} /> {elapsedSeconds}s • {Object.keys(answers).length}/{activeQuiz.questions.length} Answered
              </span>
              {submission && (
                <span className="badge badge-success">
                  Score: {submission.result.score}/{submission.result.total_questions} ({submission.result.percentage}%)
                </span>
              )}
            </div>
          </div>

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${Math.round(
                  (Object.keys(answers).length / Math.max(1, activeQuiz.questions.length)) * 100
                )}%`,
              }}
            />
          </div>

          {activeQuiz.questions.map((q, idx) => {
            const breakdownItem = submission?.breakdown?.find((b) => b.id === q.id)
            return (
              <div key={q.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>
                  Q{idx + 1}. {q.question}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {q.options.map((opt, optIdx) => {
                    const isSelected = answers[q.id] === optIdx
                    let borderColor = isSelected ? 'var(--neon-cyan)' : 'var(--border)'
                    let bg = isSelected ? 'rgba(0, 229, 255, 0.1)' : 'var(--bg-surface-2)'

                    if (breakdownItem) {
                      if (optIdx === breakdownItem.correct_index) {
                        borderColor = '#21d6a5'
                        bg = 'rgba(33, 214, 165, 0.15)'
                      } else if (isSelected && !breakdownItem.is_correct) {
                        borderColor = '#fb7185'
                        bg = 'rgba(251, 113, 133, 0.15)'
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => selectOption(q.id, optIdx)}
                        style={{
                          padding: '12px 15px',
                          borderRadius: 12,
                          border: `1.5px solid ${borderColor}`,
                          background: bg,
                          color: 'var(--text-primary)',
                          textAlign: 'left',
                          cursor: submission ? 'default' : 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 10,
                          fontSize: '0.9rem',
                          transition: 'all 0.18s ease',
                        }}
                      >
                        <span>
                          <strong style={{ color: 'var(--neon-cyan)' }}>
                            {String.fromCharCode(65 + optIdx)}.
                          </strong>{' '}
                          {opt}
                        </span>
                        {breakdownItem && optIdx === breakdownItem.correct_index && (
                          <CheckCircle2 size={17} color="#21d6a5" />
                        )}
                        {breakdownItem && isSelected && optIdx !== breakdownItem.correct_index && (
                          <XCircle size={17} color="#fb7185" />
                        )}
                      </button>
                    )
                  })}
                </div>

                {breakdownItem && (
                  <div
                    style={{
                      padding: 13,
                      borderRadius: 11,
                      background: 'rgba(0, 229, 255, 0.08)',
                      border: '1px solid rgba(0, 229, 255, 0.25)',
                      fontSize: '0.85rem',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <strong style={{ color: 'var(--neon-cyan)' }}>Explanation:</strong>{' '}
                    {breakdownItem.explanation}
                  </div>
                )}
              </div>
            )
          })}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
            {!submission ? (
              <button
                type="button"
                className="btn btn-glow"
                onClick={handleSubmit}
                disabled={submitting || Object.keys(answers).length === 0}
              >
                {submitting ? 'Grading...' : 'Submit & Grade Quiz'}
              </button>
            ) : (
              <button type="button" className="btn btn-glow" onClick={() => startQuiz(activeQuiz)}>
                <RotateCcw size={15} /> Retake Quiz
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
