import { httpClient } from '@/services/api'

export const disciplineService = {
  async getAll() {
    const data = await httpClient.get('/disciplines', { limit: 500 })
    return data?.items || []
  },

  async getById(id) {
    return httpClient.get(`/disciplines/${id}`)
  },

  async getByRole(role) {
    return httpClient.get(`/disciplines/by-role/${role}`)
  },

  async create(payload) {
    return httpClient.post('/disciplines', payload)
  },

  async update(id, payload) {
    return httpClient.patch(`/disciplines/${id}`, payload)
  },

  async remove(id) {
    return httpClient.del(`/disciplines/${id}`)
  },
}

export const DISCIPLINE_TARGETS = ['students', 'teachers', 'all']

export const DISCIPLINE_TARGET_LABELS = {
  students: 'Élèves',
  teachers: 'Enseignants',
  all: 'Élèves & Enseignants',
}