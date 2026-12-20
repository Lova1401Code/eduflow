import { useEffect, useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { publicService } from '@/services/publicService'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { PageHero } from '@/components/public/PageHero'
import { SectionTitle } from '@/components/public/SectionTitle'
import { maskContact } from '@/utils/rgpd'
import { cn } from '@/utils/cn'

const examPastels = ['bg-peach', 'bg-mint', 'bg-lavender', 'bg-sky', 'bg-butter', 'bg-rose']

export default function ResultsPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    publicService.getResults().then((d) => {
      setData(d)
      setLoading(false)
    })
  }, [])

  if (loading || !data) return <LoadingSpinner className="min-h-[50vh] bg-cream" />

  const renderTable = (list) => (
    <div className="overflow-hidden rounded-[1.75rem] bg-white shadow-md ring-1 ring-ink/5">
      <table className="w-full text-sm">
        <thead className="bg-cream">
          <tr>
            <th className="px-4 py-3 text-left font-semibold text-ink">Candidat</th>
            <th className="px-4 py-3 text-left font-semibold text-ink">Niveau</th>
            <th className="px-4 py-3 text-left font-semibold text-ink">Contact (masqué)</th>
          </tr>
        </thead>
        <tbody>
          {list.map((a) => (
            <tr key={a.id} className="border-t border-cream-deep">
              <td className="px-4 py-3 font-semibold text-ink">{a.firstName} {a.lastName}</td>
              <td className="px-4 py-3">
                <span className="rounded-full bg-mint px-3 py-1 text-xs font-bold text-lagoon">
                  {a.levelRequested || '—'}
                </span>
              </td>
              <td className="px-4 py-3 font-mono text-ink-soft">
                {maskContact(a.phone || a.email)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )

  return (
    <div>
      <PageHero
        eyebrow="Excellence"
        title="Résultats"
        description={data.intro}
      />

      <section className="bg-white pb-20 pt-10">
        <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8">
          <div>
            <SectionTitle
              eyebrow="Examens"
              title="Résultats d'examens"
              align="left"
              className="mb-6"
            />
            {data.examResults.length === 0 ? (
              <p className="text-ink-soft">Les résultats d&apos;examens seront publiés prochainement.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {data.examResults.map((r, i) => (
                  <div
                    key={`${r.year}-${r.exam}`}
                    className={cn('rounded-[2rem] p-6 text-center shadow-md', examPastels[i % examPastels.length])}
                  >
                    <span className="mb-3 inline-block rounded-full bg-white px-4 py-1 text-sm font-bold text-ink shadow-sm">
                      {r.year}
                    </span>
                    <p className="font-display text-lg font-semibold text-ink">{r.exam}</p>
                    <p className="mt-2 font-display text-4xl font-semibold text-ink">{r.rate}</p>
                    <p className="mt-1 text-sm text-ink/60">{r.mentions}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <SectionTitle
              eyebrow="Admissions"
              title="Listes des admis"
              align="left"
              className="mb-6"
            />
            {Object.keys(data.admittedByExam || {}).length === 0 ? (
              <p className="text-ink-soft">Les listes d&apos;admission seront publiées prochainement.</p>
            ) : (
              <div className="space-y-8">
                {Object.entries(data.admittedByExam).map(([exam, byYear]) => (
                  <div key={exam}>
                    <h3 className="mb-4 font-display text-lg font-semibold text-ink">{exam}</h3>
                    <div className="space-y-4">
                      {Object.entries(byYear).map(([year, list]) => (
                        <div key={year}>
                          <p className="mb-2 text-sm font-semibold text-ink-soft">Session {year}</p>
                          {list.length === 0 ? (
                            <p className="text-sm text-ink-soft">Aucun admis publié pour cette session.</p>
                          ) : (
                            <>
                              <div className="mb-3 flex items-start gap-2.5 rounded-[1.25rem] bg-cream p-4 text-xs text-ink-soft">
                                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-lagoon" />
                                <span>
                                  Conformément au RGPD, les coordonnées des admis sont partiellement
                                  masquées sur cette liste publique. Les informations complètes sont
                                  disponibles au secrétariat.
                                </span>
                              </div>
                              {renderTable(list)}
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
            <SectionTitle
              eyebrow="Fiertés"
              title="Distinctions"
              align="left"
              className="mb-6"
            />
            <div className="grid gap-4 md:grid-cols-3">
              {data.distinctions.map((d, i) => (
                <div
                  key={d.title}
                  className={cn(
                    'rounded-[1.75rem] p-5 shadow-sm',
                    examPastels[(i + 2) % examPastels.length]
                  )}
                >
                  <h3 className="font-display text-base font-semibold text-ink">{d.title}</h3>
                  <span className="mt-3 inline-block rounded-full bg-white px-4 py-1 text-xs font-bold text-ink-soft shadow-sm">
                    {d.year}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
