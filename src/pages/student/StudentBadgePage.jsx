import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { badgeService } from '@/services/badgeService'
import { PageHeader } from '@/components/common/PageHeader'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { BadgeActions } from '@/components/badge/BadgeActions'
import { IdBadgeCard } from '@/components/badge/IdBadgeCard'

export default function StudentBadgePage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [badge, setBadge] = useState(null)

  useEffect(() => {
    async function load() {
      if (!user?.studentId) {
        setLoading(false)
        return
      }
      const data = await badgeService.getStudentBadge(user.studentId)
      setBadge(data)
      setLoading(false)
    }
    load()
  }, [user])

  if (loading) return <LoadingSpinner />

  if (!user?.studentId) {
    return <p className="text-muted-foreground">Aucun profil élève lié.</p>
  }

  return (
    <div>
      <div className="print:hidden">
        <PageHeader
          title="Mon badge"
          description="Carte d'identité scolaire avec QR code"
          actions={<BadgeActions disabled={!badge} />}
        />
      </div>
      <IdBadgeCard badge={badge} />
    </div>
  )
}
