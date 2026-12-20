import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { publicService } from '@/services/publicService'
import { Button } from '@/components/ui/button'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { PageHero } from '@/components/public/PageHero'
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

  if (loading) return <LoadingSpinner className="min-h-[50vh] bg-cream" />
  if (error || !article) {
    return (
      <div className="bg-cream py-20">
        <div className="mx-auto max-w-md rounded-[2.5rem] bg-white px-8 py-12 text-center shadow-md">
          <p className="text-ink-soft">{error || 'Article introuvable'}</p>
          <Button asChild variant="sun" className="mt-6 rounded-full px-6">
            <Link to="/actualites">Retour aux actualités</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <article>
      <PageHero
        eyebrow={article.category}
        title={article.title}
        description={`${formatDate(article.date)} · ${article.author}`}
        image={article.image}
        imageAlt={article.title}
        backTo="/actualites"
        backLabel="Retour aux actualités"
      />

      <div className="bg-white pb-16 pt-10">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="space-y-5 text-base leading-relaxed text-ink/80">
            {article.content.split('\n\n').map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </div>
      </div>
    </article>
  )
}
