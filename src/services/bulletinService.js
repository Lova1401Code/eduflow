import academicConfigSeed from '@/mock/academic-config.json'
import { simulateDelay } from '@/services/api'
import { classService } from '@/services/classService'
import { gradeService } from '@/services/gradeService'
import { studentService } from '@/services/studentService'
import { subjectService } from '@/services/subjectService'
import { buildBulletinRows } from '@/utils/bulletin'

/**
 * Academic periods config (mock).
 * periodMode: "semestre" (2 periods) or "bimestre" (3 periods).
 * To switch to bimestre, set periodMode to "bimestre" and periods to e.g.:
 * B1 2025-09-01→2025-11-30, B2 2025-12-01→2026-02-28, B3 2026-03-01→2026-07-10
 */
export const bulletinService = {
  async getConfig() {
    await simulateDelay(200)
    return structuredClone(academicConfigSeed)
  },

  async getPeriods() {
    const config = await this.getConfig()
    return config.periods || []
  },

  async getBulletin(studentId, periodId) {
    await simulateDelay(350)
    if (!studentId || !periodId) {
      throw new Error('Élève ou période manquant')
    }

    const [config, student, grades, subjects] = await Promise.all([
      this.getConfig(),
      studentService.getById(studentId),
      gradeService.getByStudentId(studentId),
      subjectService.getAll(),
    ])

    const period = (config.periods || []).find((p) => p.id === periodId)
    if (!period) throw new Error('Période introuvable')

    const klass = await classService.getById(student.classId)
    const built = buildBulletinRows(
      studentId,
      grades,
      subjects,
      period,
      config.mentions
    )

    return {
      schoolName: config.schoolName,
      yearLabel: config.yearLabel,
      periodMode: config.periodMode,
      period,
      student,
      class: klass,
      rows: built.rows,
      generalAverage: built.generalAverage,
      mention: built.mention,
      gradesCount: built.gradesCount,
    }
  },
}
