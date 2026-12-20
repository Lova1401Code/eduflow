import { useEffect, useState } from 'react'
import { Download, FileText } from 'lucide-react'
import { toast } from 'sonner'
import { publicService } from '@/services/publicService'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { PageHero } from '@/components/public/PageHero'
import { cn } from '@/utils/cn'

const pastels = ['bg-peach', 'bg-mint', 'bg-lavender', 'bg-sky', 'bg-butter', 'bg-rose']

export default function DownloadsPage() {
  const [docs, setDocs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    publicService.getDownloads().then((data) => {
      setDocs(data)
      setLoading(false)
    })
  }, [])

  if (loading) return <LoadingSpinner className="min-h-[50vh] bg-cream" />

  const handleDownload = (doc) => {
    toast.info(`Téléchargement simulé — ${doc.fileName}`)
  }

  return (
    <div>
      <PageHero
        eyebrow="Ressources"
        title="Téléchargements"
        description="Documents utiles pour les familles : formulaires, règlements et guides pratiques."
      />

      <section className="bg-white pb-20 pt-10">
        <div className="mx-auto max-w-4xl space-y-4 px-4 sm:px-6 lg:px-8">
          {docs.map((doc, i) => (
            <div
              key={doc.id}
              className={cn(
                'flex flex-col gap-4 rounded-[2rem] p-5 shadow-md sm:flex-row sm:items-center sm:justify-between',
                pastels[i % pastels.length]
              )}
            >
              <div className="flex gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-sun shadow-md">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-base font-semibold text-ink">{doc.title}</h2>
                    <span className="rounded-full bg-white px-3 py-0.5 text-xs font-bold text-ink-soft shadow-sm">
                      {doc.category}
                    </span>
                  </div>
                  <p className="text-sm text-ink/70">{doc.description}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleDownload(doc)}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink shadow-sm transition-all hover:shadow-md"
              >
                <Download className="h-4 w-4 text-sun" /> Télécharger
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
