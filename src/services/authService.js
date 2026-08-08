import usersSeed from '@/mock/users.json'
import { simulateDelay, getFromStorage, saveToStorage, generateId } from '@/services/api'
import { STORAGE_KEYS } from '@/utils/storage'
import { DASHBOARD_PATHS } from '@/utils/constants'
import { hashPassword, normalizeUserPasswords, verifyPassword } from '@/utils/password'
import { issueToken, SESSION_DURATION_MS, isSessionExpired, clearSession } from '@/utils/session'
import { deliveryService } from '@/services/deliveryService'

function getUsers() {
  const users = getFromStorage(STORAGE_KEYS.USERS, usersSeed)
  if (normalizeUserPasswords(users)) {
    saveToStorage(STORAGE_KEYS.USERS, users)
  }
  return users
}

export const authService = {
  async login(email, password) {
    await simulateDelay(600)
    const users = getUsers()
    const user = users.find(
      (u) => u.email.toLowerCase() === String(email).toLowerCase()
    )
    if (!user || !verifyPassword(password, user.password)) {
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
      token: issueToken(user.id),
      createdAt: Date.now(),
      expiresAt: Date.now() + SESSION_DURATION_MS,
    }
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session))
    return { session, redirectTo: DASHBOARD_PATHS[user.role] || '/' }
  },

  logout() {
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
    await simulateDelay(500)
    const session = this.getSession()
    if (!session) throw new Error('Non authentifié')

    const users = getUsers()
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
      expiresAt: Date.now() + SESSION_DURATION_MS,
    }
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(nextSession))
    return nextSession
  },

  async changePassword(currentPassword, newPassword) {
    await simulateDelay(500)
    const session = this.getSession()
    if (!session) throw new Error('Non authentifié')

    const users = getUsers()
    const index = users.findIndex((u) => u.id === session.userId)
    if (index === -1) throw new Error('Utilisateur introuvable')
    if (!verifyPassword(currentPassword, users[index].password)) {
      throw new Error('Mot de passe actuel incorrect')
    }
    users[index].password = hashPassword(newPassword)
    users[index].mustChangePassword = false
    saveToStorage(STORAGE_KEYS.USERS, users)

    session.mustChangePassword = false
    session.expiresAt = Date.now() + SESSION_DURATION_MS
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session))
    return { success: true }
  },

  /**
   * Oubli de mot de passe : génère un code de réinitialisation (simulé),
   * le conserve avec expiration et journalise l'envoi (email) dans le journal
   * des communications.
   */
  async requestPasswordReset(email) {
    await simulateDelay(600)
    const users = getUsers()
    const user = users.find(
      (u) => u.email.toLowerCase() === String(email).toLowerCase()
    )
    if (!user) {
      // Réponse volontairement générique : ne pas révéler l'existence d'un compte
      return { success: true }
    }

    const code = String(Math.floor(100000 + Math.random() * 900000))
    const tokens = getFromStorage(STORAGE_KEYS.RESET_TOKENS, [])
    tokens.push({
      id: generateId(),
      userId: user.id,
      email: user.email,
      code,
      used: false,
      createdAt: Date.now(),
      expiresAt: Date.now() + 15 * 60 * 1000, // 15 minutes
    })
    saveToStorage(
      STORAGE_KEYS.RESET_TOKENS,
      tokens.filter((t) => t.expiresAt > Date.now())
    )

    await deliveryService.send({
      channel: 'email',
      to: user.email,
      subject: 'Réinitialisation de votre mot de passe EduFlow',
      body: `Code de réinitialisation : ${code}\nValable 15 minutes. Si vous n'êtes pas à l'origine de cette demande, ignorez cet email.`,
    })

    return { success: true, code }
  },

  /**
   * Valide le code et réinitialise le mot de passe.
   */
  async resetPassword(email, code, newPassword) {
    await simulateDelay(600)
    const tokens = getFromStorage(STORAGE_KEYS.RESET_TOKENS, [])
    const now = Date.now()
    const token = tokens.find(
      (t) =>
        !t.used &&
        t.email.toLowerCase() === String(email).toLowerCase() &&
        t.code === String(code).trim() &&
        t.expiresAt > now
    )
    if (!token) throw new Error('Code invalide ou expiré')

    const users = getUsers()
    const index = users.findIndex((u) => u.id === token.userId)
    if (index === -1) throw new Error('Compte introuvable')

    users[index].password = hashPassword(newPassword)
    users[index].mustChangePassword = false
    saveToStorage(STORAGE_KEYS.USERS, users)

    token.used = true
    saveToStorage(STORAGE_KEYS.RESET_TOKENS, tokens)

    await deliveryService.send({
      channel: 'email',
      to: token.email,
      subject: 'Mot de passe réinitialisé',
      body: `Votre mot de passe EduFlow a été réinitialisé avec succès.`,
    })

    return { success: true }
  },
}
