import { useEffect, useState } from 'react'
import { BookOpen, GraduationCap, School, Users, UserPlus, ClipboardList } from 'lucide-react'
import { studentService } from '@/services/studentService'
import { teacherService } from '@/services/teacherService'
import { classService } from '@/services/classService'
import { subjectService } from '@/services/subjectService'
import { publicService } from '@/services/publicService'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/common/StatCard'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { EnrollmentChart, LevelBarChart, GenderPieChart } from '@/components/charts/DashboardCharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const activityIcons = {
  student: UserPlus,
  grade: ClipboardList,
  teacher: GraduationCap,
}

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true)
  const [counts, setCounts] = useState({ students: 0, teachers: 0, classes: 0, subjects: 0 })
  const [stats, setStats] = useState(null)

  useEffect(() => {
    Promise.all([
      studentService.getAll(),
      teacherService.getAll(),
      classService.getAll(),
      subjectService.getAll(),
      publicService.getDashboardStats(),
    ]).then(([students, teachers, classes, subjects, dashboardStats]) => {
      const boys = students.filter((s) => s.gender === 'M').length
      const girls = students.filter((s) => s.gender === 'F').length
      const byLevel = classes.map((c) => ({
        level: c.name,
        count: students.filter((s) => s.classId === c.id).length,
      }))
      setCounts({
        students: students.length,
        teachers: teachers.length,
        classes: classes.length,
        subjects: subjects.length,
      })
      setStats({
        ...dashboardStats,
        gender: [
          { name: 'Garçons', value: boys, fill: '#4f46e5' },
          { name: 'Filles', value: girls, fill: '#a78bfa' },
        ],
        byLevel,
      })
      setLoading(false)
    })
  }, [])

  if (loading) return <LoadingSpinner />

  return (
    <div>
      <PageHeader
        title="Dashboard Administration"
        description="Vue d'ensemble de votre établissement"
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total élèves" value={counts.students} icon={Users} trend="+12 ce mois" />
        <StatCard title="Total enseignants" value={counts.teachers} icon={GraduationCap} />
        <StatCard title="Total classes" value={counts.classes} icon={School} />
        <StatCard title="Total matières" value={counts.subjects} icon={BookOpen} />
      </div>

      <div className="mb-6 grid gap-6 xl:grid-cols-2">
        <EnrollmentChart data={stats.enrollments} />
        <LevelBarChart data={stats.byLevel} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <GenderPieChart data={stats.gender} />
        <Card>
          <CardHeader>
            <CardTitle>Activité récente</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-4">
              {stats.recentActivity.map((item) => {
                const Icon = activityIcons[item.type] || ClipboardList
                return (
                  <li key={item.id} className="flex gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{item.text}</p>
                      <p className="text-xs text-muted-foreground">{item.time}</p>
                    </div>
                  </li>
                )
              })}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
