import usersSeed from '@/mock/users.json'
import { generateId, getFromStorage, saveToStorage, simulateDelay } from '@/services/api'
import { STORAGE_KEYS } from '@/utils/storage'
import { hashPassword, normalizeUserPasswords } from '@/utils/password'
import { deliveryService } from '@/services/deliveryService'

function getUsers() {
  const users = getFromStorage(STORAGE_KEYS.USERS, usersSeed)
  if (normalizeUserPasswords(users)) {
    saveToStorage(STORAGE_KEYS.USERS, users)
  }
  return users
}

const temporaryPassword = () =>
  `${Math.random().toString(36).slice(2, 6)}${Math.floor(1000 + Math.random() * 9000)}`

export const userService = {
  async getAll() {
    await simulateDelay()
    return getUsers()
  },

  async findByEmail(email) {
    const users = await this.getAll()
    return users.find((u) => u.email.toLowerCase() === String(email || '').toLowerCase()) || null
  },

  async createAccount({
    firstName,
    lastName,
    email,
    password = '123456',
    role,
    phone = '',
    avatar = '',
    teacherId = null,
    studentId = null,
    studentIds = [],
    mustChangePassword = false,
  }) {
    await simulateDelay()
    if (!firstName || !lastName || !email || !role) {
      throw new Error('Informations de compte incomplètes')
    }
    const users = getUsers()
    const exists = users.find(
      (u) => u.email.toLowerCase() === String(email).toLowerCase()
    )
    if (exists) {
      throw new Error('Un compte existe déjà avec cet email')
    }
    const user = {
      id: generateId(),
      email,
      password: hashPassword(password),
      role,
      firstName,
      lastName,
      name: `${firstName} ${lastName}`,
      avatar,
      phone,
      teacherId,
      studentId,
      studentIds,
      mustChangePassword,
    }
    users.push(user)
    saveToStorage(STORAGE_KEYS.USERS, users)
    return user
  },

  async updateAccount(userId, updates) {
    await simulateDelay()
    const users = getUsers()
    const index = users.findIndex((u) => u.id === userId)
    if (index === -1) return null
    const next = { ...updates }
    if (next.password) {
      next.password = hashPassword(next.password)
    }
    users[index] = {
      ...users[index],
      ...next,
      name: `${updates.firstName || users[index].firstName} ${updates.lastName || users[index].lastName}`,
    }
    saveToStorage(STORAGE_KEYS.USERS, users)
    return users[index]
  },

  async removeAccount(userId) {
    await simulateDelay()
    const users = getUsers()
    const filtered = users.filter((u) => u.id !== userId)
    if (filtered.length === users.length) return { success: false }
    saveToStorage(STORAGE_KEYS.USERS, filtered)
    return { success: true }
  },

  /**
   * Réinitialisation de mot de passe par le super admin : génère un mot de
   * passe temporaire, force son changement à la prochaine connexion et
   * journalise l'envoi.
   */
  async resetAccountPassword(userId) {
    await simulateDelay(500)
    const users = getUsers()
    const index = users.findIndex((u) => u.id === userId)
    if (index === -1) throw new Error('Compte introuvable')

    const tempPassword = temporaryPassword()
    users[index].password = hashPassword(tempPassword)
    users[index].mustChangePassword = true
    saveToStorage(STORAGE_KEYS.USERS, users)

    await deliveryService.send({
      channel: 'email',
      to: users[index].email,
      subject: 'Réinitialisation de votre mot de passe EduFlow',
      body: `Votre mot de passe temporaire est : ${tempPassword}\nVous devrez le changer à votre prochaine connexion.`,
    })

    return { tempPassword, user: users[index] }
  },
}
