import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, Clock, UserX, Calendar } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { absenceService } from '@/services/absenceService'
import { subjectService } from '@/services/subjectService'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/common/StatCard'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { JustifyAbsenceDialog } from '@/components/common/JustifyAbsenceDialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ABSENCE_STATUS_LABELS, JUSTIFICATION_STATUSES } from '@/utils/constants'
import { formatShortDate } from '@/utils/format'

export default function StudentAbsencesPage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [absences, setAbsences] = useState([])
  const [subjects, setSubjects] = useState([])
  const [justifyTarget, setJustifyTarget] = useState(null)

  useEffect(() => {
    async function load() {
      if (!user?.studentId) {
        setLoading(false)
        return
      }
      try {
        const [abs, subs] = await Promise.all([
          absenceService.getByStudentId(user.studentId),
          subjectService.getAll(),
        ])
        setAbsences(abs)
        setSubjects(subs)
        setLoading(false)
      } catch (e) {
        console.error('load error:', e)
        setLoading(false)
      }
    }
    load()
  }, [user])

  const subjectMap = useMemo(() => Object.fromEntries(subjects.map((s) => [s.id, s.name])), [subjects])

  const stats = useMemo(() => {
    const total = absences.length
    const absent = absences.filter((a) => a.status === 'absent').length
    const retard = absences.filter((a) => a.status === 'retard').length
    const unjustified = absences.filter((a) => !a.justified).length
    return { total, absent, retard, unjustified }
  }, [absences])

  if (loading) return <LoadingSpinner />

  if (!user?.studentId) {
    return <p className="text-muted-foreground">Aucun profil élève lié.</p>
  }

  const statusIcon = {
    absent: <UserX className="h-4 w-4" />,
    retard: <Clock className="h-4 w-4" />,
    absent_journee: <UserX className="h-4 w-4" />,
  }

  const statusColor = {
    absent: 'border-red-200 bg-red-50',
    retard: 'border-orange-200 bg-orange-50',
    absent_journee: 'border-red-300 bg-red-100',
  }

  return (
    <div>
      <PageHeader title="Mes absences" description="Historique de vos absences et retards" />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total" value={stats.total} icon={Calendar} />
        <StatCard title="Absences" value={stats.absent} icon={UserX} />
        <StatCard title="Retards" value={stats.retard} icon={Clock} />
        <StatCard title="Non justifiées" value={stats.unjustified} icon={CheckCircle2} />
      </div>

      {absences.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <CheckCircle2 className="mb-3 h-10 w-10 text-emerald-500" />
            <p className="text-sm font-medium text-slate-900">Aucune absence enregistrée</p>
            <p className="text-xs text-muted-foreground">Continuez comme ça !</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {absences.map((a) => (
            <Card
              key={a.id}
              className={`border ${statusColor[a.status] || 'border-border bg-white'}`}
            >
              <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">
                    {statusIcon[a.status] || <Calendar className="h-4 w-4" />}
                  </div>
                  <div>
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <Badge variant={a.status === 'absent' || a.status === 'absent_journee' ? 'danger' : 'warning'}>
                        {ABSENCE_STATUS_LABELS[a.status] || a.status}
                      </Badge>
                      {a.justified ? (
                        <Badge variant="success">Justifiée</Badge>
                      ) : a.justificationStatus === JUSTIFICATION_STATUSES.PENDING ? (
                        <Badge variant="warning">En attente de validation</Badge>
                      ) : a.justificationStatus === JUSTIFICATION_STATUSES.REFUSED ? (
                        <Badge variant="danger">Refusée</Badge>
                      ) : (
                        <Badge variant="outline">Non justifiée</Badge>
                      )}
                    </div>
                    <p className="text-sm font-medium text-slate-900">
                      {subjectMap[a.subjectId] || 'Matière inconnue'}
                    </p>
                    {a.startTime && (
                      <p className="text-xs text-muted-foreground">
                        {a.startTime} – {a.endTime}
                      </p>
                    )}
                    {a.justification && (
                      <p className="mt-1 text-xs text-muted-foreground italic">
                        Justification : {a.justification}
                      </p>
                    )}
                    {a.note && (
                      <p className="text-xs text-muted-foreground">
                        Note : {a.note}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 sm:flex-col sm:items-end">
                  <p className="text-sm text-muted-foreground sm:text-right">
                    {formatShortDate(a.date)}
                  </p>
                  {!a.justified && a.justificationStatus !== JUSTIFICATION_STATUSES.PENDING && (
                    <Button size="sm" variant="outline" onClick={() => setJustifyTarget(a)}>
                      Justifier
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <JustifyAbsenceDialog
        absence={justifyTarget}
        onOpenChange={setJustifyTarget}
        onDone={() =>
          absenceService.getByStudentId(user.studentId).then((list) => setAbsences(list))
        }
      />
    </div>
  )
}
