import newsSeed from '@/mock/news.json'
import { createCrudService, getFromStorage } from '@/services/api'
import { STORAGE_KEYS } from '@/utils/storage'
import { notificationService } from '@/services/notificationService'

const base = createCrudService(STORAGE_KEYS.NEWS, newsSeed)

const slugify = (text) =>
  String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export const newsService = {
  async getAll() {
    return base.getAll()
  },

  async getById(id) {
    return base.getById(id)
  },

  async getBySlug(slug) {
    const items = getFromStorage(STORAGE_KEYS.NEWS, newsSeed)
    return items.find((n) => n.slug === slug) || null
  },

  async create(payload) {
    const item = await base.create({
      ...payload,
      slug: slugify(payload.title),
    })
    notificationService.add({
      title: 'Nouvelle publication',
      message: item.title,
      role: 'all',
      link: '/actualites',
      type: 'news',
    })
    return item
  },

  async update(id, payload) {
    const updates = { ...payload }
    if (payload.title) updates.slug = slugify(payload.title)
    return base.update(id, updates)
  },

  async remove(id) {
    return base.remove(id)
  },
}
