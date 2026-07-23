import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Heart, Lightbulb, Shield, Target } from 'lucide-react'
import { publicService } from '@/services/publicService'
import { Card, CardContent } from '@/components/ui/card'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'

const values = [
  { icon: Target, title: 'Excellence', text: 'Viser le meilleur dans chaque parcours scolaire.' },
  { icon: Heart, title: 'Bienveillance', text: 'Un accompagnement humain et personnalisé.' },
  { icon: Lightbulb, title: 'Innovation', text: 'Pédagogie numérique et méthodes actives.' },
  { icon: Shield, title: 'Intégrité', text: 'Éthique, transparence et responsabilité.' },
]

export default function AboutPage() {
  const [team, setTeam] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    publicService.getTeam().then((data) => {
      setTeam(data)
      setLoading(false)
    })
  }, [])

  if (loading) return <LoadingSpinner className="min-h-[50vh]" />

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
          <h1 className="text-4xl font-bold">À propos d&apos;EduFlow Academy</h1>
          <p className="mt-4 max-w-2xl text-indigo-100">
            Une institution éducative privée engagée pour l&apos;avenir des jeunes Malgaches.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-3">
          <Card className="lg:col-span-1">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold text-primary">Mission</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Former des citoyens compétents, responsables et ouverts sur le monde, grâce à un enseignement de qualité et un suivi individualisé.
              </p>
            </CardContent>
          </Card>
          <Card className="lg:col-span-1">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold text-primary">Vision</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Devenir la référence des écoles privées digitales à Madagascar, alliant excellence académique et innovation pédagogique.
              </p>
            </CardContent>
          </Card>
          <Card className="lg:col-span-1">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold text-primary">Présentation</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Depuis plus de 15 ans, EduFlow Academy accueille collégiens, lycéens et apprenants en formation professionnelle sur son campus d&apos;Antananarivo.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-8 text-3xl font-bold">Nos valeurs</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v) => (
              <motion.div key={v.title} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                <Card className="h-full border-0 bg-slate-50 shadow-sm">
                  <CardContent className="p-6">
                    <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-primary">
                      <v.icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-semibold">{v.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{v.text}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="mb-8 text-3xl font-bold">Équipe pédagogique</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((member) => (
            <Card key={member.id} className="overflow-hidden border-0 shadow-sm">
              <img src={member.photo} alt={member.name} className="h-52 w-full object-cover" />
              <CardContent className="p-5">
                <h3 className="font-semibold">{member.name}</h3>
                <p className="text-sm text-primary">{member.role}</p>
                <p className="mt-2 text-xs text-muted-foreground">{member.bio}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  )
}
