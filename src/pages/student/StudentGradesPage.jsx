import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { portalService } from '@/services/portalService'
import { PageHeader } from '@/components/common/PageHeader'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatShortDate } from '@/utils/format'
import { GRADE_TYPE_LABELS } from '@/utils/constants'

export default function StudentGradesPage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [grades, setGrades] = useState([])

  useEffect(() => {
    async function load() {
      if (!user?.studentId) {
        setLoading(false)
        return
      }
      try {
        const list = await portalService.getChildGrades(user.studentId)
        setGrades(list)
        setLoading(false)
      } catch (e) {
        console.error('load error:', e)
        setLoading(false)
      }
    }
    load()
  }, [user])

  if (loading) return <LoadingSpinner />

  return (
    <div>
      <PageHeader title="Mes notes" description="Relevé de vos évaluations" />

      {grades.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucune note disponible.</p>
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
