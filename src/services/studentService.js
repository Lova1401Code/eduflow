import { createCrudService, STORAGE_KEYS, httpClient } from '@/services/api'

const base = createCrudService(STORAGE_KEYS.STUDENTS)

export const studentService = {
  ...base,

  async getAll() {
    const data = await httpClient.get('/students', { limit: 500 })
    return data?.items || []
  },

  async getById(id) {
    return httpClient.get(`/students/${id}`)
  },

  async getByClassIds(classIds = []) {
    if (!classIds.length) return []
    // Backend doesn't have a batch endpoint, fetch per class
    const results = await Promise.all(
      classIds.map((id) => httpClient.get(`/students/by-class/${id}`))
    )
    return results.flat()
  },

  async getByIds(ids = []) {
    // Fetch all and filter (backend doesn't have a batch-by-ids endpoint)
    const all = await this.getAll()
    const set = new Set(ids)
    return all.filter((s) => set.has(s.id))
  },

  async getByLinkCode(code) {
    return httpClient.get(`/students/by-link-code/${code}`)
  },

  async create(payload) {
    return httpClient.post('/students', payload)
  },

  async update(id, payload) {
    return httpClient.patch(`/students/${id}`, payload)
  },

  async remove(id) {
    return httpClient.del(`/students/${id}`)
  },

  async regenerateLinkCode(id) {
    return httpClient.post(`/students/${id}/regenerate-link-code`)
  },

  async registerStudent(payload) {
    return httpClient.post('/students/register', payload)
  },
}