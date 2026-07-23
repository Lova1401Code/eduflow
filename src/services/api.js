import { STORAGE_KEYS } from '@/utils/storage'

export const simulateDelay = (ms = 400) =>
  new Promise((resolve) => setTimeout(resolve, ms))

export const generateId = () => crypto.randomUUID()

export function getFromStorage(key, seedData) {
  try {
    const raw = localStorage.getItem(key)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore parse errors
  }
  const data = structuredClone(seedData)
  localStorage.setItem(key, JSON.stringify(data))
  return data
}

export function saveToStorage(key, data) {
  localStorage.setItem(key, JSON.stringify(data))
}

export function createCrudService(storageKey, seedData) {
  return {
    async getAll() {
      await simulateDelay()
      return getFromStorage(storageKey, seedData)
    },

    async getById(id) {
      await simulateDelay(250)
      const items = getFromStorage(storageKey, seedData)
      const item = items.find((i) => i.id === id)
      if (!item) throw new Error('Élément introuvable')
      return item
    },

    async create(payload) {
      await simulateDelay(500)
      const items = getFromStorage(storageKey, seedData)
      const item = {
        id: generateId(),
        createdAt: new Date().toISOString(),
        ...payload,
      }
      items.unshift(item)
      saveToStorage(storageKey, items)
      return item
    },

    async update(id, payload) {
      await simulateDelay(500)
      const items = getFromStorage(storageKey, seedData)
      const index = items.findIndex((i) => i.id === id)
      if (index === -1) throw new Error('Élément introuvable')
      items[index] = {
        ...items[index],
        ...payload,
        id,
        updatedAt: new Date().toISOString(),
      }
      saveToStorage(storageKey, items)
      return items[index]
    },

    async remove(id) {
      await simulateDelay(400)
      const items = getFromStorage(storageKey, seedData)
      const filtered = items.filter((i) => i.id !== id)
      if (filtered.length === items.length) throw new Error('Élément introuvable')
      saveToStorage(storageKey, filtered)
      return { success: true }
    },
  }
}

export { STORAGE_KEYS }
