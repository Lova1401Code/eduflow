import { useEffect, useState } from 'react'
import { ClipboardList, UserX, Users } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { portalService } from '@/services/portalService'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/common/StatCard'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatShortDate } from '@/utils/format'

export default function ParentDashboard() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState(null)

  useEffect(() => {
    async function load() {
      try {
        const ids = user?.studentIds || []
        const result = await portalService.getParentDashboard(ids)
        setData(result)
        setLoading(false)
      } catch (e) {
        console.error('load error:', e)
        setLoading(false)
      }
    }
    load()
  }, [user])

  if (loading) return <LoadingSpinner />
  if (!data) return null

  return (
    <div>
      <PageHeader
        title="Dashboard Parent"
        description={`Bienvenue, ${user?.firstName}`}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard title="Enfants suivis" value={data.childrenCount} icon={Users} />
        <StatCard title="Absences / retards" value={data.absencesCount} icon={UserX} />
        <StatCard
          title="Moyenne récente"
          value={data.average != null ? `${data.average}/20` : '—'}
          icon={ClipboardList}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Mes enfants</CardTitle>
          </CardHeader>
          <CardContent>
            {data.children.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucun enfant lié au compte.</p>
            ) : (
              <ul className="space-y-3">
                {data.children.map((child) => (
                  <li
                    key={child.id}
                    className="flex items-center justify-between rounded-xl border border-border px-4 py-3 text-sm"
                  >
                    <span className="font-medium">
                      {child.firstName} {child.lastName}
                    </span>
                    <span className="text-muted-foreground">{child.matricule}</span>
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
            {data.recentAbsences.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucune absence récente.</p>
            ) : (
              <ul className="space-y-3">
                {data.recentAbsences.map((a) => (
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
