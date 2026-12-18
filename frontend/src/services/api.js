const API_BASE = import.meta.env.VITE_API_URL || '/api'

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  }

  const res = await fetch(url, config)
  if (!res.ok) {
    let detail = `Request failed (${res.status})`
    try {
      const errJson = await res.json()
      detail = errJson.detail || detail
    } catch {
      // ignore non-json error bodies
    }
    throw new Error(detail)
  }
  return res.json()
}

export const api = {
  // Health & Profile
  getHealth: () => request('/health'),
  getProfile: () => request('/profile'),
  updateProfile: (data) =>
    request('/profile', { method: 'PUT', body: JSON.stringify(data) }),
  getDashboard: () => request('/dashboard'),
  getAcademicRecords: () => request('/academic-records'),

  // AI Chatbot
  getChatStatus: () => request('/chat/status'),
  listConversations: () => request('/chat/conversations'),
  createConversation: (title = 'New Academic Chat') =>
    request('/chat/conversations', {
      method: 'POST',
      body: JSON.stringify({ title }),
    }),
  getConversation: (id) => request(`/chat/conversations/${id}`),
  deleteConversation: (id) =>
    request(`/chat/conversations/${id}`, { method: 'DELETE' }),
  clearConversation: (id) =>
    request(`/chat/conversations/${id}/messages`, { method: 'DELETE' }),
  sendChatMessage: (conversationId, content) =>
    request(`/chat/conversations/${conversationId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),
  regenerateMessage: (conversationId) =>
    request(`/chat/conversations/${conversationId}/regenerate`, {
      method: 'POST',
    }),

  // Performance Prediction
  getSavedSubjects: () => request('/prediction/subjects'),
  analyzePrediction: (payload) =>
    request('/prediction/analyze', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Attendance
  listAttendance: () => request('/attendance'),
  createAttendance: (data) =>
    request('/attendance', { method: 'POST', body: JSON.stringify(data) }),
  updateAttendance: (id, data) =>
    request(`/attendance/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  markAttendance: (id, present) =>
    request(`/attendance/${id}/mark?present=${present}`, { method: 'POST' }),
  deleteAttendance: (id) =>
    request(`/attendance/${id}`, { method: 'DELETE' }),

  // Assignments
  listAssignments: () => request('/assignments'),
  createAssignment: (data) =>
    request('/assignments', { method: 'POST', body: JSON.stringify(data) }),
  updateAssignment: (id, data) =>
    request(`/assignments/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteAssignment: (id) =>
    request(`/assignments/${id}`, { method: 'DELETE' }),

  // Study Planner
  listSchedules: () => request('/planner/schedules'),
  createSchedule: (data) =>
    request('/planner/schedules', { method: 'POST', body: JSON.stringify(data) }),
  updateSchedule: (id, data) =>
    request(`/planner/schedules/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteSchedule: (id) =>
    request(`/planner/schedules/${id}`, { method: 'DELETE' }),
  listGoals: () => request('/planner/goals'),
  createGoal: (data) =>
    request('/planner/goals', { method: 'POST', body: JSON.stringify(data) }),
  updateGoal: (id, data) =>
    request(`/planner/goals/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteGoal: (id) =>
    request(`/planner/goals/${id}`, { method: 'DELETE' }),

  // Notes
  listNotes: (search = '', subject = 'All') => {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (subject && subject !== 'All') params.set('subject', subject)
    const qs = params.toString()
    return request(`/notes${qs ? `?${qs}` : ''}`)
  },
  createNote: (data) =>
    request('/notes', { method: 'POST', body: JSON.stringify(data) }),
  updateNote: (id, data) =>
    request(`/notes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteNote: (id) => request(`/notes/${id}`, { method: 'DELETE' }),

  // Quizzes
  getQuizCatalog: () => request('/quizzes/catalog'),
  getQuizResults: () => request('/quizzes/results'),
  submitQuiz: (data) =>
    request('/quizzes/submit', { method: 'POST', body: JSON.stringify(data) }),

  // Learning Assistant
  getLearningTopics: () => request('/learning/topics'),
  explainConcept: (data) =>
    request('/learning/explain', { method: 'POST', body: JSON.stringify(data) }),
}
