import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { publicService } from '@/services/publicService'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { PageHero } from '@/components/public/PageHero'
import { SectionTitle } from '@/components/public/SectionTitle'
import { cn } from '@/utils/cn'

const pastels = ['bg-peach', 'bg-mint', 'bg-lavender', 'bg-sky', 'bg-butter', 'bg-rose']
const rolePastels = [
  { soft: 'bg-peach', role: 'text-sun' },
  { soft: 'bg-mint', role: 'text-lagoon' },
  { soft: 'bg-lavender', role: 'text-royal' },
]

export default function AboutPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      publicService.getAbout(),
      publicService.getTeam(),
      publicService.getAdministration(),
      publicService.getOrgChart(),
      publicService.getPartners(),
      publicService.getInfrastructures(),
      publicService.getSchool(),
    ]).then(([about, team, administration, orgChart, partners, infrastructures, school]) => {
      setData({
        about,
        team: team || [],
        administration: administration || [],
        orgChart: orgChart || [],
        partners: partners || [],
        infrastructures: infrastructures || [],
        school,
      })
      setLoading(false)
    }).catch(() => {
      setLoading(false)
    })
  }, [])

  if (loading || !data) return <LoadingSpinner className="min-h-[50vh] bg-cream" />

  const { about, team, administration, orgChart, partners, infrastructures, school } = data
  const byLevel = [0, 1, 2].map((level) => orgChart.nodes.filter((n) => n.level === level))

  return (
    <div>
      <PageHero
        eyebrow="Notre école"
        title="À propos"
        description={school.description}
        image="/images/about-hero.jpg"
        imageAlt="École"
      />

      <section className="bg-white pb-20 pt-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle
            eyebrow="Historique"
            title="Notre histoire"
            align="left"
          />
          <div className="relative max-w-3xl space-y-8 border-l-[3px] border-cream-deep pl-8">
            {about.timeline.map((item, i) => (
              <div key={item.year} className="relative">
                <div
                  className={cn(
                    'absolute -left-[2.65rem] top-1 h-4 w-4 rounded-full border-[3px] border-white shadow-sm',
                    pastels[i % pastels.length]
                  )}
                />
                <p className="font-display text-lg font-semibold text-sun">{item.year}</p>
                <h3 className="font-semibold text-ink">{item.title}</h3>
                <p className="mt-1 text-sm text-ink-soft">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-cream py-16">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
          <div className="rounded-[2.5rem] bg-peach p-8 shadow-sm">
            <span className="mb-3 inline-flex items-center rounded-full bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-sun shadow-sm">
              Mission
            </span>
            <h2 className="font-display text-2xl font-semibold text-ink">Ce qui nous anime</h2>
            <p className="mt-3 leading-relaxed text-ink/80">{about.mission}</p>
          </div>
          <div className="rounded-[2.5rem] bg-mint p-8 shadow-sm">
            <span className="mb-3 inline-flex items-center rounded-full bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-lagoon shadow-sm">
              Vision
            </span>
            <h2 className="font-display text-2xl font-semibold text-ink">Où nous allons</h2>
            <p className="mt-3 leading-relaxed text-ink/80">{about.vision}</p>
          </div>
        </div>
      </section>

      <section className="bg-cream pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle eyebrow="Nos valeurs" title="Ce en quoi nous croyons" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {about.values.map((v, i) => (
              <div
                key={v.title}
                className={cn(
                  'rounded-[2rem] p-5 shadow-sm transition-transform duration-300 hover:-translate-y-1',
                  pastels[i % pastels.length]
                )}
              >
                <h3 className="font-display text-base font-semibold text-ink">{v.title}</h3>
                <p className="mt-2 text-sm text-ink/70">{v.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle
            eyebrow="Pédagogie"
            title="Équipe pédagogique"
            subtitle="Des enseignants passionnés, au service de la réussite de chaque élève"
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((member, i) => {
              const pastel = rolePastels[i % rolePastels.length]
              return (
                <div
                  key={member.id}
                  className={cn(
                    'group overflow-hidden rounded-[2.25rem] p-3 transition-transform duration-300 hover:-translate-y-1.5',
                    pastel.soft
                  )}
                >
                  <img
                    src={member.photo}
                    alt={member.name}
                    className="h-48 w-full rounded-[1.75rem] object-cover"
                  />
                  <div className="p-3.5">
                    <h3 className="font-display text-lg font-semibold text-ink">{member.name}</h3>
                    <p className={cn('text-sm font-semibold', pastel.role)}>{member.role}</p>
                    <p className="mt-2 text-xs text-ink/70">{member.bio}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="bg-white pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle eyebrow="Une équipe dédiée" title="L'administration" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {administration.map((person, i) => (
              <div
                key={person.id}
                className={cn('rounded-[2rem] p-2.5 text-center shadow-md', pastels[i % pastels.length])}
              >
                <img
                  src={person.photo}
                  alt={person.name}
                  className="mx-auto h-40 w-full rounded-[1.5rem] object-cover"
                />
                <div className="p-3">
                  <h3 className="font-display text-base font-semibold text-ink">{person.name}</h3>
                  <p className="text-sm font-semibold text-ink/70">{person.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-cream py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle eyebrow="Structures" title="Notre organisation" />
          <div className="space-y-6">
            {byLevel.map((nodes, level) =>
              nodes.length ? (
                <div key={level} className="flex flex-wrap justify-center gap-4">
                  {nodes.map((node) => (
                    <motion.div
                      key={node.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      className="min-w-[190px] rounded-[1.5rem] bg-white px-5 py-4 text-center shadow-md"
                    >
                      <p className="text-xs font-bold uppercase tracking-widest text-sun">
                        {node.label}
                      </p>
                      <p className="mt-1 font-display text-base font-semibold text-ink">{node.name}</p>
                    </motion.div>
                  ))}
                </div>
              ) : null
            )}
          </div>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle
            eyebrow="Confiance"
            title="Nos partenaires"
            subtitle="Ils nous accompagnent au quotidien"
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {partners.map((p, i) => (
              <div
                key={p.id}
                className={cn('rounded-[2rem] p-3.5 shadow-sm', pastels[i % pastels.length])}
              >
                <img
                  src={p.logo}
                  alt={p.name}
                  className="mb-3 h-16 w-full rounded-xl object-cover"
                />
                <h3 className="font-display text-base font-semibold text-ink">{p.name}</h3>
                <p className="mt-1 text-xs text-ink/70">{p.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-cream pb-20">
        <div className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-start justify-between gap-4">
            <SectionTitle
              eyebrow="Le campus"
              title="Nos infrastructures"
              align="left"
              className="mb-0 flex-1"
            />
            <Link
              to="/galerie"
              className="mt-1 inline-flex items-center gap-2 rounded-full bg-sun px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-sun/25 transition-colors hover:bg-sun-dark"
            >
              Voir la galerie <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {infrastructures.slice(0, 6).map((infra, i) => (
              <div
                key={infra.id}
                className={cn('overflow-hidden rounded-[2rem] p-2.5 shadow-md', pastels[i % pastels.length])}
              >
                <img
                  src={infra.image}
                  alt={infra.name}
                  className="h-40 w-full rounded-[1.6rem] object-cover"
                />
                <div className="p-3">
                  <h3 className="font-display text-base font-semibold text-ink">{infra.name}</h3>
                  <p className="mt-1 text-xs text-ink/70">{infra.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
