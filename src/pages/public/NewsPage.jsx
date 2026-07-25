import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { publicService } from '@/services/publicService'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { formatDate } from '@/utils/format'

const CATEGORIES = [
  'Tous',
  'Actualités',
  'Événements',
  'Communiqués',
  'Résultats',
  'Concours',
  'Sorties pédagogiques',
]

export default function NewsPage() {
  const [news, setNews] = useState([])
  const [filter, setFilter] = useState('Tous')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    publicService.getNews().then((data) => {
      setNews([...data].sort((a, b) => new Date(b.date) - new Date(a.date)))
      setLoading(false)
    })
  }, [])

  const filtered = useMemo(() => {
    if (filter === 'Tous') return news
    return news.filter((n) => n.category === filter)
  }, [news, filter])

  if (loading) return <LoadingSpinner className="min-h-[50vh]" />

  return (
    <div>
      <section className="bg-slate-900 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold">Actualités</h1>
          <p className="mt-3 text-slate-300">La vie de l&apos;École Privée EduFlow</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <Button
              key={cat}
              size="sm"
              variant={filter === cat ? 'default' : 'outline'}
              onClick={() => setFilter(cat)}
            >
              {cat}
            </Button>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((article, i) => (
            <motion.div
              key={article.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <Link
                to={`/actualites/${article.slug}`}
                className="group block overflow-hidden rounded-xl border border-border bg-white shadow-sm transition hover:shadow-md"
              >
                <img src={article.image} alt={article.title} className="h-48 w-full object-cover" />
                <div className="p-5">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">{article.category}</Badge>
                    <span className="text-xs text-muted-foreground">{formatDate(article.date)}</span>
                  </div>
                  <h2 className="font-semibold group-hover:text-primary">{article.title}</h2>
                  <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{article.excerpt}</p>
                  <p className="mt-3 text-xs text-muted-foreground">Par {article.author}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="py-16 text-center text-muted-foreground">Aucun article dans cette catégorie.</p>
        )}
      </section>
    </div>
  )
}
