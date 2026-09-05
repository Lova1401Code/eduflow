import { httpClient } from '@/services/api'

export const userService = {
  async getAll() {
    const data = await httpClient.get('/users', { limit: 500 })
    return data?.items || []
  },

  async findByEmail(email) {
    const data = await httpClient.get('/users', { search: email })
    return (data?.items || []).find((u) => u.email === email) || null
  },

  async createAccount(payload) {
    return httpClient.post('/users', payload)
  },

  async updateAccount(userId, updates) {
    return httpClient.patch(`/users/${userId}`, updates)
  },

  async removeAccount(userId) {
    return httpClient.del(`/users/${userId}`)
  },

  async resetAccountPassword(userId) {
    return httpClient.post(`/users/${userId}/reset-password`)
  },
}