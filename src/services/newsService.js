import { httpClient } from '@/services/api'

export const newsService = {
  async getAll() {
    const data = await httpClient.get('/news', { limit: 500 })
    return data?.items || []
  },

  async getById(id) {
    return httpClient.get(`/news/${id}`)
  },

  async getBySlug(slug) {
    return httpClient.get(`/news/by-slug/${slug}`)
  },

  async create(payload) {
    return httpClient.post('/news', payload)
  },

  async update(id, payload) {
    return httpClient.patch(`/news/${id}`, payload)
  },

  async remove(id) {
    return httpClient.del(`/news/${id}`)
  },
}