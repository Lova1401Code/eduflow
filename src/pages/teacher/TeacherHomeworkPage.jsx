import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { useAuth } from '@/hooks/useAuth'
import { classService } from '@/services/classService'
import { homeworkService } from '@/services/homeworkService'
import { subjectService } from '@/services/subjectService'
import { teacherService } from '@/services/teacherService'
import { assignmentService } from '@/services/assignmentService'
import { PageHeader } from '@/components/common/PageHeader'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { HomeworkForm } from '@/components/homework/HomeworkForm'
import { HomeworkList } from '@/components/homework/HomeworkList'

export default function TeacherHomeworkPage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [classes, setClasses] = useState([])
  const [subjects, setSubjects] = useState([])
  const [homeworks, setHomeworks] = useState([])
  const [classNames, setClassNames] = useState({})
  const [subjectNames, setSubjectNames] = useState({})

  const load = useCallback(async () => {
    const teacherId = user?.teacherId
    if (!teacherId) {
      setLoading(false)
      return
    }
    setLoading(true)
    const [cls, teacher, allSubjects, list, assignedSubjects] = await Promise.all([
      classService.getByTeacherId(teacherId),
      teacherService.getById(teacherId),
      subjectService.getAll(),
      homeworkService.getByTeacherId(teacherId),
      assignmentService.getSubjectIdsByTeacher(teacherId),
    ])
    const allowedIds = new Set([...(teacher.subjectIds || []), ...assignedSubjects])
    const allowedSubjects = allSubjects.filter((s) => allowedIds.has(s.id))
    setClasses(cls)
    setSubjects(allowedSubjects)
    setHomeworks(list)
    setClassNames(Object.fromEntries(cls.map((c) => [c.id, c.name])))
    setSubjectNames(Object.fromEntries(allSubjects.map((s) => [s.id, s.name])))
    setLoading(false)
  }, [user])

  useEffect(() => {
    load()
  }, [load])

  const handleSubmit = async (payload, file) => {
    if (!user?.teacherId) return
    setSubmitting(true)
    try {
      await homeworkService.createHomework(
        { ...payload, teacherId: user.teacherId },
        file
      )
      toast.success(
        file
          ? 'Devoir publié avec fichier'
          : 'Signal de devoir publié (sans fichier)'
      )
      await load()
    } catch (err) {
      toast.error(err.message || 'Erreur lors de la publication')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <LoadingSpinner />

  if (!user?.teacherId) {
    return <p className="text-muted-foreground">Aucun profil enseignant lié.</p>
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Devoirs à la maison"
        description="Publiez un devoir pour une classe, avec ou sans fichier joint"
      />

      <HomeworkForm
        classes={classes}
        subjects={subjects}
        onSubmit={handleSubmit}
        submitting={submitting}
      />

      <section>
        <h2 className="mb-4 text-lg font-semibold">Devoirs envoyés</h2>
        <HomeworkList
          items={homeworks}
          classNames={classNames}
          subjectNames={subjectNames}
          emptyMessage="Vous n'avez pas encore publié de devoir."
        />
      </section>
    </div>
  )
}
