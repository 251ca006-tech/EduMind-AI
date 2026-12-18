import { useEffect, useRef, useState } from 'react'
import {
  Plus,
  Send,
  Copy,
  Check,
  RotateCcw,
  Trash2,
  Bot,
  User,
  MessageSquarePlus,
  Cpu,
  Eraser,
} from 'lucide-react'
import { api } from '../services/api'
import MarkdownText from '../components/MarkdownText'
import AiOrb from '../components/AiOrb'

const SUGGESTED_QUESTIONS = [
  'Analyze my academic performance',
  'Predict my semester performance',
  'Which subject is my weakest?',
  'How can I improve my marks?',
  'Create a weekly study timetable',
  'Analyze my attendance',
  'Explain Java programming',
  'Explain DBMS in simple language',
  'Help me prepare for exams',
  'Generate practice questions',
]

export default function ChatbotPage({ student }) {
  const [conversations, setConversations] = useState([])
  const [activeConvId, setActiveConvId] = useState(null)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [loadingConv, setLoadingConv] = useState(true)
  const [copiedId, setCopiedId] = useState(null)
  const [engineStatus, setEngineStatus] = useState(null)
  const [error, setError] = useState('')
  const [showHistoryMobile, setShowHistoryMobile] = useState(false)
  const scrollRef = useRef(null)
  const tempIdRef = useRef(0)

  const openConversation = async (id) => {
    try {
      setActiveConvId(id)
      const detail = await api.getConversation(id)
      setMessages(detail.messages || [])
      setShowHistoryMobile(false)
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    let active = true
    Promise.all([api.listConversations(), api.getChatStatus()])
      .then(async ([list, status]) => {
        if (!active) return
        setConversations(list)
        setEngineStatus(status)
        if (list.length > 0) {
          setActiveConvId(list[0].id)
          const detail = await api.getConversation(list[0].id)
          if (active) setMessages(detail.messages || [])
        }
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoadingConv(false)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, sending])

  const handleNewChat = async () => {
    setError('')
    try {
      const conv = await api.createConversation('New Academic Chat')
      setConversations((prev) => [conv, ...prev])
      setActiveConvId(conv.id)
      setMessages([])
      setShowHistoryMobile(false)
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDeleteConversation = async (e, id) => {
    e.stopPropagation()
    try {
      await api.deleteConversation(id)
      const remaining = conversations.filter((c) => c.id !== id)
      setConversations(remaining)
      if (activeConvId === id) {
        if (remaining.length > 0) {
          await openConversation(remaining[0].id)
        } else {
          setActiveConvId(null)
          setMessages([])
        }
      }
    } catch (err) {
      setError(err.message)
    }
  }

  const handleClearChat = async () => {
    if (!activeConvId) return
    try {
      await api.clearConversation(activeConvId)
      setMessages([])
      const list = await api.listConversations()
      setConversations(list)
    } catch (err) {
      setError(err.message)
    }
  }

  const handleSend = async (overrideText = null) => {
    const text = (overrideText ?? input).trim()
    if (!text || sending) return
    setError('')
    setSending(true)
    if (!overrideText) setInput('')

    try {
      let convId = activeConvId
      if (!convId) {
        const created = await api.createConversation(text.slice(0, 48))
        convId = created.id
        setActiveConvId(convId)
      }

      tempIdRef.current += 1
      const optimisticUser = {
        id: `temp-${tempIdRef.current}`,
        role: 'user',
        content: text,
      }
      setMessages((prev) => [...prev, optimisticUser])

      const res = await api.sendChatMessage(convId, text)
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== optimisticUser.id),
        res.user_message,
        res.assistant_message,
      ])

      const updatedList = await api.listConversations()
      setConversations(updatedList)
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  const handleRegenerate = async () => {
    if (!activeConvId || sending || messages.length === 0) return
    setSending(true)
    setError('')
    try {
      const res = await api.regenerateMessage(activeConvId)
      setMessages((prev) => {
        const lastUserIdx = [...prev].reverse().findIndex((m) => m.role === 'user')
        if (lastUserIdx === -1) return prev
        const cutIdx = prev.length - lastUserIdx
        return [...prev.slice(0, cutIdx), res.assistant_message]
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  const handleCopy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(id)
      setTimeout(() => setCopiedId(null), 1800)
    } catch {
      // clipboard fallback ignored
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const lastAssistantId = [...messages].reverse().find((m) => m.role === 'assistant')?.id

  return (
    <div className="chat-layout">
      {/* Left History Sidebar */}
      <aside className={`chat-history-pane ${showHistoryMobile ? 'is-open-mobile' : ''}`}>
        <button type="button" className="btn btn-glow" onClick={handleNewChat} style={{ width: '100%' }}>
          <Plus size={16} />
          New Chat
        </button>

        <div
          style={{
            marginTop: 12,
            padding: '8px 11px',
            borderRadius: 11,
            background: 'var(--bg-surface-2)',
            border: '1px solid rgba(0, 229, 255, 0.24)',
            fontSize: '0.74rem',
            color: 'var(--text-secondary)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            flexShrink: 0,
          }}
        >
          <Cpu size={14} color="#00e5ff" />
          <span>
            {engineStatus?.external_llm_configured
              ? `Connected: ${engineStatus.model_label}`
              : 'Local Demo Academic Engine'}
          </span>
        </div>

        <div className="chat-history-list">
          {loadingConv ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 6 }}>
              <div className="skeleton" style={{ height: 46 }} />
              <div className="skeleton" style={{ height: 46 }} />
              <div className="skeleton" style={{ height: 46 }} />
            </div>
          ) : conversations.length === 0 ? (
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', padding: 10 }}>
              No chats yet. Start a new conversation!
            </div>
          ) : (
            conversations.map((conv) => (
              <div
                key={conv.id}
                className={`chat-thread-item ${activeConvId === conv.id ? 'active' : ''}`}
                onClick={() => openConversation(conv.id)}
              >
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div
                    style={{
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {conv.title}
                  </div>
                  {conv.last_message_preview && (
                    <div
                      style={{
                        fontSize: '0.74rem',
                        color: 'var(--text-muted)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {conv.last_message_preview}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ padding: 5 }}
                  onClick={(e) => handleDeleteConversation(e, conv.id)}
                  title="Delete chat"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))
          )}
        </div>
      </aside>

      {/* Main Conversational Workspace */}
      <section className="chat-main-pane">
        <div className="chat-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <AiOrb size="sm" />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>
                EduMind AI Academic Companion
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                Personalized for {student?.name || 'Student'} • Grounded in SQLite marks, attendance & deadlines
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm chat-history-toggle"
              onClick={() => setShowHistoryMobile((v) => !v)}
            >
              {showHistoryMobile ? 'Hide History' : 'Chats'}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleRegenerate}
              disabled={sending || messages.length === 0}
              title="Regenerate last AI response"
            >
              <RotateCcw size={14} />
              Regenerate
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleClearChat}
              disabled={sending || messages.length === 0}
              title="Clear messages in this conversation"
            >
              <Eraser size={14} />
              Clear
            </button>
          </div>
        </div>

        <div className="chat-messages-scroll" ref={scrollRef}>
          {messages.length === 0 && !sending ? (
            <div
              style={{
                margin: 'auto',
                maxWidth: 700,
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 18,
                padding: '16px 8px',
              }}
            >
              <AiOrb size="lg" />

              <h2 className="gradient-text" style={{ fontSize: '1.6rem', fontWeight: 800 }}>
                How can I elevate your grades today, {student?.name?.split(' ')[0] || 'Scholar'}?
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem', maxWidth: 560 }}>
                Ask about your semester prediction, weakest subjects, attendance margin, study
                timetables, or complex CS concepts.
                {!engineStatus?.external_llm_configured && (
                  <span>
                    {' '}
                    Running in <strong>Local Demo Mode</strong> (no external API key configured).
                  </span>
                )}
              </p>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 8,
                  justifyContent: 'center',
                  marginTop: 4,
                }}
              >
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ borderRadius: 999 }}
                    onClick={() => handleSend(q)}
                  >
                    <MessageSquarePlus size={13} color="#00e5ff" />
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === 'user'
              return (
                <div key={msg.id} className={`chat-bubble-row ${isUser ? 'user' : 'assistant'}`}>
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 11,
                      flexShrink: 0,
                      display: 'grid',
                      placeItems: 'center',
                      background: isUser
                        ? 'linear-gradient(135deg, #1e293b, #334155)'
                        : 'var(--cyan-gradient)',
                      color: isUser ? '#fff' : '#041226',
                      border: '1px solid rgba(255,255,255,0.18)',
                      boxShadow: isUser ? 'none' : '0 0 16px rgba(0, 229, 255, 0.35)',
                    }}
                  >
                    {isUser ? <User size={16} /> : <Bot size={17} />}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5, minWidth: 0 }}>
                    <div className={`chat-bubble ${isUser ? 'user' : 'assistant'}`}>
                      {isUser ? (
                        <div style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</div>
                      ) : (
                        <MarkdownText text={msg.content} />
                      )}
                    </div>

                    {!isUser && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          fontSize: '0.73rem',
                          color: 'var(--text-muted)',
                        }}
                      >
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          style={{ padding: '3px 8px', fontSize: '0.73rem' }}
                          onClick={() => handleCopy(msg.id, msg.content)}
                        >
                          {copiedId === msg.id ? <Check size={12} color="#21d6a5" /> : <Copy size={12} />}
                          {copiedId === msg.id ? 'Copied' : 'Copy'}
                        </button>
                        {msg.id === lastAssistantId && (
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            style={{ padding: '3px 8px', fontSize: '0.73rem' }}
                            onClick={handleRegenerate}
                            disabled={sending}
                          >
                            <RotateCcw size={12} />
                            Regenerate
                          </button>
                        )}
                        <span style={{ color: 'var(--neon-cyan)', opacity: 0.8 }}>
                          {msg.provider_mode === 'external_llm'
                            ? 'External LLM'
                            : 'Local Academic Engine'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )
            })
          )}

          {sending && (
            <div className="chat-bubble-row assistant">
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 11,
                  flexShrink: 0,
                  display: 'grid',
                  placeItems: 'center',
                  background: 'var(--cyan-gradient)',
                  color: '#041226',
                  boxShadow: '0 0 16px rgba(0, 229, 255, 0.35)',
                }}
              >
                <Bot size={17} />
              </div>
              <div className="chat-bubble assistant">
                <div className="typing-dots" aria-label="AI is typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="chat-composer">
          {error && (
            <div style={{ color: 'var(--danger)', fontSize: '0.82rem', marginBottom: 8 }}>
              {error}
            </div>
          )}

          {messages.length > 0 && (
            <div className="chat-quick-prompts">
              {SUGGESTED_QUESTIONS.slice(0, 5).map((q) => (
                <button
                  key={q}
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ borderRadius: 999, fontSize: '0.75rem', flexShrink: 0 }}
                  onClick={() => handleSend(q)}
                  disabled={sending}
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <div className="chat-input-box">
            <textarea
              className="chat-textarea"
              rows={1}
              placeholder="Ask EduMind AI anything... (Press Enter to send, Shift+Enter for new line)"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={sending}
            />
            <button
              type="button"
              className="btn btn-glow btn-sm"
              onClick={() => handleSend()}
              disabled={sending || !input.trim()}
            >
              <Send size={15} />
              Send
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
