import { httpClient } from '@/services/api'

export const deliveryService = {
  async getAll() {
    const data = await httpClient.get('/delivery/outbox')
    return Array.isArray(data) ? data : (data?.items || [])
  },

  async getStats() {
    return httpClient.get('/delivery/stats')
  },

  async send(payload) {
    return httpClient.post('/delivery/send', payload)
  },

  async resolveRecipients({ role, studentIds = [] }) {
    // Backend handles this internally
    return []
  },

  async dispatchForNotification(payload) {
    // Backend handles this internally
    return []
  },
}