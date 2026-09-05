import { useCallback, useEffect, useMemo, useState } from 'react'
import { Mail, MessageSquare, Send } from 'lucide-react'
import { deliveryService } from '@/services/deliveryService'
import { PageHeader } from '@/components/common/PageHeader'
import { DataTable } from '@/components/common/DataTable'
import { StatCard } from '@/components/common/StatCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useDebounce } from '@/hooks/useDebounce'
import { usePagination } from '@/hooks/usePagination'
import { formatShortDate } from '@/utils/format'

const CHANNEL_LABELS = { email: 'Email', sms: 'SMS' }

export default function CommunicationsPage() {
  const [items, setItems] = useState([])
  const [stats, setStats] = useState({ total: 0, email: 0, sms: 0 })
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [channelFilter, setChannelFilter] = useState('all')
  const [detailTarget, setDetailTarget] = useState(null)

  const debouncedSearch = useDebounce(search)

  const load = useCallback(async () => {
    try {
      setLoading(true)
      const [list, s] = await Promise.all([deliveryService.getAll(), deliveryService.getStats()])
      setItems(list)
      setStats(s)
      setLoading(false)
    } catch (e) {
      console.error('load error:', e)
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const filtered = useMemo(() => {
    const q = debouncedSearch.toLowerCase()
    return items.filter((i) => {
      const matchSearch =
        !q ||
        (i.to || '').toLowerCase().includes(q) ||
        (i.subject || '').toLowerCase().includes(q) ||
        (i.body || '').toLowerCase().includes(q)
      const matchChannel = channelFilter === 'all' || i.channel === channelFilter
      return matchSearch && matchChannel
    })
  }, [items, debouncedSearch, channelFilter])

  const { page, setPage, totalPages, paginatedItems, total } = usePagination(filtered)

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, channelFilter, setPage])

  const columns = [
    {
      key: 'channel',
      header: 'Canal',
      render: (row) => (
        <Badge variant={row.channel === 'email' ? 'secondary' : 'outline'}>
          {CHANNEL_LABELS[row.channel] || row.channel}
        </Badge>
      ),
    },
    { key: 'to', header: 'Destinataire', cellClassName: 'max-w-[200px] truncate' },
    { key: 'subject', header: 'Objet', render: (row) => row.subject || <span className="text-muted-foreground">SMS</span> },
    { key: 'body', header: 'Contenu', cellClassName: 'max-w-[280px] truncate', render: (row) => row.body || '—' },
    { key: 'status', header: 'Statut', render: () => <Badge variant="success">Envoyé</Badge> },
    { key: 'date', header: 'Date', render: (row) => formatShortDate(row.createdAt) },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <Button size="sm" variant="ghost" onClick={() => setDetailTarget(row)}>Voir</Button>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Communications"
        description="Journal simulé des emails et SMS envoyés (à la place d'un vrai prestataire)"
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard title="Total envois" value={stats.total} icon={Send} />
        <StatCard title="Emails" value={stats.email} icon={Mail} />
        <StatCard title="SMS" value={stats.sms} icon={MessageSquare} />
      </div>

      <DataTable
        columns={columns}
        data={paginatedItems}
        loading={loading}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Destinataire, objet, contenu..."
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        total={total}
        filters={
          <Select value={channelFilter} onValueChange={setChannelFilter}>
            <SelectTrigger className="w-full sm:w-[140px]">
              <SelectValue placeholder="Canal" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous canaux</SelectItem>
              <SelectItem value="email">Email</SelectItem>
              <SelectItem value="sms">SMS</SelectItem>
            </SelectContent>
          </Select>
        }
      />

      <Dialog open={Boolean(detailTarget)} onOpenChange={(open) => !open && setDetailTarget(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {detailTarget ? CHANNEL_LABELS[detailTarget.channel] : ''} — {detailTarget?.to}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            {detailTarget?.subject && (
              <div>
                <p className="text-xs font-semibold uppercase text-muted-foreground">Objet</p>
                <p className="font-medium">{detailTarget.subject}</p>
              </div>
            )}
            <div>
              <p className="text-xs font-semibold uppercase text-muted-foreground">Contenu</p>
              <p className="whitespace-pre-wrap rounded-xl bg-muted/50 p-3">{detailTarget?.body}</p>
            </div>
            <p className="text-xs text-muted-foreground">
              Envoyé le {detailTarget ? formatShortDate(detailTarget.createdAt) : ''} ·{' '}
              {detailTarget?.status}
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
