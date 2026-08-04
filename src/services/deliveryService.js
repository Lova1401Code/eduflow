import { generateId, getFromStorage, saveToStorage, simulateDelay, STORAGE_KEYS } from '@/services/api'
import { userService } from '@/services/userService'

const emptyOutbox = []

async function all() {
  return getFromStorage(STORAGE_KEYS.OUTBOX, emptyOutbox)
}

export const deliveryService = {
  async getAll() {
    await simulateDelay(250)
    const items = await all()
    return [...items].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
  },

  async getStats() {
    const items = await all()
    return {
      total: items.length,
      email: items.filter((i) => i.channel === 'email').length,
      sms: items.filter((i) => i.channel === 'sms').length,
    }
  },

  async send({ channel, to, subject = '', body = '' }) {
    await simulateDelay(150)
    const items = await all()
    const record = {
      id: generateId(),
      channel: channel === 'sms' ? 'sms' : 'email',
      to: String(to || ''),
      subject: String(subject || ''),
      body: String(body || ''),
      status: 'envoyé',
      createdAt: new Date().toISOString(),
    }
    items.unshift(record)
    saveToStorage(STORAGE_KEYS.OUTBOX, items)
    return record
  },

  /**
   * Résout les destinataires (email et téléphone) pour un groupe de notification :
   * role 'admin'/'teacher' → tous les utilisateurs du rôle ;
   * role 'parent'/'student' → utilisateurs liés aux studentIds fournis.
   */
  async resolveRecipients({ role, studentIds = [] }) {
    const users = await userService.getAll()
    const studentSet = new Set(studentIds || [])

    if (role === 'admin' || role === 'super_admin') {
      return users.filter((u) => u.role === 'admin' || u.role === 'super_admin')
    }
    if (role === 'teacher') {
      return users.filter((u) => u.role === 'teacher')
    }
    if (role === 'parent') {
      return users.filter(
        (u) =>
          u.role === 'parent' &&
          (!studentSet.size || (u.studentIds || []).some((id) => studentSet.has(id)))
      )
    }
    if (role === 'student') {
      return users.filter(
        (u) => u.role === 'student' && (!studentSet.size || studentSet.has(u.studentId))
      )
    }
    return []
  },

  async dispatchForNotification({ role, studentIds = [], title, message, channels = [] }) {
    const recipients = await this.resolveRecipients({ role, studentIds })
    const sent = []
    for (const user of recipients) {
      if (channels.includes('email') && user.email) {
        sent.push(await this.send({ channel: 'email', to: user.email, subject: title, body: message }))
      }
      if (channels.includes('sms') && user.phone) {
        sent.push(await this.send({ channel: 'sms', to: user.phone, subject: '', body: message }))
      }
    }
    return sent
  },
}