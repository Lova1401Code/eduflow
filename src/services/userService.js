import usersSeed from '@/mock/users.json'
import { generateId, getFromStorage, saveToStorage, simulateDelay } from '@/services/api'
import { STORAGE_KEYS } from '@/utils/storage'

export const userService = {
  async getAll() {
    await simulateDelay()
    return getFromStorage(STORAGE_KEYS.USERS, usersSeed)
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
    const users = getFromStorage(STORAGE_KEYS.USERS, usersSeed)
    const exists = users.find(
      (u) => u.email.toLowerCase() === String(email).toLowerCase()
    )
    if (exists) {
      throw new Error('Un compte existe déjà avec cet email')
    }
    const user = {
      id: generateId(),
      email,
      password,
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
    const users = getFromStorage(STORAGE_KEYS.USERS, usersSeed)
    const index = users.findIndex((u) => u.id === userId)
    if (index === -1) return null
    users[index] = {
      ...users[index],
      ...updates,
      name: `${updates.firstName || users[index].firstName} ${updates.lastName || users[index].lastName}`,
    }
    saveToStorage(STORAGE_KEYS.USERS, users)
    return users[index]
  },

  async removeAccount(userId) {
    await simulateDelay()
    const users = getFromStorage(STORAGE_KEYS.USERS, usersSeed)
    const filtered = users.filter((u) => u.id !== userId)
    if (filtered.length === users.length) return { success: false }
    saveToStorage(STORAGE_KEYS.USERS, filtered)
    return { success: true }
  },
}
