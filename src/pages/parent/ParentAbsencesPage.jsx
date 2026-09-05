import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { portalService } from '@/services/portalService'
import { PageHeader } from '@/components/common/PageHeader'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { JustifyAbsenceDialog } from '@/components/common/JustifyAbsenceDialog'
import { ChildSelector } from '@/components/parent/ChildSelector'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ABSENCE_STATUS_LABELS, JUSTIFICATION_STATUSES } from '@/utils/constants'
import { formatShortDate } from '@/utils/format'

const STATUS_LABELS = ABSENCE_STATUS_LABELS

export default function ParentAbsencesPage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [children, setChildren] = useState([])
  const [selectedId, setSelectedId] = useState('')
  const [absences, setAbsences] = useState([])
  const [justifyTarget, setJustifyTarget] = useState(null)

  useEffect(() => {
    async function loadChildren() {
      try {
        const ids = user?.studentIds || []
        const list = await portalService.getChildren(ids)
        setChildren(list)
        setSelectedId(list[0]?.id || '')
        setLoading(false)
      } catch (e) {
        console.error('load error:', e)
        setLoading(false)
      }
    }
    loadChildren()
  }, [user])

  useEffect(() => {
    if (!selectedId) {
      setAbsences([])
      return
    }
    let cancelled = false
    const load = () => portalService.getChildAbsences(selectedId).then((list) => {
      if (!cancelled) setAbsences(list)
    })
    load()
    return () => {
      cancelled = true
    }
  }, [selectedId])

  if (loading) return <LoadingSpinner />

  const justificationBadge = (a) => {
    if (a.justified) return <Badge variant="success">Justifiée</Badge>
    if (a.justificationStatus === JUSTIFICATION_STATUSES.PENDING) {
      return <Badge variant="warning">En attente de validation</Badge>
    }
    if (a.justificationStatus === JUSTIFICATION_STATUSES.REFUSED) {
      return <Badge variant="danger">Refusée</Badge>
    }
    return <Badge variant="outline">Non justifiée</Badge>
  }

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
                    {justificationBadge(a)}
                  </div>
                  {a.subjectName && (
                    <p className="text-sm font-medium">{a.subjectName}</p>
                  )}
                  <p className="text-sm text-muted-foreground">{a.reason || a.justification || ''}</p>
                  {a.startTime && (
                    <p className="text-xs text-muted-foreground">{a.startTime} – {a.endTime}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <p className="text-sm text-muted-foreground">{formatShortDate(a.date)}</p>
                  {!a.justified && a.justificationStatus !== JUSTIFICATION_STATUSES.PENDING && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setJustifyTarget(a)}
                    >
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
        onDone={() => portalService.getChildAbsences(selectedId).then(setAbsences)}
      />
    </div>
  )
}
