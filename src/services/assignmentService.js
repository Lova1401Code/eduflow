import assignmentsSeed from '@/mock/assignments.json'
import {
  createCrudService,
  STORAGE_KEYS,
  getFromStorage,
  saveToStorage,
  simulateDelay,
  generateId,
} from '@/services/api'
import classesSeed from '@/mock/classes.json'
import subjectsSeed from '@/mock/subjects.json'

const base = createCrudService(STORAGE_KEYS.ASSIGNMENTS, assignmentsSeed)

function syncClassResponsible(classId, teacherId) {
  const classes = getFromStorage(STORAGE_KEYS.CLASSES, classesSeed)
  const index = classes.findIndex((c) => c.id === classId)
  if (index === -1) return
  classes[index] = { ...classes[index], teacherId: teacherId || null }
  saveToStorage(STORAGE_KEYS.CLASSES, classes)
}

function clearClassResponsible(classId, exceptTeacherId = null) {
  const assignments = getFromStorage(STORAGE_KEYS.ASSIGNMENTS, assignmentsSeed)
  let changed = false
  const next = assignments.map((a) => {
    if (
      a.classId === classId &&
      a.isResponsible &&
      a.teacherId !== exceptTeacherId
    ) {
      changed = true
      return { ...a, isResponsible: false }
    }
    return a
  })
  if (changed) saveToStorage(STORAGE_KEYS.ASSIGNMENTS, next)
}

export const assignmentService = {
  ...base,

  async getAll() {
    return base.getAll()
  },

  async getByTeacherId(teacherId) {
    const assignments = await base.getAll()
    return assignments.filter((a) => a.teacherId === teacherId)
  },

  async getByClassId(classId) {
    const assignments = await base.getAll()
    return assignments.filter((a) => a.classId === classId)
  },

  async getSubjectIdsByTeacher(teacherId) {
    const assignments = await this.getByTeacherId(teacherId)
    return [...new Set(assignments.map((a) => a.subjectId))]
  },

  async getClassIdsByTeacher(teacherId) {
    const assignments = await this.getByTeacherId(teacherId)
    return [...new Set(assignments.map((a) => a.classId))]
  },

  async assignAllSubjects(teacherId, classId, { isResponsible = false } = {}) {
    await simulateDelay(500)
    const subjects = getFromStorage(STORAGE_KEYS.SUBJECTS, subjectsSeed)
    const assignments = getFromStorage(STORAGE_KEYS.ASSIGNMENTS, assignmentsSeed)
    const existing = new Set(
      assignments
        .filter((a) => a.teacherId === teacherId && a.classId === classId)
        .map((a) => a.subjectId)
    )

    let created = 0
    for (const subject of subjects) {
      if (existing.has(subject.id)) continue
      assignments.unshift({
        id: generateId(),
        teacherId,
        classId,
        subjectId: subject.id,
        isResponsible: false,
        createdAt: new Date().toISOString(),
      })
      existing.add(subject.id)
      created += 1
    }
    saveToStorage(STORAGE_KEYS.ASSIGNMENTS, assignments)

    if (isResponsible) {
      clearClassResponsible(classId, teacherId)
      const next = getFromStorage(STORAGE_KEYS.ASSIGNMENTS, assignmentsSeed)
      const target = next.find((a) => a.teacherId === teacherId && a.classId === classId)
      if (target && !target.isResponsible) {
        target.isResponsible = true
        saveToStorage(STORAGE_KEYS.ASSIGNMENTS, next)
      }
      syncClassResponsible(classId, teacherId)
    }

    return { created }
  },

  async create(payload) {
    const assignments = await base.getAll()
    const duplicate = assignments.find(
      (a) =>
        a.teacherId === payload.teacherId &&
        a.classId === payload.classId &&
        a.subjectId === payload.subjectId &&
        Boolean(a.isResponsible) === Boolean(payload.isResponsible)
    )
    if (duplicate) throw new Error('Cette affectation existe déjà')

    if (payload.isResponsible) {
      clearClassResponsible(payload.classId, payload.teacherId)
      syncClassResponsible(payload.classId, payload.teacherId)
    }
    return base.create(payload)
  },

  async update(id, payload) {
    const assignments = await base.getAll()
    const existing = assignments.find((a) => a.id === id)
    if (!existing) throw new Error('Affectation introuvable')

    const wasResponsible = Boolean(existing.isResponsible)
    const willBeResponsible = Boolean(payload.isResponsible)
    const classChanged = existing.classId !== payload.classId

    if (wasResponsible && (classChanged || !willBeResponsible)) {
      syncClassResponsible(existing.classId, null)
    }
    if (willBeResponsible && (classChanged || !wasResponsible)) {
      clearClassResponsible(payload.classId, payload.teacherId)
      syncClassResponsible(payload.classId, payload.teacherId)
    }
    return base.update(id, payload)
  },

  async remove(id) {
    const assignments = await base.getAll()
    const existing = assignments.find((a) => a.id === id)
    if (existing?.isResponsible) {
      syncClassResponsible(existing.classId, null)
    }
    return base.remove(id)
  },

  async bulkRemove(ids = []) {
    await simulateDelay(300)
    const assignments = getFromStorage(STORAGE_KEYS.ASSIGNMENTS, assignmentsSeed)
    const toRemove = assignments.filter((a) => ids.includes(a.id))
    for (const a of toRemove) {
      if (a.isResponsible) syncClassResponsible(a.classId, null)
    }
    const remaining = assignments.filter((a) => !ids.includes(a.id))
    saveToStorage(STORAGE_KEYS.ASSIGNMENTS, remaining)
    return { success: true }
  },
}
