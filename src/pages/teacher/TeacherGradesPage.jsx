import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { classService } from '@/services/classService'
import { teacherService } from '@/services/teacherService'
import GradesPage from '@/pages/admin/GradesPage'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'

export default function TeacherGradesPage() {
  const { user } = useAuth()
  const [filter, setFilter] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const teacherId = user?.teacherId
      if (!teacherId) {
        setLoading(false)
        return
      }
      const [classes, teacher] = await Promise.all([
        classService.getByTeacherId(teacherId),
        teacherService.getById(teacherId),
      ])
      setFilter({
        teacherId,
        classIds: classes.map((c) => c.id),
        subjectIds: teacher.subjectIds || [],
      })
      setLoading(false)
    }
    load()
  }, [user])

  if (loading) return <LoadingSpinner />
  if (!filter) return <p className="text-muted-foreground">Aucun profil enseignant lié.</p>

  return <GradesPage teacherFilter={filter} />
}
