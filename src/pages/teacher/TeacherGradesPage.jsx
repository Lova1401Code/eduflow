import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { classService } from '@/services/classService'
import { teacherService } from '@/services/teacherService'
import { assignmentService } from '@/services/assignmentService'
import GradesPage from '@/pages/admin/GradesPage'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'

export default function TeacherGradesPage() {
  const { user } = useAuth()
  const [filter, setFilter] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const teacherId = user?.teacherId
        if (!teacherId) {
          setLoading(false)
          return
        }
        const [classes, teacher, assignedSubjects] = await Promise.all([
          classService.getByTeacherId(teacherId),
          teacherService.getById(teacherId),
          assignmentService.getSubjectIdsByTeacher(teacherId),
        ])
        setFilter({
          teacherId,
          classIds: classes.map((c) => c.id),
          subjectIds: [...new Set([...(teacher.subjectIds || []), ...assignedSubjects])],
        })
        setLoading(false)
      } catch (e) {
        console.error('load error:', e)
        setLoading(false)
      }
    }
    load()
  }, [user])

  if (loading) return <LoadingSpinner />
  if (!filter) return <p className="text-muted-foreground">Aucun profil enseignant lié.</p>

  return <GradesPage teacherFilter={filter} />
}
