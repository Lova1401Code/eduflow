// HTTP client for the NestJS backend.
// Replaces the localStorage-based mock with real API calls.

export const STORAGE_KEYS = {
  SESSION: 'eduflow_session',
  STUDENTS: 'eduflow_students',
  TEACHERS: 'eduflow_teachers',
  CLASSES: 'eduflow_classes',
  SUBJECTS: 'eduflow_subjects',
  GRADES: 'eduflow_grades',
  USERS: 'eduflow_users',
  NEWS: 'eduflow_news',
  ABSENCES: 'eduflow_absences',
  TIMETABLE: 'eduflow_timetable',
  HOMEWORKS: 'eduflow_homeworks',
  HOMEWORK_SUBMISSIONS: 'eduflow_homework_submissions',
  CONVERSATIONS: 'eduflow_conversations',
  MESSAGES: 'eduflow_messages',
  PARENTS: 'eduflow_parents',
  PAYMENTS: 'eduflow_payments',
  ASSIGNMENTS: 'eduflow_assignments',
  ACADEMIC_CONFIG: 'eduflow_academic_config',
  DISCIPLINES: 'eduflow_disciplines',
  ADMISSION_REQUESTS: 'eduflow_admission_requests',
  EXAM_RESULTS: 'eduflow_exam_results',
  NOTIFICATIONS: 'eduflow_notifications',
  OUTBOX: 'eduflow_outbox',
  RESET_TOKENS: 'eduflow_reset_tokens',
}

import { fetchWithTimeout } from './fetchWithTimeout.js';

let serverStatusCallbacks = null;

export function configureServerStatusCallbacks(callbacks) {
  serverStatusCallbacks = callbacks;
}

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4001/api'

// Map storage keys to API resource paths
const KEY_TO_ENDPOINT = {
  [STORAGE_KEYS.STUDENTS]: '/students',
  [STORAGE_KEYS.TEACHERS]: '/teachers',
  [STORAGE_KEYS.CLASSES]: '/classes',
  [STORAGE_KEYS.SUBJECTS]: '/subjects',
  [STORAGE_KEYS.GRADES]: '/grades',
  [STORAGE_KEYS.USERS]: '/users',
  [STORAGE_KEYS.NEWS]: '/news',
  [STORAGE_KEYS.ABSENCES]: '/absences',
  [STORAGE_KEYS.HOMEWORKS]: '/homeworks',
  [STORAGE_KEYS.PARENTS]: '/parents',
  [STORAGE_KEYS.PAYMENTS]: '/payments',
  [STORAGE_KEYS.ASSIGNMENTS]: '/assignments',
  [STORAGE_KEYS.DISCIPLINES]: '/disciplines',
  [STORAGE_KEYS.ADMISSION_REQUESTS]: '/admission-requests',
  [STORAGE_KEYS.EXAM_RESULTS]: '/exam-results',
  [STORAGE_KEYS.NOTIFICATIONS]: '/notifications',
  [STORAGE_KEYS.TIMETABLE]: '/timetable',
}

export function getToken() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SESSION)
    if (!raw) return null
    const session = JSON.parse(raw)
    return session.token || null
  } catch {
    return null
  }
}

export function getSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SESSION)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEYS.SESSION)
}

async function request(method, path, { params, body, silent = false } = {}) {
  const url = new URL(`${BASE_URL}${path}`)
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value))
      }
    }
  }

  const token = getToken()
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`

  if (serverStatusCallbacks && !silent) serverStatusCallbacks.onRequestStart();

  try {
    const response = await fetchWithTimeout(
      url.toString(),
      {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      },
      {
        onWarn: silent ? undefined : () => serverStatusCallbacks?.onWarn(),
        onRetry: silent ? undefined : (attempt, max) => serverStatusCallbacks?.onRetry(attempt, max),
      },
    );

    if (response.status === 401) {
      clearSession();
    }

    const text = await response.text();
    const data = text ? JSON.parse(text) : null;

    if (!response.ok) {
      const msg = data?.message || 'Erreur inconnue';
      throw new Error(msg);
    }

    return data;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      if (serverStatusCallbacks && !silent) serverStatusCallbacks.onError();
      throw new Error('Le serveur ne repond pas. Veuillez reessayer dans un instant.');
    }
    throw err;
  } finally {
    if (serverStatusCallbacks && !silent) serverStatusCallbacks.onRequestEnd();
  }
}

export const httpClient = {
  get: (path, params, options) => request('GET', path, { params, ...options }),
  post: (path, body, options) => request('POST', path, { body, ...options }),
  patch: (path, body, options) => request('PATCH', path, { body, ...options }),
  put: (path, body, options) => request('PUT', path, { body, ...options }),
  del: (path, options) => request('DELETE', path, { ...options }),
}

// No-op delay (real network latency replaces simulated delay)
export const simulateDelay = () => Promise.resolve()

export const generateId = () => crypto.randomUUID()

// Storage functions kept for backward compat but now no-op (backend persists)
export function getFromStorage() {
  return null
}

export function saveToStorage() {
  // no-op — backend persists
}

// Create a CRUD service backed by HTTP API
export function createCrudService(storageKey) {
  const endpoint = KEY_TO_ENDPOINT[storageKey]
  if (!endpoint) {
    throw new Error(`No endpoint mapping for storage key: ${storageKey}`)
  }

  return {
    async getAll() {
      const data = await httpClient.get(endpoint)
      if (data == null) return []
      if (Array.isArray(data)) return data
      return data.items || []
    },

    async getById(id) {
      return httpClient.get(`${endpoint}/${id}`)
    },

    async create(payload) {
      return httpClient.post(endpoint, payload)
    },

    async update(id, payload) {
      return httpClient.patch(`${endpoint}/${id}`, payload)
    },

    async remove(id) {
      return httpClient.del(`${endpoint}/${id}`)
    },
  }
}