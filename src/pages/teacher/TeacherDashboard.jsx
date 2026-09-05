import { useEffect, useState } from 'react'
import { ClipboardList, School, Users } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { classService } from '@/services/classService'
import { studentService } from '@/services/studentService'
import { gradeService } from '@/services/gradeService'
import { academicConfigService } from '@/services/academicConfigService'
import { getActivePeriod, isInPeriod } from '@/utils/academic'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/common/StatCard'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatShortDate } from '@/utils/format'

export default function TeacherDashboard() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({ classes: 0, students: 0, gradesThisPeriod: 0, periodLabel: '' })
  const [recentGrades, setRecentGrades] = useState([])

  useEffect(() => {
    async function load() {
      try {
        const teacherId = user?.teacherId
        if (!teacherId) {
          setLoading(false)
          return
        }
        const classes = await classService.getByTeacherId(teacherId)
        const classIds = classes.map((c) => c.id)
        const students = await studentService.getByClassIds(classIds)
        const [grades, config] = await Promise.all([
          gradeService.getByTeacherId(teacherId),
          academicConfigService.getConfig(),
        ])
        const period = getActivePeriod(config.periods || [])
        const gradesThisPeriod = grades.filter((g) => isInPeriod(g.date, period)).length

        setStats({
          classes: classes.length,
          students: students.length,
          gradesThisPeriod,
          periodLabel: period?.label || '',
        })
        setRecentGrades(
          [...grades]
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, 5)
        )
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
      <PageHeader
        title="Dashboard Enseignant"
        description={`Bienvenue, ${user?.firstName}`}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard title="Mes classes" value={stats.classes} icon={School} />
        <StatCard title="Mes élèves" value={stats.students} icon={Users} />
        <StatCard
          title={`Notes — ${stats.periodLabel || 'période'}`}
          value={stats.gradesThisPeriod}
          icon={ClipboardList}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Activité récente</CardTitle>
        </CardHeader>
        <CardContent>
          {recentGrades.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucune note récente.</p>
          ) : (
            <ul className="space-y-3">
              {recentGrades.map((g) => (
                <li key={g.id} className="flex items-center justify-between rounded-xl border border-border px-4 py-3 text-sm">
                  <span>
                    Note {g.score}/20 · {g.type} · {g.subjectId}
                  </span>
                  <span className="text-muted-foreground">{formatShortDate(g.date)}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
