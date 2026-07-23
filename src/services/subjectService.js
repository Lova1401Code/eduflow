import subjectsSeed from '@/mock/subjects.json'
import { createCrudService, STORAGE_KEYS } from '@/services/api'

export const subjectService = createCrudService(STORAGE_KEYS.SUBJECTS, subjectsSeed)
