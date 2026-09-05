import { useEffect, useState } from 'react'
import { BookOpen, GraduationCap, School, Users, UserPlus, ClipboardList, Wallet, UserX, FileCheck2 } from 'lucide-react'
import { studentService } from '@/services/studentService'
import { teacherService } from '@/services/teacherService'
import { classService } from '@/services/classService'
import { subjectService } from '@/services/subjectService'
import { gradeService } from '@/services/gradeService'
import { paymentService } from '@/services/paymentService'
import { absenceService } from '@/services/absenceService'
import { admissionService } from '@/services/admissionService'
import { publicService } from '@/services/publicService'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/common/StatCard'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { EnrollmentChart, LevelBarChart, GenderPieChart } from '@/components/charts/DashboardCharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { timeAgo } from '@/utils/format'

const activityIcons = {
  student: UserPlus,
  grade: ClipboardList,
  teacher: GraduationCap,
  payment: Wallet,
  absence: UserX,
  admission: FileCheck2,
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
      gradeService.getAll(),
      paymentService.getAll(),
      absenceService.getAll(),
      admissionService.getAll(),
      publicService.getDashboardStats(),
    ]).then(
      ([students, teachers, classes, subjects, grades, payments, absences, admissions, dashboardStats]) => {
        const boys = students.filter((s) => s.gender === 'M').length
        const girls = students.filter((s) => s.gender === 'F').length
        const byLevel = classes.map((c) => ({
          level: c.name,
          count: students.filter((s) => s.classId === c.id).length,
        }))
        const subjectMap = Object.fromEntries(subjects.map((s) => [s.id, s.name]))
        const studentMap = Object.fromEntries(students.map((s) => [s.id, `${s.firstName} ${s.lastName}`]))

        const activity = [
          ...students.map((s) => ({
            id: `stu-${s.id}`,
            type: 'student',
            text: `Nouvel élève inscrit : ${s.firstName} ${s.lastName}`,
            ts: s.createdAt || s.enrolledAt,
          })),
          ...grades.map((g) => ({
            id: `grade-${g.id}`,
            type: 'grade',
            text: `Nouvelle note : ${subjectMap[g.subjectId] || '—'} — ${g.score}/20`,
            ts: g.createdAt || g.date,
          })),
          ...payments.map((p) => ({
            id: `pay-${p.id}`,
            type: 'payment',
            text: `Paiement écolage : ${Number(p.amount || 0).toLocaleString('fr-FR')} Ar`,
            ts: p.createdAt || p.date,
          })),
          ...absences.map((a) => ({
            id: `abs-${a.id}`,
            type: 'absence',
            text: `Absence relevée : ${studentMap[a.studentId] || '—'}`,
            ts: a.createdAt || a.date,
          })),
          ...admissions.map((a) => ({
            id: `adm-${a.id}`,
            type: 'admission',
            text: `Demande d'inscription : ${a.firstName} ${a.lastName}`,
            ts: a.createdAt,
          })),
        ]
          .filter((item) => item.ts)
          .sort((a, b) => String(b.ts).localeCompare(String(a.ts)))
          .slice(0, 6)
          .map(({ ts, ...item }) => ({ ...item, time: timeAgo(ts) }))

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
          recentActivity: activity.map((item) => ({ ...item, time: timeAgo(item.createdAt) })),
        })
        setLoading(false)
      }
    ).catch(() => {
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
