import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { portalService } from '@/services/portalService'
import { PageHeader } from '@/components/common/PageHeader'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { ChildSelector } from '@/components/parent/ChildSelector'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatShortDate } from '@/utils/format'
import { GRADE_TYPE_LABELS } from '@/utils/constants'

export default function ParentGradesPage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [children, setChildren] = useState([])
  const [selectedId, setSelectedId] = useState('')
  const [grades, setGrades] = useState([])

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
      setGrades([])
      return
    }
    let cancelled = false
    portalService.getChildGrades(selectedId).then((list) => {
      if (!cancelled) setGrades(list)
    })
    return () => {
      cancelled = true
    }
  }, [selectedId])

  if (loading) return <LoadingSpinner />

  return (
    <div>
      <PageHeader
        title="Notes"
        description="Consultez les notes de vos enfants"
        actions={
          <ChildSelector
            students={children}
            value={selectedId}
            onChange={setSelectedId}
          />
        }
      />

      {grades.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucune note pour cet élève.</p>
      ) : (
        <div className="space-y-3">
          {grades.map((g) => (
            <Card key={g.id} className="border-0 shadow-sm">
              <CardContent className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <span className="font-medium">{g.subjectName}</span>
                    <Badge variant="outline">
                      {GRADE_TYPE_LABELS[g.type] || g.type}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{formatShortDate(g.date)}</p>
                </div>
                <p className="text-lg font-semibold tabular-nums">{g.score}/20</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
