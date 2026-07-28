import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { portalService } from '@/services/portalService'
import { PageHeader } from '@/components/common/PageHeader'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { ChildSelector } from '@/components/parent/ChildSelector'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ABSENCE_STATUS_LABELS } from '@/utils/constants'
import { formatShortDate } from '@/utils/format'

const STATUS_LABELS = ABSENCE_STATUS_LABELS

export default function ParentAbsencesPage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [children, setChildren] = useState([])
  const [selectedId, setSelectedId] = useState('')
  const [absences, setAbsences] = useState([])

  useEffect(() => {
    async function loadChildren() {
      const ids = user?.studentIds || []
      const list = await portalService.getChildren(ids)
      setChildren(list)
      setSelectedId(list[0]?.id || '')
      setLoading(false)
    }
    loadChildren()
  }, [user])

  useEffect(() => {
    if (!selectedId) {
      setAbsences([])
      return
    }
    let cancelled = false
    portalService.getChildAbsences(selectedId).then((list) => {
      if (!cancelled) setAbsences(list)
    })
    return () => {
      cancelled = true
    }
  }, [selectedId])

  if (loading) return <LoadingSpinner />

  return (
    <div>
      <PageHeader
        title="Absences"
        description="Suivi des absences et retards"
        actions={
          <ChildSelector
            students={children}
            value={selectedId}
            onChange={setSelectedId}
          />
        }
      />

      {absences.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucune absence pour cet élève.</p>
      ) : (
        <div className="space-y-3">
          {absences.map((a) => (
            <Card key={a.id} className="border-0 shadow-sm">
              <CardContent className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <Badge variant={a.status === 'absent' ? 'danger' : 'warning'}>
                      {STATUS_LABELS[a.status] || a.status}
                    </Badge>
                    <Badge variant={a.justified ? 'secondary' : 'outline'}>
                      {a.justified ? 'Justifié' : 'Non justifié'}
                    </Badge>
                  </div>
                  {a.subjectName && (
                    <p className="text-sm font-medium">{a.subjectName}</p>
                  )}
                  <p className="text-sm text-muted-foreground">{a.reason || a.justification || ''}</p>
                  {a.startTime && (
                    <p className="text-xs text-muted-foreground">{a.startTime} – {a.endTime}</p>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{formatShortDate(a.date)}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
