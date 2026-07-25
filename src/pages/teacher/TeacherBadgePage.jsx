import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { badgeService } from '@/services/badgeService'
import { PageHeader } from '@/components/common/PageHeader'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { BadgeActions } from '@/components/badge/BadgeActions'
import { IdBadgeCard } from '@/components/badge/IdBadgeCard'

export default function TeacherBadgePage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [badge, setBadge] = useState(null)

  useEffect(() => {
    async function load() {
      if (!user?.teacherId) {
        setLoading(false)
        return
      }
      const data = await badgeService.getTeacherBadge(user.teacherId)
      setBadge(data)
      setLoading(false)
    }
    load()
  }, [user])

  if (loading) return <LoadingSpinner />

  if (!user?.teacherId) {
    return <p className="text-muted-foreground">Aucun profil enseignant lié.</p>
  }

  return (
    <div>
      <div className="print:hidden">
        <PageHeader
          title="Mon badge"
          description="Carte professionnelle avec QR code"
          actions={<BadgeActions disabled={!badge} />}
        />
      </div>
      <IdBadgeCard badge={badge} />
    </div>
  )
}
