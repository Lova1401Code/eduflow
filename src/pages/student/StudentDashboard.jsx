import { useEffect, useState } from 'react'
import { ClipboardList, School, UserX } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { portalService } from '@/services/portalService'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/common/StatCard'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatShortDate } from '@/utils/format'

export default function StudentDashboard() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [ctx, setCtx] = useState(null)

  useEffect(() => {
    async function load() {
      try {
        const data = await portalService.getStudentContext(user?.studentId)
        setCtx(data)
        setLoading(false)
      } catch (e) {
        console.error('load error:', e)
        setLoading(false)
      }
    }
    load()
  }, [user])

  if (loading) return <LoadingSpinner />
  if (!ctx) {
    return <p className="text-muted-foreground">Aucun profil élève lié.</p>
  }

  return (
    <div>
      <PageHeader
        title="Dashboard Élève"
        description={`Bienvenue, ${user?.firstName}`}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard title="Classe" value={ctx.class?.name || '—'} icon={School} />
        <StatCard
          title="Moyenne"
          value={ctx.average != null ? `${ctx.average}/20` : '—'}
          icon={ClipboardList}
        />
        <StatCard title="Absences" value={ctx.absences.length} icon={UserX} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Dernières notes</CardTitle>
          </CardHeader>
          <CardContent>
            {ctx.grades.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucune note.</p>
            ) : (
              <ul className="space-y-3">
                {ctx.grades.slice(0, 5).map((g) => (
                  <li
                    key={g.id}
                    className="flex items-center justify-between rounded-xl border border-border px-4 py-3 text-sm"
                  >
                    <span>
                      {g.subjectName} · {g.score}/20
                    </span>
                    <span className="text-muted-foreground">{formatShortDate(g.date)}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Absences récentes</CardTitle>
          </CardHeader>
          <CardContent>
            {ctx.absences.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucune absence.</p>
            ) : (
              <ul className="space-y-3">
                {ctx.absences.slice(0, 5).map((a) => (
                  <li
                    key={a.id}
                    className="flex items-center justify-between rounded-xl border border-border px-4 py-3 text-sm"
                  >
                    <span className="capitalize">
                      {a.status} · {a.reason}
                    </span>
                    <span className="text-muted-foreground">{formatShortDate(a.date)}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
