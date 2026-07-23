import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { publicService } from '@/services/publicService'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { formatDate } from '@/utils/format'

export default function NewsDetailPage() {
  const { slug } = useParams()
  const [article, setArticle] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    publicService
      .getNewsBySlug(slug)
      .then(setArticle)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) return <LoadingSpinner className="min-h-[50vh]" />
  if (error || !article) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-muted-foreground">{error || 'Article introuvable'}</p>
        <Button asChild className="mt-4" variant="outline">
          <Link to="/actualites">Retour aux actualités</Link>
        </Button>
      </div>
    )
  }

  return (
    <article>
      <div className="relative h-72 sm:h-96">
        <img src={article.image} alt={article.title} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 mx-auto max-w-3xl px-4 pb-8 text-white sm:px-6">
          <Badge className="mb-3 bg-white/20 text-white hover:bg-white/20">{article.category}</Badge>
          <h1 className="text-3xl font-bold sm:text-4xl">{article.title}</h1>
          <p className="mt-2 text-sm text-slate-200">
            {formatDate(article.date)} · {article.author}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Button asChild variant="ghost" className="mb-6 -ml-2">
          <Link to="/actualites">
            <ArrowLeft className="h-4 w-4" /> Retour
          </Link>
        </Button>
        <div className="space-y-4 text-base leading-relaxed text-slate-700">
          {article.content.split('\n\n').map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
      </div>
    </article>
  )
}
