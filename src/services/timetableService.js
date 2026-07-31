import timetableSeed from '@/mock/timetable.json'
import { getFromStorage, simulateDelay, STORAGE_KEYS } from '@/services/api'
import { classService } from '@/services/classService'
import { subjectService } from '@/services/subjectService'
import { teacherService } from '@/services/teacherService'
import { assignmentService } from '@/services/assignmentService'

export const timetableService = {
  async getAll() {
    await simulateDelay()
    return getFromStorage(STORAGE_KEYS.TIMETABLE, timetableSeed)
  },

  async getByClassId(classId) {
    const all = await this.getAll()
    return all.find((t) => t.classId === classId) || { classId, slots: [] }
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
