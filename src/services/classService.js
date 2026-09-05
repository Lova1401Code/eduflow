import { httpClient } from '@/services/api'

export const classService = {
  async getAll() {
    const data = await httpClient.get('/classes', { limit: 100 })
    return data?.items || []
  },

  async getById(id) {
    return httpClient.get(`/classes/${id}`)
  },

  async getByTeacherId(teacherId) {
    return httpClient.get(`/classes/by-teacher/${teacherId}`)
  },

  async create(payload) {
    return httpClient.post('/classes', payload)
  },

  async update(id, payload) {
    return httpClient.patch(`/classes/${id}`, payload)
  },

  async updateRoom(id, room) {
    return httpClient.patch(`/classes/${id}/room`, { room })
  },

  async remove(id) {
    return httpClient.del(`/classes/${id}`)
  },
}