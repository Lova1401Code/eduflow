import { useEffect, useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { publicService } from '@/services/publicService'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { PageHero } from '@/components/public/PageHero'
import { cn } from '@/utils/cn'

const pastels = ['bg-peach', 'bg-mint', 'bg-lavender', 'bg-sky', 'bg-butter', 'bg-rose']

export default function FaqPage() {
  const [faq, setFaq] = useState([])
  const [openId, setOpenId] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    publicService.getFaq().then((data) => {
      setFaq(data)
      setOpenId(data[0]?.id || null)
      setLoading(false)
    })
  }, [])

  if (loading) return <LoadingSpinner className="min-h-[50vh] bg-cream" />

  return (
    <div>
      <PageHero
        eyebrow="Support"
        title="Questions fréquentes"
        description="Les réponses aux questions les plus posées par les familles."
      />

      <section className="bg-white pb-20 pt-10">
        <div className="mx-auto max-w-3xl space-y-4 px-4 sm:px-6 lg:px-8">
          {faq.map((item, i) => {
            const open = openId === item.id
            return (
              <div
                key={item.id}
                className={cn(
                  'overflow-hidden rounded-[1.75rem] bg-white shadow-md transition-shadow',
                  open ? 'ring-2 ring-sun/20' : 'ring-1 ring-ink/5',
                  open && pastels[i % pastels.length]
                )}
              >
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                  onClick={() => setOpenId(open ? null : item.id)}
                >
                  <p className="font-display text-base font-semibold text-ink sm:text-lg">
                    {item.question}
                  </p>
                  <span
                    className={cn(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white shadow-md',
                      open ? 'bg-ink' : 'bg-sun'
                    )}
                  >
                    {open ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  </span>
                </button>
                {open && (
                  <div
                    className={cn(
                      'border-t border-white/60 px-6 pb-6 pt-4 text-sm leading-relaxed text-ink/80',
                      !open && 'invisible'
                    )}
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
