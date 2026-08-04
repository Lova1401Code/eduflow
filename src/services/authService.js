import usersSeed from '@/mock/users.json'
import { simulateDelay, getFromStorage, saveToStorage } from '@/services/api'
import { STORAGE_KEYS } from '@/utils/storage'
import { DASHBOARD_PATHS } from '@/utils/constants'

export const authService = {
  async login(email, password) {
    await simulateDelay(600)
    const users = getFromStorage(STORAGE_KEYS.USERS, usersSeed)
    const user = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    )
    if (!user) {
      throw new Error('Email ou mot de passe incorrect')
    }
    const session = {
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      firstName: user.firstName,
      lastName: user.lastName,
      avatar: user.avatar,
      phone: user.phone,
      teacherId: user.teacherId || null,
      studentId: user.studentId || null,
      studentIds: user.studentIds || [],
      mustChangePassword: Boolean(user.mustChangePassword),
      token: `mock-token-${user.id}`,
    }
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session))
    return { session, redirectTo: DASHBOARD_PATHS[user.role] || '/' }
  },

  logout() {
    localStorage.removeItem(STORAGE_KEYS.SESSION)
  },

  getSession() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SESSION)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  },

  async updateProfile(updates) {
    await simulateDelay(500)
    const session = this.getSession()
    if (!session) throw new Error('Non authentifié')

    const users = getFromStorage(STORAGE_KEYS.USERS, usersSeed)
    const index = users.findIndex((u) => u.id === session.userId)
    if (index === -1) throw new Error('Utilisateur introuvable')

    users[index] = {
      ...users[index],
      ...updates,
      name: `${updates.firstName || users[index].firstName} ${updates.lastName || users[index].lastName}`,
    }
    saveToStorage(STORAGE_KEYS.USERS, users)

    const nextSession = {
      ...session,
      firstName: users[index].firstName,
      lastName: users[index].lastName,
      name: users[index].name,
      avatar: users[index].avatar,
      phone: users[index].phone,
    }
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(nextSession))
    return nextSession
  },

  async changePassword(currentPassword, newPassword) {
    await simulateDelay(500)
    const session = this.getSession()
    if (!session) throw new Error('Non authentifié')

    const users = getFromStorage(STORAGE_KEYS.USERS, usersSeed)
    const index = users.findIndex((u) => u.id === session.userId)
    if (index === -1) throw new Error('Utilisateur introuvable')
    if (users[index].password !== currentPassword) {
      throw new Error('Mot de passe actuel incorrect')
    }
    users[index].password = newPassword
    users[index].mustChangePassword = false
    saveToStorage(STORAGE_KEYS.USERS, users)

    session.mustChangePassword = false
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session))
    return { success: true }
  },
}
