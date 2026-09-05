import { httpClient } from '@/services/api'

export const parentService = {
  async getAll() {
    const data = await httpClient.get('/parents', { limit: 500 })
    return data?.items || []
  },

  async getById(id) {
    return httpClient.get(`/parents/${id}`)
  },

  async getByStudentId(studentId) {
    return httpClient.get(`/parents/by-student/${studentId}`)
  },

  async create(payload) {
    return httpClient.post('/parents', payload)
  },

  async update(id, payload) {
    return httpClient.patch(`/parents/${id}`, payload)
  },

  async remove(id) {
    return httpClient.del(`/parents/${id}`)
  },

  async registerParent(payload) {
    return httpClient.post('/parents/register', payload)
  },
}