import { useEffect, useState } from 'react'
import { Download, FileText } from 'lucide-react'
import { toast } from 'sonner'
import { publicService } from '@/services/publicService'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'

export default function DownloadsPage() {
  const [docs, setDocs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    publicService.getDownloads().then((data) => {
      setDocs(data)
      setLoading(false)
    })
  }, [])

  if (loading) return <LoadingSpinner className="min-h-[50vh]" />

  const handleDownload = (doc) => {
    toast.info(`Téléchargement simulé — ${doc.fileName}`)
  }

  return (
    <div>
      <section className="bg-gradient-to-br from-indigo-600 to-violet-700 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold">Téléchargements</h1>
          <p className="mt-3 text-indigo-100">Documents utiles pour les familles</p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl space-y-4 px-4 py-12 sm:px-6 lg:px-8">
        {docs.map((doc) => (
          <Card key={doc.id} className="border-0 shadow-sm">
            <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold">{doc.title}</h2>
                    <Badge variant="secondary">{doc.category}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{doc.description}</p>
                </div>
              </div>
              <Button variant="outline" className="gap-2" onClick={() => handleDownload(doc)}>
                <Download className="h-4 w-4" /> Télécharger
              </Button>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  )
}
