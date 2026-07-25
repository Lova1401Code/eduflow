import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { homeworkService } from '@/services/homeworkService'
import { portalService } from '@/services/portalService'
import { classService } from '@/services/classService'
import { subjectService } from '@/services/subjectService'
import { PageHeader } from '@/components/common/PageHeader'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { ChildSelector } from '@/components/parent/ChildSelector'
import { HomeworkList } from '@/components/homework/HomeworkList'

export default function ParentHomeworkPage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [children, setChildren] = useState([])
  const [selectedId, setSelectedId] = useState('')
  const [homeworks, setHomeworks] = useState([])
  const [classNames, setClassNames] = useState({})
  const [subjectNames, setSubjectNames] = useState({})
  const [loadingList, setLoadingList] = useState(false)

  useEffect(() => {
    async function loadChildren() {
      const kids = await portalService.getChildren(user?.studentIds || [])
      const subjects = await subjectService.getAll()
      setChildren(kids)
      setSelectedId(kids[0]?.id || '')
      setSubjectNames(Object.fromEntries(subjects.map((s) => [s.id, s.name])))
      setLoading(false)
    }
    loadChildren()
  }, [user])

  useEffect(() => {
    if (!selectedId) {
      setHomeworks([])
      return
    }
    const child = children.find((c) => c.id === selectedId)
    if (!child?.classId) return

    let cancelled = false
    setLoadingList(true)
    Promise.all([
      homeworkService.getByClassId(child.classId),
      classService.getById(child.classId),
    ]).then(([list, klass]) => {
      if (cancelled) return
      setHomeworks(list)
      setClassNames({ [klass.id]: klass.name })
      setLoadingList(false)
    })
    return () => {
      cancelled = true
    }
  }, [selectedId, children])

  if (loading) return <LoadingSpinner />

  return (
    <div>
      <PageHeader
        title="Devoirs"
        description="Consultez les devoirs à la maison de vos enfants"
        actions={
          <ChildSelector
            students={children}
            value={selectedId}
            onChange={setSelectedId}
          />
        }
      />

      {loadingList ? (
        <LoadingSpinner />
      ) : (
        <HomeworkList
          items={homeworks}
          classNames={classNames}
          subjectNames={subjectNames}
          emptyMessage="Aucun devoir pour cet élève."
        />
      )}
    </div>
  )
}
