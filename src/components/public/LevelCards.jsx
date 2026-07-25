import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, BookOpen, GraduationCap, School } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

const icons = { BookOpen, School, GraduationCap }

export function LevelCards({ levels = [] }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-bold">Nos niveaux d&apos;enseignement</h2>
        <p className="mt-2 text-muted-foreground">
          Du primaire au lycée, un parcours cohérent et ambitieux
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        {levels.map((level, i) => {
          const Icon = icons[level.icon] || School
          return (
            <motion.div
              key={level.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
            >
              <Card className="h-full overflow-hidden border-0 shadow-sm transition hover:shadow-md">
                <img src={level.image} alt={level.name} className="h-44 w-full object-cover" />
                <CardContent className="p-6">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-xl font-bold">{level.name}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{level.summary}</p>
                  <Button asChild variant="link" className="mt-3 px-0">
                    <Link to={`/enseignements/${level.slug}`}>
                      Découvrir <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}
