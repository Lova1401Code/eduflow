import timetableSeed from '@/mock/timetable.json'
import { getFromStorage, saveToStorage, simulateDelay, STORAGE_KEYS } from '@/services/api'
import { classService } from '@/services/classService'
import { subjectService } from '@/services/subjectService'
import { teacherService } from '@/services/teacherService'
import { assignmentService } from '@/services/assignmentService'
import { generateId } from '@/services/api'

export const timetableService = {
  async getAll() {
    await simulateDelay()
    return getFromStorage(STORAGE_KEYS.TIMETABLE, timetableSeed)
  },

  async getByClassId(classId) {
    const all = await this.getAll()
    return all.find((t) => t.classId === classId) || { classId, slots: [] }
  },

  async saveClassSlots(classId, slots) {
    await simulateDelay(250)
    const timetables = getFromStorage(STORAGE_KEYS.TIMETABLE, timetableSeed)
    const index = timetables.findIndex((t) => t.classId === classId)
    const entry = { classId, slots }
    if (index === -1) timetables.push(entry)
    else timetables[index] = entry
    saveToStorage(STORAGE_KEYS.TIMETABLE, timetables)
    return entry
  },

  async addSlot(classId, slot) {
    const current = await this.getByClassId(classId)
    const slotWithId = { id: generateId(), ...slot }
    await this.saveClassSlots(classId, [...(current.slots || []), slotWithId])
    return slotWithId
  },

  async removeSlot(classId, slotId) {
    const current = await this.getByClassId(classId)
    await this.saveClassSlots(
      classId,
      (current.slots || []).filter((s) => s.id !== slotId)
    )
  },

  async clearClass(classId) {
    await this.saveClassSlots(classId, [])
  },

  async getByClassWithNames(classId) {
    const [timetable, subjects, klass] = await Promise.all([
      this.getByClassId(classId),
      subjectService.getAll(),
      classService.getById(classId),
    ])
    const subjectById = Object.fromEntries(subjects.map((s) => [s.id, s]))
    return {
      class: klass,
      slots: (timetable.slots || [])
        .map((slot) => ({
          ...slot,
          subjectName: subjectById[slot.subjectId]?.name || slot.subjectId,
        }))
        .sort((a, b) => a.day - b.day || a.start.localeCompare(b.start)),
    }
  },

  /**
   * Aggregate weekly slots for a teacher from their classes,
   * filtered by the teacher's subjectIds and class/subject assignments.
   */
  async getByTeacherId(teacherId) {
    if (!teacherId) return { slots: [] }

    const [teacher, classes, subjects, timetables, assignedSubjects] = await Promise.all([
      teacherService.getById(teacherId),
      classService.getByTeacherId(teacherId),
      subjectService.getAll(),
      this.getAll(),
      assignmentService.getSubjectIdsByTeacher(teacherId),
    ])

    const subjectIds = new Set([...(teacher.subjectIds || []), ...assignedSubjects])
    const classById = Object.fromEntries(classes.map((c) => [c.id, c]))
    const subjectById = Object.fromEntries(subjects.map((s) => [s.id, s]))
    const slots = []

    for (const tt of timetables) {
      const klass = classById[tt.classId]
      if (!klass) continue
      for (const slot of tt.slots || []) {
        if (!subjectIds.has(slot.subjectId)) continue
        slots.push({
          ...slot,
          classId: tt.classId,
          className: klass.name,
          subjectName: subjectById[slot.subjectId]?.name || slot.subjectId,
        })
      }
    }

    slots.sort((a, b) => a.day - b.day || a.start.localeCompare(b.start))
    return { slots }
  },
}
