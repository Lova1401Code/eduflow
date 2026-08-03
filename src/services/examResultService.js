import { createCrudService } from '@/services/api'
import examResultsSeed from '@/mock/exam-results.json'
import { STORAGE_KEYS } from '@/utils/storage'

export const examResultService = createCrudService(STORAGE_KEYS.EXAM_RESULTS, examResultsSeed)
