import teachersSeed from '@/mock/teachers.json'
import { createCrudService, STORAGE_KEYS } from '@/services/api'

export const teacherService = createCrudService(STORAGE_KEYS.TEACHERS, teachersSeed)
