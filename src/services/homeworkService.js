import homeworksSeed from '@/mock/homeworks.json'
import { createCrudService, STORAGE_KEYS } from '@/services/api'
import { studentService } from '@/services/studentService'
import { notificationService } from '@/services/notificationService'

const base = createCrudService(STORAGE_KEYS.HOMEWORKS, homeworksSeed)

function sortByCreatedDesc(list) {
  return [...list].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
}

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Lecture du fichier impossible'))
    reader.readAsDataURL(file)
  })
}

export const homeworkService = {
  ...base,

  async getByTeacherId(teacherId) {
    const all = await base.getAll()
    return sortByCreatedDesc(all.filter((h) => h.teacherId === teacherId))
  },

  async getByClassId(classId) {
    const all = await base.getAll()
    return sortByCreatedDesc(all.filter((h) => h.classId === classId))
  },

  async getByClassIds(classIds = []) {
    const all = await base.getAll()
    if (!classIds.length) return []
    const set = new Set(classIds)
    return sortByCreatedDesc(all.filter((h) => set.has(h.classId)))
  },

  /**
   * @param {object} payload — teacherId, classId, subjectId?, title, description, dueDate
   * @param {File|null} file
   */
  async createHomework(payload, file = null) {
    let hasFile = false
    let fileName = null
    let fileDataUrl = null

    if (file) {
      hasFile = true
      fileName = file.name
      fileDataUrl = await readFileAsDataUrl(file)
    }

    const created = await base.create({
      ...payload,
      subjectId: payload.subjectId || null,
      hasFile,
      fileName,
      fileDataUrl,
    })

    if (payload.classId) {
      const students = await studentService.getByClassIds([payload.classId])
      const studentIds = students.map((s) => s.id)
      if (studentIds.length) {
        const message = `Devoir : ${payload.title || 'Nouveau devoir'} — pour le ${payload.dueDate || ''}`.trim()
        notificationService.add({
          title: 'Nouveau devoir',
          message,
          role: 'parent',
          studentIds,
          link: '/parent/devoirs',
          type: 'homework',
        })
        notificationService.add({
          title: 'Nouveau devoir',
          message,
          role: 'student',
          studentIds,
          link: '/student/devoirs',
          type: 'homework',
        })
      }
    }
    return created
  },
}
