import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { ClipboardList } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { classService } from '@/services/classService'
import { homeworkService } from '@/services/homeworkService'
import { subjectService } from '@/services/subjectService'
import { teacherService } from '@/services/teacherService'
import { studentService } from '@/services/studentService'
import { assignmentService } from '@/services/assignmentService'
import { PageHeader } from '@/components/common/PageHeader'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { HomeworkForm } from '@/components/homework/HomeworkForm'
import { HomeworkList } from '@/components/homework/HomeworkList'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { formatShortDate } from '@/utils/format'

export default function TeacherHomeworkPage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [classes, setClasses] = useState([])
  const [subjects, setSubjects] = useState([])
  const [homeworks, setHomeworks] = useState([])
  const [classNames, setClassNames] = useState({})
  const [subjectNames, setSubjectNames] = useState({})
  const [submissionCounts, setSubmissionCounts] = useState({})
  const [studentNames, setStudentNames] = useState({})
  const [viewTarget, setViewTarget] = useState(null)
  const [viewSubmissions, setViewSubmissions] = useState([])

  const load = useCallback(async () => {
    try {
      const teacherId = user?.teacherId
      if (!teacherId) {
        setLoading(false)
        return
      }
      setLoading(true)
      const [cls, teacher, allSubjects, list, assignedSubjects, students] = await Promise.all([
        classService.getByTeacherId(teacherId),
        teacherService.getById(teacherId),
        subjectService.getAll(),
        homeworkService.getByTeacherId(teacherId),
        assignmentService.getSubjectIdsByTeacher(teacherId),
        studentService.getAll(),
      ])
      const allowedIds = new Set([...(teacher.subjectIds || []), ...assignedSubjects])
      const allowedSubjects = allSubjects.filter((s) => allowedIds.has(s.id))
      setClasses(cls)
      setSubjects(allowedSubjects)
      setHomeworks(list)
      setClassNames(Object.fromEntries(cls.map((c) => [c.id, c.name])))
      setSubjectNames(Object.fromEntries(allSubjects.map((s) => [s.id, s.name])))
      setStudentNames(
        Object.fromEntries(students.map((s) => [s.id, `${s.firstName} ${s.lastName}`]))
      )
      setSubmissionCounts(homeworkService.getSubmissionCounts(list.map((h) => h.id)))
      setLoading(false)
    } catch (e) {
      console.error('load error:', e)
      setLoading(false)
    }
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

  const openSubmissions = (hw) => {
    setViewTarget(hw)
    setViewSubmissions(homeworkService.getSubmissions(hw.id))
  }

  if (loading) return <LoadingSpinner />

  if (!user?.teacherId) {
    return <p className="text-muted-foreground">Aucun profil enseignant lié.</p>
  }

  const renderStatus = (hw) => {
    const count = submissionCounts[hw.id] || 0
    return count > 0 ? (
      <Badge variant="secondary" className="gap-1">
        <ClipboardList className="h-3 w-3" />
        {count} rendu{count > 1 ? 's' : ''}
      </Badge>
    ) : null
  }

  const renderActions = (hw) => {
    const count = submissionCounts[hw.id] || 0
    if (count === 0) return null
    return (
      <Button size="sm" variant="outline" onClick={() => openSubmissions(hw)}>
        Voir les rendus
      </Button>
    )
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
          renderStatus={renderStatus}
          renderActions={renderActions}
        />
      </section>

      <Dialog open={Boolean(viewTarget)} onOpenChange={(open) => !open && setViewTarget(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Rendus — {viewTarget?.title}</DialogTitle>
          </DialogHeader>
          {viewSubmissions.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun rendu pour ce devoir.</p>
          ) : (
            <ul className="space-y-3">
              {viewSubmissions.map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border px-4 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-medium">{studentNames[s.studentId] || '—'}</p>
                    <p className="text-xs text-muted-foreground">
                      Rendu le {formatShortDate(s.createdAt.slice(0, 10))}
                    </p>
                    {s.note && (
                      <p className="mt-1 text-xs italic text-muted-foreground">{s.note}</p>
                    )}
                  </div>
                  {s.fileDataUrl && (
                    <Button asChild variant="outline" size="sm">
                      <a href={s.fileDataUrl} download={s.fileName || 'rendu'}>
                        Fichier
                      </a>
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
