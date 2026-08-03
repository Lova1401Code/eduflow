import { useEffect, useState } from 'react'
import { CalendarDays, FileText, ShieldCheck, UserRound } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { disciplineService, DISCIPLINE_TARGET_LABELS } from '@/services/disciplineService'
import { PageHeader } from '@/components/common/PageHeader'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { formatShortDate } from '@/utils/format'

const TARGET_BADGE_VARIANT = {
  students: 'warning',
  teachers: 'secondary',
  all: 'success',
}

const SUBTITLES = {
  parent: "Règles de discipline de l'école communiquées aux parents",
  student: 'Règles de discipline que chaque élève doit respecter',
  teacher: "Règles de discipline de l'école à appliquer avec les élèves",
}

export default function DisciplinePage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState([])

  useEffect(() => {
    let mounted = true
    async function load() {
      if (!user?.role) {
        setLoading(false)
        return
      }
      const list = await disciplineService.getByRole(user.role)
      if (mounted) setItems(list)
      setLoading(false)
    }
    load()
    return () => {
      mounted = false
    }
  }, [user])

  if (loading) return <LoadingSpinner />

  return (
    <div>
      <PageHeader
        title="Règles & Discipline"
        description={SUBTITLES[user?.role] || "Règles de discipline de l'école"}
      />

      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucune règle de discipline publiée pour le moment.</p>
      ) : (
        <div className="space-y-3">
          {items.map((d) => (
            <Card key={d.id} className="border-0 shadow-sm">
              <CardContent className="p-5">
                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  <h3 className="font-semibold text-slate-900">{d.title}</h3>
                  <Badge variant="secondary">{d.category}</Badge>
                  <Badge variant={TARGET_BADGE_VARIANT[d.target]} className="gap-1">
                    <UserRound className="h-3 w-3" />
                    {DISCIPLINE_TARGET_LABELS[d.target]}
                  </Badge>
                </div>
                <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{d.description}</p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <FileText className="h-3.5 w-3.5" />
                    {d.author}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="h-3.5 w-3.5" />
                    Publié le {formatShortDate(d.date)}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
