import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { bulletinService } from '@/services/bulletinService'
import { PageHeader } from '@/components/common/PageHeader'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { BulletinActions } from '@/components/bulletin/BulletinActions'
import { BulletinPeriodSelect } from '@/components/bulletin/BulletinPeriodSelect'
import { BulletinView } from '@/components/bulletin/BulletinView'

export default function StudentBulletinsPage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [periods, setPeriods] = useState([])
  const [periodMode, setPeriodMode] = useState('semestre')
  const [periodId, setPeriodId] = useState('')
  const [bulletin, setBulletin] = useState(null)
  const [loadingBulletin, setLoadingBulletin] = useState(false)

  useEffect(() => {
    async function load() {
      const config = await bulletinService.getConfig()
      setPeriods(config.periods || [])
      setPeriodMode(config.periodMode)
      setPeriodId(config.periods?.[0]?.id || '')
      setLoading(false)
    }
    load()
  }, [])

  useEffect(() => {
    if (!user?.studentId || !periodId) {
      setBulletin(null)
      return
    }
    let cancelled = false
    setLoadingBulletin(true)
    bulletinService
      .getBulletin(user.studentId, periodId)
      .then((data) => {
        if (!cancelled) setBulletin(data)
      })
      .finally(() => {
        if (!cancelled) setLoadingBulletin(false)
      })
    return () => {
      cancelled = true
    }
  }, [user, periodId])

  if (loading) return <LoadingSpinner />

  if (!user?.studentId) {
    return <p className="text-muted-foreground">Aucun profil élève lié.</p>
  }

  return (
    <div>
      <div className="print:hidden">
        <PageHeader
          title="Mes bulletins"
          description="Consultez et téléchargez votre bulletin de notes"
          actions={
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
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
