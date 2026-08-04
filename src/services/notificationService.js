import notificationsSeed from '@/mock/notifications.json'
import { generateId, getFromStorage, saveToStorage } from '@/services/api'
import { STORAGE_KEYS } from '@/utils/storage'
import { deliveryService } from '@/services/deliveryService'

const MAX_NOTIFICATIONS = 50

export const notificationService = {
  async getAll() {
    const items = getFromStorage(STORAGE_KEYS.NOTIFICATIONS, notificationsSeed)
    return [...items].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
  },

  async getForRole(role, { studentIds = [] } = {}) {
    const items = await this.getAll()
    const studentSet = new Set(studentIds || [])
    return items.filter((n) => {
      if (n.role !== 'all' && n.role !== role) return false
      if (n.studentIds && n.studentIds.length) {
        return n.studentIds.some((id) => studentSet.has(id))
      }
      return true
    })
  },

  async unreadCount(role, opts) {
    const items = await this.getForRole(role, opts)
    return items.filter((n) => !n.read).length
  },

  async add({ title, message, role = 'all', link = '', type = 'info', studentIds, channels }) {
    const items = getFromStorage(STORAGE_KEYS.NOTIFICATIONS, notificationsSeed)
    items.unshift({
      id: generateId(),
      title,
      message,
      role,
      link,
      type,
      read: false,
      studentIds: studentIds && studentIds.length ? studentIds : undefined,
      createdAt: new Date().toISOString(),
    })
    saveToStorage(STORAGE_KEYS.NOTIFICATIONS, items.slice(0, MAX_NOTIFICATIONS))

    const active = channels || ['inapp', 'email', 'sms']
    if (role !== 'all' && (active.includes('email') || active.includes('sms'))) {
      try {
        await deliveryService.dispatchForNotification({
          role,
          studentIds,
          title,
          message,
          channels: active,
        })
      } catch {
        // ignore simulated delivery errors
      }
    }
  },

  async markAsRead(id) {
    const items = getFromStorage(STORAGE_KEYS.NOTIFICATIONS, notificationsSeed)
    const item = items.find((n) => n.id === id)
    if (item) {
      item.read = true
      saveToStorage(STORAGE_KEYS.NOTIFICATIONS, items)
    }
  },

  async markAllRead(role, opts) {
    const items = getFromStorage(STORAGE_KEYS.NOTIFICATIONS, notificationsSeed)
    const studentSet = new Set((opts && opts.studentIds) || [])
    let changed = false
    for (const n of items) {
      if (n.read) continue
      if (n.role !== 'all' && n.role !== role) continue
      if (n.studentIds && n.studentIds.length) {
        if (!n.studentIds.some((id) => studentSet.has(id))) continue
      }
      n.read = true
      changed = true
    }
    if (changed) saveToStorage(STORAGE_KEYS.NOTIFICATIONS, items)
  },
}
