import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { homeworkService } from '@/services/homeworkService'
import { studentService } from '@/services/studentService'
import { classService } from '@/services/classService'
import { subjectService } from '@/services/subjectService'
import { PageHeader } from '@/components/common/PageHeader'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { HomeworkList } from '@/components/homework/HomeworkList'

export default function StudentHomeworkPage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [homeworks, setHomeworks] = useState([])
  const [classNames, setClassNames] = useState({})
  const [subjectNames, setSubjectNames] = useState({})

  useEffect(() => {
    async function load() {
      if (!user?.studentId) {
        setLoading(false)
        return
      }
      const student = await studentService.getById(user.studentId)
      const [list, klass, subjects] = await Promise.all([
        homeworkService.getByClassId(student.classId),
        classService.getById(student.classId),
        subjectService.getAll(),
      ])
      setHomeworks(list)
      setClassNames({ [klass.id]: klass.name })
      setSubjectNames(Object.fromEntries(subjects.map((s) => [s.id, s.name])))
      setLoading(false)
    }
    load()
  }, [user])

  if (loading) return <LoadingSpinner />

  if (!user?.studentId) {
    return <p className="text-muted-foreground">Aucun profil élève lié.</p>
  }

  return (
    <div>
      <PageHeader
        title="Mes devoirs"
        description="Devoirs à la maison publiés pour votre classe"
      />
      <HomeworkList
        items={homeworks}
        classNames={classNames}
        subjectNames={subjectNames}
        emptyMessage="Aucun devoir pour votre classe."
      />
    </div>
  )
}
