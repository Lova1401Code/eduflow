import { motion } from 'framer-motion'
import { Beaker, DoorOpen, School, Trophy, Users, UsersRound } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

export function StatsStrip({ stats }) {
  if (!stats) return null
  const items = [
    { label: 'Élèves', value: stats.students, icon: Users },
    { label: 'Enseignants', value: stats.teachers, icon: School },
    { label: 'Salles', value: stats.rooms, icon: DoorOpen },
    { label: 'Réussite', value: `${stats.successRate} %`, icon: Trophy },
    { label: 'Clubs', value: stats.clubs, icon: UsersRound },
    { label: 'Laboratoires', value: stats.labs, icon: Beaker },
  ]

  return (
    <section className="bg-white py-14">
      <div className="mx-auto grid max-w-7xl gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8 xl:grid-cols-6">
        {items.map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
          >
            <Card className="border-0 bg-gradient-to-br from-indigo-50 to-white shadow-sm">
              <CardContent className="flex flex-col items-center gap-2 p-5 text-center">
                <item.icon className="h-5 w-5 text-primary" />
                <p className="text-2xl font-bold">{item.value}</p>
                <p className="text-xs text-muted-foreground">{item.label}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
