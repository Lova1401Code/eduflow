import { useEffect, useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { publicService } from '@/services/publicService'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { maskContact } from '@/utils/rgpd'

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
          {data.examResults.length === 0 ? (
            <p className="text-muted-foreground">Les résultats d'examens seront publiés prochainement.</p>
          ) : (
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
          )}
        </div>

        <div>
          <h2 className="mb-6 text-2xl font-bold">Listes des admis</h2>
          {Object.keys(data.admittedByExam || {}).length === 0 ? (
            <p className="text-muted-foreground">Les listes d'admission seront publiées prochainement.</p>
          ) : (
            <div className="space-y-8">
              {Object.entries(data.admittedByExam).map(([exam, byYear]) => (
                <div key={exam}>
                  <h3 className="mb-4 text-lg font-bold">{exam}</h3>
                  <div className="space-y-4">
                    {Object.entries(byYear).map(([year, list]) => (
                      <div key={year}>
                        <p className="mb-2 text-sm font-semibold text-muted-foreground">Session {year}</p>
                        {list.length === 0 ? (
                          <p className="text-sm text-muted-foreground">Aucun admis publié pour cette session.</p>
                        ) : (
                          <>
                            <div className="mb-2 flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-xs text-muted-foreground">
                              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                              <span>
                                Conformément au RGPD, les coordonnées des admis sont partiellement
                                masquées sur cette liste publique. Les informations complètes sont
                                disponibles au secrétariat.
                              </span>
                            </div>
                            <div className="overflow-hidden rounded-xl border border-border bg-white shadow-sm">
                              <table className="w-full text-sm">
                                <thead className="bg-slate-50">
                                  <tr>
                                    <th className="px-4 py-3 text-left font-semibold">Candidat</th>
                                    <th className="px-4 py-3 text-left font-semibold">Niveau</th>
                                    <th className="px-4 py-3 text-left font-semibold">Contact (masqué)</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {list.map((a) => (
                                    <tr key={a.id} className="border-t border-border">
                                      <td className="px-4 py-3 font-medium">{a.firstName} {a.lastName}</td>
                                      <td className="px-4 py-3">
                                        <Badge variant="outline">{a.levelRequested || '—'}</Badge>
                                      </td>
                                      <td className="px-4 py-3 font-mono text-muted-foreground">
                                        {maskContact(a.phone || a.email)}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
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
