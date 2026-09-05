import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { publicService } from '@/services/publicService'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'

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

  if (loading || !data) return <LoadingSpinner className="min-h-[50vh]" />

  const { about, team, administration, orgChart, partners, infrastructures, school } = data
  const byLevel = [0, 1, 2].map((level) => orgChart.nodes.filter((n) => n.level === level))

  return (
    <div>
      <section className="relative overflow-hidden py-20">
        <img
          src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1600&q=80"
          alt="École"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-slate-950/70" />
        <div className="relative mx-auto max-w-7xl px-4 text-white sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold">À propos</h1>
          <p className="mt-4 max-w-2xl text-indigo-100">{school.description}</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="mb-8 text-3xl font-bold">Notre histoire</h2>
        <div className="relative space-y-8 border-l-2 border-primary/30 pl-8">
          {about.timeline.map((item) => (
            <div key={item.year} className="relative">
              <div className="absolute -left-[2.4rem] top-1 h-4 w-4 rounded-full border-2 border-primary bg-white" />
              <p className="text-sm font-bold text-primary">{item.year}</p>
              <h3 className="text-lg font-semibold">{item.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
          <Card className="border-0 bg-indigo-50 shadow-sm">
            <CardContent className="p-8">
              <h2 className="text-xl font-bold text-primary">Mission</h2>
              <p className="mt-3 leading-relaxed text-muted-foreground">{about.mission}</p>
            </CardContent>
          </Card>
          <Card className="border-0 bg-violet-50 shadow-sm">
            <CardContent className="p-8">
              <h2 className="text-xl font-bold text-primary">Vision</h2>
              <p className="mt-3 leading-relaxed text-muted-foreground">{about.vision}</p>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="mb-8 text-3xl font-bold">Nos valeurs</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {about.values.map((v) => (
            <Card key={v.title} className="border-0 bg-slate-50 shadow-sm">
              <CardContent className="p-5">
                <h3 className="font-semibold">{v.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{v.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-8 text-3xl font-bold">Équipe pédagogique</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((member) => (
              <Card key={member.id} className="overflow-hidden border-0 shadow-sm">
                <img src={member.photo} alt={member.name} className="h-48 w-full object-cover" />
                <CardContent className="p-5">
                  <h3 className="font-semibold">{member.name}</h3>
                  <p className="text-sm text-primary">{member.role}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{member.bio}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="mb-8 text-3xl font-bold">L&apos;administration</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {administration.map((person) => (
            <Card key={person.id} className="overflow-hidden border-0 text-center shadow-sm">
              <img src={person.photo} alt={person.name} className="mx-auto h-40 w-full object-cover" />
              <CardContent className="p-4">
                <h3 className="font-semibold">{person.name}</h3>
                <p className="text-sm text-primary">{person.role}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-8 text-center text-3xl font-bold">Notre organisation</h2>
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
                      className="min-w-[180px] rounded-xl border border-border bg-slate-50 px-5 py-4 text-center shadow-sm"
                    >
                      <p className="text-xs font-medium uppercase text-primary">{node.label}</p>
                      <p className="mt-1 text-sm font-semibold">{node.name}</p>
                    </motion.div>
                  ))}
                </div>
              ) : null
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="mb-8 text-3xl font-bold">Nos partenaires</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {partners.map((p) => (
            <Card key={p.id} className="border-0 shadow-sm">
              <CardContent className="p-5">
                <img src={p.logo} alt={p.name} className="mb-3 h-16 w-full rounded-lg object-cover" />
                <h3 className="font-semibold">{p.name}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{p.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between">
            <h2 className="text-3xl font-bold">Nos infrastructures</h2>
            <Button asChild variant="outline">
              <Link to="/galerie">Voir la galerie</Link>
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {infrastructures.slice(0, 6).map((infra) => (
              <div key={infra.id} className="overflow-hidden rounded-xl bg-white shadow-sm">
                <img src={infra.image} alt={infra.name} className="h-40 w-full object-cover" />
                <div className="p-4">
                  <h3 className="font-semibold">{infra.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{infra.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
