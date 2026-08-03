import disciplinesSeed from '@/mock/disciplines.json'
import { createCrudService, getFromStorage } from '@/services/api'
import { STORAGE_KEYS } from '@/utils/storage'
import { ROLES } from '@/utils/constants'

export const DISCIPLINE_TARGETS = ['students', 'teachers', 'all']

export const DISCIPLINE_TARGET_LABELS = {
  students: 'Élèves',
  teachers: 'Enseignants',
  all: 'Élèves & Enseignants',
}

const base = createCrudService(STORAGE_KEYS.DISCIPLINES, disciplinesSeed)

const targetsForRole = (role) => {
  switch (role) {
    case ROLES.TEACHER:
      return ['teachers', 'all']
    case ROLES.STUDENT:
      return ['students', 'all']
    case ROLES.PARENT:
      return ['students', 'all']
    default:
      return ['students', 'teachers', 'all']
  }
}

export const disciplineService = {
  async getAll() {
    return base.getAll()
  },

  async getById(id) {
    return base.getById(id)
  },

  async create(payload) {
    return base.create({ ...payload, published: payload.published ?? true })
  },

  async update(id, payload) {
    return base.update(id, payload)
  },

  async remove(id) {
    return base.remove(id)
  },

  async getByRole(role) {
    const items = getFromStorage(STORAGE_KEYS.DISCIPLINES, disciplinesSeed)
    const allowed = targetsForRole(role)
    return items
      .filter((d) => d.published && allowed.includes(d.target))
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
  },
}
