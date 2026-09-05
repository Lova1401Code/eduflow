import { httpClient, clearSession, getToken } from '@/services/api'
import { STORAGE_KEYS } from '@/utils/storage'
import { DASHBOARD_PATHS } from '@/utils/constants'
import { SESSION_DURATION_MS, isSessionExpired } from '@/utils/session'

export const authService = {
  async login(email, password) {
    const data = await httpClient.post('/auth/login', { email, password })

    const u = data.user || data.session
    const session = {
      userId: u.id,
      email: u.email,
      role: u.role,
      name: u.name || `${u.firstName} ${u.lastName}`,
      firstName: u.firstName,
      lastName: u.lastName,
      avatar: u.avatar || '',
      phone: u.phone || '',
      teacherId: u.teacherId || null,
      studentId: u.studentId || null,
      studentIds: u.studentIds || [],
      mustChangePassword: Boolean(u.mustChangePassword),
      token: data.token,
      createdAt: Date.now(),
      expiresAt: Date.now() + SESSION_DURATION_MS,
    }

    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session))
    return { session, redirectTo: data.redirectTo || DASHBOARD_PATHS[u.role] || '/' }
  },

  logout() {
    try {
      httpClient.post('/auth/logout')
    } catch {
      // ignore
    }
    clearSession()
  },

  getSession() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SESSION)
      if (!raw) return null
      const session = JSON.parse(raw)
      if (isSessionExpired(session)) {
        clearSession()
        return null
      }
      return session
    } catch {
      clearSession()
      return null
    }
  },

  async updateProfile(updates) {
    const data = await httpClient.put('/auth/profile', updates)
    const session = this.getSession()
    if (!session) throw new Error('Non authentifié')

    const nextSession = {
      ...session,
      firstName: data.firstName,
      lastName: data.lastName,
      name: data.name || `${data.firstName} ${data.lastName}`,
      avatar: data.avatar || session.avatar,
      phone: data.phone || session.phone,
      expiresAt: Date.now() + SESSION_DURATION_MS,
    }
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(nextSession))
    return nextSession
  },

  async changePassword(currentPassword, newPassword) {
    await httpClient.put('/auth/password', { currentPassword, newPassword })
    const session = this.getSession()
    if (session) {
      session.mustChangePassword = false
      session.expiresAt = Date.now() + SESSION_DURATION_MS
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session))
    }
    return { success: true }
  },

  async requestPasswordReset(email) {
    const data = await httpClient.post('/auth/forgot-password', { email })
    return { success: true, code: data.code }
  },

  async resetPassword(email, code, newPassword) {
    await httpClient.post('/auth/reset-password', { email, code, newPassword })
    return { success: true }
  },
}