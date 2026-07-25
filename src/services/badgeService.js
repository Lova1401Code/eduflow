import schoolSeed from '@/mock/school.json'
import { simulateDelay } from '@/services/api'
import { classService } from '@/services/classService'
import { studentService } from '@/services/studentService'
import { subjectService } from '@/services/subjectService'
import { teacherService } from '@/services/teacherService'
import {
  buildStudentQrPayload,
  buildTeacherQrPayload,
  serializeQrPayload,
} from '@/utils/badge'

export const badgeService = {
  async getStudentBadge(studentId) {
    await simulateDelay(300)
    if (!studentId) throw new Error('Élève manquant')

    const student = await studentService.getById(studentId)
    const klass = await classService.getById(student.classId)
    const payload = buildStudentQrPayload(student, klass)

    return {
      role: 'student',
      schoolName: schoolSeed.name,
      schoolShortName: schoolSeed.shortName,
      photo: student.photo,
      fullName: `${student.firstName} ${student.lastName}`,
      lines: [
        { label: 'Matricule', value: student.matricule },
        { label: 'Classe', value: klass?.name || '—' },
        { label: 'Statut', value: student.status || '—' },
      ],
      qrValue: serializeQrPayload(payload),
      accent: 'sky',
    }
  },

  async getTeacherBadge(teacherId) {
    await simulateDelay(300)
    if (!teacherId) throw new Error('Enseignant manquant')

    const [teacher, subjects] = await Promise.all([
      teacherService.getById(teacherId),
      subjectService.getAll(),
    ])
    const byId = Object.fromEntries(subjects.map((s) => [s.id, s]))
    const subjectNames = (teacher.subjectIds || [])
      .map((id) => byId[id]?.name)
      .filter(Boolean)
    const payload = buildTeacherQrPayload(teacher)

    return {
      role: 'teacher',
      schoolName: schoolSeed.name,
      schoolShortName: schoolSeed.shortName,
      photo: teacher.photo,
      fullName: `${teacher.firstName} ${teacher.lastName}`,
      lines: [
        { label: 'Email', value: teacher.email },
        { label: 'Téléphone', value: teacher.phone || '—' },
        {
          label: 'Matières',
          value: subjectNames.length ? subjectNames.join(', ') : '—',
        },
      ],
      qrValue: serializeQrPayload(payload),
      accent: 'violet',
    }
  },
}
