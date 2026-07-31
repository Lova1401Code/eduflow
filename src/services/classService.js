import classesSeed from '@/mock/classes.json'
import { createCrudService, STORAGE_KEYS, getFromStorage, saveToStorage, simulateDelay } from '@/services/api'
import studentsSeed from '@/mock/students.json'
import assignmentsSeed from '@/mock/assignments.json'

const base = createCrudService(STORAGE_KEYS.CLASSES, classesSeed)

export const classService = {
  ...base,

  async getAll() {
    await simulateDelay()
    const classes = getFromStorage(STORAGE_KEYS.CLASSES, classesSeed)
    const students = getFromStorage(STORAGE_KEYS.STUDENTS, studentsSeed)
    return classes.map((c) => ({
      ...c,
      studentCount: students.filter((s) => s.classId === c.id).length,
    }))
  },

  async getByTeacherId(teacherId) {
    const classes = await this.getAll()
    const assignments = getFromStorage(STORAGE_KEYS.ASSIGNMENTS, assignmentsSeed)
    const assignedClassIds = new Set(
      assignments.filter((a) => a.teacherId === teacherId).map((a) => a.classId)
    )
    return classes.filter(
      (c) => c.teacherId === teacherId || assignedClassIds.has(c.id)
    )
  },

  async updateRoom(id, room) {
    await simulateDelay(400)
    const classes = getFromStorage(STORAGE_KEYS.CLASSES, classesSeed)
    const index = classes.findIndex((c) => c.id === id)
    if (index === -1) throw new Error('Classe introuvable')
    classes[index] = { ...classes[index], room, updatedAt: new Date().toISOString() }
    saveToStorage(STORAGE_KEYS.CLASSES, classes)
    return classes[index]
  },
}
