import { motion } from 'framer-motion'
import { Beaker, DoorOpen, School, Trophy, Users, UsersRound } from 'lucide-react'
import { cn } from '@/utils/cn'

const bubbles = [
  { soft: 'bg-peach', ring: 'text-white/70' },
  { soft: 'bg-lavender', ring: 'text-white/70' },
  { soft: 'bg-mint', ring: 'text-white/70' },
  { soft: 'bg-butter', ring: 'text-white/70' },
  { soft: 'bg-sky', ring: 'text-white/70' },
  { soft: 'bg-rose', ring: 'text-white/70' },
]

export function StatsStrip({ stats }) {
  if (!stats) return null
  const items = [
    { label: 'Élèves', value: stats.students, icon: Users, ink: 'text-ink' },
    { label: 'Enseignants', value: stats.teachers, icon: School, ink: 'text-ink' },
    { label: 'Salles', value: stats.rooms, icon: DoorOpen, ink: 'text-ink' },
    { label: 'Réussite', value: `${stats.successRate} %`, icon: Trophy, ink: 'text-ink' },
    { label: 'Clubs', value: stats.clubs, icon: UsersRound, ink: 'text-ink' },
    { label: 'Laboratoires', value: stats.labs, icon: Beaker, ink: 'text-ink' },
  ]

  return (
    <section className="relative bg-white pb-16 lg:pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {items.map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06, type: 'spring', stiffness: 120 }}
              className="flex justify-center"
            >
              <div
                className={cn(
                  'flex aspect-square w-full max-w-[150px] items-center justify-center rounded-full shadow-md',
                  bubbles[i % bubbles.length].soft
                )}
              >
                <div
                  className={cn(
                    'flex h-[82%] w-[82%] flex-col items-center justify-center gap-1 rounded-full border-[3px] border-dashed text-center',
                    bubbles[i % bubbles.length].ring
                  )}
                >
                  <item.icon className={cn('h-4 w-4', item.ink, 'opacity-70')} />
                  <p className={cn('font-display text-2xl font-semibold leading-none', item.ink)}>
                    {item.value}
                  </p>
                  <p className={cn('text-[11px] font-medium', item.ink, 'opacity-70')}>{item.label}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
