import axios from 'axios'

const BASE = (import.meta.env.VITE_API_BASE ? `${import.meta.env.VITE_API_BASE.replace(/\/+$/, '')}/api` : '/api')

const api = axios.create({
  baseURL: BASE,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// ─── 对话 ─────────────────────────────────
export const sendMessage = (data) =>
  api.post('/chat/send', data).then((r) => r.data)

export const getWakeup = (userId) =>
  api.get(`/chat/wakeup/${userId}`).then((r) => r.data)

// ─── 记忆 ─────────────────────────────────
export const getMemories = (userId) =>
  api.get(`/memory/${userId}/list`).then((r) => r.data)

export const addMemory = (userId, data) =>
  api.post(`/memory/${userId}/add`, data).then((r) => r.data)

export const confirmMemory = (memoryId) =>
  api.post(`/memory/${memoryId}/confirm`).then((r) => r.data)

export const deleteMemory = (memoryId) =>
  api.delete(`/memory/${memoryId}`).then((r) => r.data)

// ─── 家情卡 ───────────────────────────────
export const createFamilyCardDraft = (data) =>
  api.post('/family-card/draft', data).then((r) => r.data)

export const approveFamilyCard = (cardId, approvedIds) =>
  api.post(`/family-card/${cardId}/approve`, { approved_ids: approvedIds }).then((r) => r.data)

export const sendFamilyCard = (cardId) =>
  api.post(`/family-card/${cardId}/send`).then((r) => r.data)

export const familyRespond = (cardId, responseText) =>
  api.post(`/family-card/${cardId}/family-respond`, { response_text: responseText }).then((r) => r.data)

// ─── 故事 ─────────────────────────────────
export const generateStory = (data) =>
  api.post('/story/generate', data).then((r) => r.data)

export const confirmStory = (storyId) =>
  api.post(`/story/${storyId}/confirm`).then((r) => r.data)

export const getStories = (userId) =>
  api.get(`/story/${userId}/list`).then((r) => r.data)

export default api
