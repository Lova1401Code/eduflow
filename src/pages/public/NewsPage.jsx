import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { publicService } from '@/services/publicService'
import { Badge } from '@/components/ui/badge'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { formatDate } from '@/utils/format'

export default function NewsPage() {
  const [news, setNews] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    publicService.getNews().then((data) => {
      setNews([...data].sort((a, b) => new Date(b.date) - new Date(a.date)))
      setLoading(false)
    })
  }, [])

  if (loading) return <LoadingSpinner className="min-h-[50vh]" />

  return (
    <div>
      <section className="bg-slate-900 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold">Actualités</h1>
          <p className="mt-3 text-slate-300">Toute l&apos;actualité d&apos;EduFlow Academy</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {news.map((article, i) => (
            <motion.div key={article.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Link
                to={`/actualites/${article.slug}`}
                className="group block overflow-hidden rounded-xl border border-border bg-white shadow-sm transition hover:shadow-md"
              >
                <img src={article.image} alt={article.title} className="h-48 w-full object-cover" />
                <div className="p-5">
                  <div className="mb-2 flex items-center gap-2">
                    <Badge variant="secondary">{article.category}</Badge>
                    <span className="text-xs text-muted-foreground">{formatDate(article.date)}</span>
                  </div>
                  <h2 className="font-semibold group-hover:text-primary">{article.title}</h2>
                  <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{article.excerpt}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  )
}
