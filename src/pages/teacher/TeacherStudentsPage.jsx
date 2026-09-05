import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { classService } from '@/services/classService'
import { studentService } from '@/services/studentService'
import { PageHeader } from '@/components/common/PageHeader'
import { DataTable } from '@/components/common/DataTable'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { useDebounce } from '@/hooks/useDebounce'
import { usePagination } from '@/hooks/usePagination'
import { STUDENT_STATUS_LABELS } from '@/utils/constants'
import { getInitials } from '@/utils/format'

export default function TeacherStudentsPage() {
  const { user } = useAuth()
  const [students, setStudents] = useState([])
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search)

  useEffect(() => {
    async function load() {
      try {
        const teacherId = user?.teacherId
        if (!teacherId) {
          setLoading(false)
          return
        }
        const myClasses = await classService.getByTeacherId(teacherId)
        const classIds = myClasses.map((c) => c.id)
        const myStudents = await studentService.getByClassIds(classIds)
        setClasses(myClasses)
        setStudents(myStudents)
        setLoading(false)
      } catch (e) {
        console.error('load error:', e)
        setLoading(false)
      }
    }
    load()
  }, [user])

  const classMap = useMemo(() => Object.fromEntries(classes.map((c) => [c.id, c.name])), [classes])

  const filtered = useMemo(() => {
    const q = debouncedSearch.toLowerCase()
    return students.filter(
      (s) =>
        !q ||
        s.firstName.toLowerCase().includes(q) ||
        s.lastName.toLowerCase().includes(q) ||
        s.matricule.toLowerCase().includes(q)
    )
  }, [students, debouncedSearch])

  const { page, setPage, totalPages, paginatedItems, total } = usePagination(filtered)

  if (loading) return <LoadingSpinner />

  const columns = [
    {
      key: 'photo',
      header: 'Photo',
      render: (row) => (
        <Avatar className="h-9 w-9">
          <AvatarImage src={row.photo} />
          <AvatarFallback>{getInitials(row.firstName, row.lastName)}</AvatarFallback>
        </Avatar>
      ),
    },
    { key: 'matricule', header: 'Matricule' },
    { key: 'lastName', header: 'Nom' },
    { key: 'firstName', header: 'Prénom' },
    { key: 'class', header: 'Classe', render: (row) => classMap[row.classId] || '—' },
    { key: 'email', header: 'Email', cellClassName: 'max-w-[180px] truncate' },
    {
      key: 'status',
      header: 'Statut',
      render: (row) => <Badge variant="success">{STUDENT_STATUS_LABELS[row.status]}</Badge>,
    },
  ]

  return (
    <div>
      <PageHeader title="Mes élèves" description="Élèves de vos classes" />
      <DataTable
        columns={columns}
        data={paginatedItems}
        search={search}
        onSearchChange={setSearch}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        total={total}
      />
    </div>
  )
}
