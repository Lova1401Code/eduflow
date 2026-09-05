import { httpClient } from '@/services/api'

export const notificationService = {
  async getAll() {
    const data = await httpClient.get('/notifications')
    return Array.isArray(data) ? data : (data?.items || [])
  },

  async getForRole(role, { studentIds = [] } = {}) {
    const params = {}
    if (studentIds.length) params.studentIds = studentIds.join(',')
    return httpClient.get(`/notifications/for-role/${role}`, params)
  },

  async unreadCount(role, opts) {
    const params = {}
    if (opts?.studentIds?.length) params.studentIds = opts.studentIds.join(',')
    return httpClient.get(`/notifications/unread-count/${role}`, params)
  },

  async add(payload) {
    return httpClient.post('/notifications', payload)
  },

  async markAsRead(id) {
    return httpClient.patch(`/notifications/${id}/read`)
  },

  async markAllRead(role, opts) {
    const body = { role }
    if (opts?.studentIds?.length) body.studentIds = opts.studentIds
    return httpClient.post('/notifications/mark-all-read', body)
  },
}