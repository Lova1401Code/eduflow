import { useEffect, useState } from 'react'
import { publicService } from '@/services/publicService'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'

export default function ResultsPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    publicService.getResults().then((d) => {
      setData(d)
      setLoading(false)
    })
  }, [])

  if (loading || !data) return <LoadingSpinner className="min-h-[50vh]" />

  return (
    <div>
      <section className="bg-gradient-to-br from-indigo-600 to-violet-700 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold">Résultats</h1>
          <p className="mt-3 text-indigo-100">{data.intro}</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-12 px-4 py-16 sm:px-6 lg:px-8">
        <div>
          <h2 className="mb-6 text-2xl font-bold">Résultats d&apos;examens</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data.examResults.map((r) => (
              <Card key={`${r.year}-${r.exam}`} className="border-0 shadow-sm">
                <CardContent className="p-6">
                  <Badge variant="secondary">{r.year}</Badge>
                  <p className="mt-3 font-semibold">{r.exam}</p>
                  <p className="mt-2 text-3xl font-bold text-primary">{r.rate}</p>
                  <p className="text-sm text-muted-foreground">{r.mentions}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div>
          <h2 className="mb-6 text-2xl font-bold">Quelques admis</h2>
          <div className="overflow-hidden rounded-xl border border-border bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">Élève</th>
                  <th className="px-4 py-3 text-left font-semibold">Série</th>
                  <th className="px-4 py-3 text-left font-semibold">Destination</th>
                </tr>
              </thead>
              <tbody>
                {data.admitted.map((a) => (
                  <tr key={a.name} className="border-t border-border">
                    <td className="px-4 py-3">{a.name}</td>
                    <td className="px-4 py-3">
                      <Badge variant="outline">{a.serie}</Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{a.destination}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h2 className="mb-6 text-2xl font-bold">Distinctions</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {data.distinctions.map((d) => (
              <Card key={d.title} className="border-0 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-base">{d.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <Badge>{d.year}</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
