import { STORAGE_KEYS } from '@/utils/storage'

export const SESSION_DURATION_MS = 30 * 60 * 1000 // 30 minutes ±

export const IDLE_TIMEOUT_MS = 3 * 60 * 1000 // déconnexion auto après inactivité

export function issueToken(userId) {
  return `${userId}-${crypto.randomUUID()}`
}

export function sessionExpiresIn(session) {
  if (!session?.expiresAt) return 0
  return session.expiresAt - Date.now()
}

export function isSessionExpired(session) {
  if (!session) return true
  if (!session.expiresAt) return true
  return Date.now() > session.expiresAt
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEYS.SESSION)
}