import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { homeworkService } from '@/services/homeworkService'
import { studentService } from '@/services/studentService'
import { classService } from '@/services/classService'
import { subjectService } from '@/services/subjectService'
import { PageHeader } from '@/components/common/PageHeader'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { HomeworkList } from '@/components/homework/HomeworkList'
import { SubmitHomeworkDialog } from '@/components/homework/SubmitHomeworkDialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatShortDate } from '@/utils/format'

export default function StudentHomeworkPage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [homeworks, setHomeworks] = useState([])
  const [classNames, setClassNames] = useState({})
  const [subjectNames, setSubjectNames] = useState({})
  const [submissions, setSubmissions] = useState({})
  const [submitTarget, setSubmitTarget] = useState(null)

  const studentId = user?.studentId

  const load = useCallback(async () => {
    if (!studentId) {
      setLoading(false)
      return
    }
    try {
      const student = await studentService.getById(studentId)
      const [list, klass, subjects, subList] = await Promise.all([
        homeworkService.getByClassId(student.classId),
        classService.getById(student.classId),
        subjectService.getAll(),
        homeworkService.getSubmissionsByStudent(studentId),
      ])
      setHomeworks(list)
      setClassNames({ [klass.id]: klass.name })
      setSubjectNames(Object.fromEntries(subjects.map((s) => [s.id, s.name])))
      setSubmissions(Object.fromEntries(subList.map((s) => [s.homeworkId, s])))
      setLoading(false)
    } catch (e) {
      console.error('load error:', e)
      setLoading(false)
    }
  }, [studentId])

  useEffect(() => {
    load()
  }, [load])

  if (loading) return <LoadingSpinner />

  if (!studentId) {
    return <p className="text-muted-foreground">Aucun profil élève lié.</p>
  }

  const renderStatus = (hw) => {
    const sub = submissions[hw.id]
    if (sub) {
      return <Badge variant="success">Rendu · {formatShortDate(sub.createdAt.slice(0, 10))}</Badge>
    }
    return <Badge variant="outline">À rendre</Badge>
  }

  const renderActions = (hw) => {
    if (submissions[hw.id]) return null
    return (
      <Button size="sm" onClick={() => setSubmitTarget(hw)}>
        Rendre
      </Button>
    )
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
        renderStatus={renderStatus}
        renderActions={renderActions}
      />

      <SubmitHomeworkDialog
        homework={submitTarget}
        studentId={studentId}
        onOpenChange={setSubmitTarget}
        onDone={load}
      />
    </div>
  )
}
