import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { bulletinService } from '@/services/bulletinService'
import { portalService } from '@/services/portalService'
import { PageHeader } from '@/components/common/PageHeader'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { ChildSelector } from '@/components/parent/ChildSelector'
import { BulletinActions } from '@/components/bulletin/BulletinActions'
import { BulletinPeriodSelect } from '@/components/bulletin/BulletinPeriodSelect'
import { BulletinView } from '@/components/bulletin/BulletinView'

export default function ParentBulletinsPage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [children, setChildren] = useState([])
  const [selectedId, setSelectedId] = useState('')
  const [periods, setPeriods] = useState([])
  const [periodMode, setPeriodMode] = useState('semestre')
  const [periodId, setPeriodId] = useState('')
  const [bulletin, setBulletin] = useState(null)
  const [loadingBulletin, setLoadingBulletin] = useState(false)

  useEffect(() => {
    async function load() {
      try {
        const [kids, config] = await Promise.all([
          portalService.getChildren(user?.studentIds || []),
          bulletinService.getConfig(),
        ])
        setChildren(kids)
        setSelectedId(kids[0]?.id || '')
        setPeriods(config.periods || [])
        setPeriodMode(config.periodMode)
        setPeriodId(config.periods?.[0]?.id || '')
        setLoading(false)
      } catch (e) {
        console.error('load error:', e)
        setLoading(false)
      }
    }
    load()
  }, [user])

  useEffect(() => {
    if (!selectedId || !periodId) {
      setBulletin(null)
      return
    }
    let cancelled = false
    setLoadingBulletin(true)
    bulletinService
      .getBulletin(selectedId, periodId)
      .then((data) => {
        if (!cancelled) setBulletin(data)
      })
      .finally(() => {
        if (!cancelled) setLoadingBulletin(false)
      })
    return () => {
      cancelled = true
    }
  }, [selectedId, periodId])

  if (loading) return <LoadingSpinner />

  return (
    <div>
      <div className="print:hidden">
        <PageHeader
          title="Bulletins"
          description="Consultez et téléchargez les bulletins de notes"
          actions={
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <ChildSelector
                students={children}
                value={selectedId}
                onChange={setSelectedId}
              />
              <BulletinPeriodSelect
                periods={periods}
                value={periodId}
                onChange={setPeriodId}
                periodMode={periodMode}
              />
              <BulletinActions disabled={!bulletin || loadingBulletin} />
            </div>
          }
        />
      </div>

      {loadingBulletin ? (
        <LoadingSpinner />
      ) : (
        <BulletinView bulletin={bulletin} />
      )}
    </div>
  )
}
