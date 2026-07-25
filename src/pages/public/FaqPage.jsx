import { useEffect, useState } from 'react'
import { publicService } from '@/services/publicService'
import { Card, CardContent } from '@/components/ui/card'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'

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

  if (loading) return <LoadingSpinner className="min-h-[50vh]" />

  return (
    <div>
      <section className="bg-slate-900 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold">FAQ</h1>
          <p className="mt-3 text-slate-300">Questions fréquentes des parents</p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl space-y-3 px-4 py-12 sm:px-6 lg:px-8">
        {faq.map((item) => {
          const open = openId === item.id
          return (
            <Card key={item.id} className="border-0 shadow-sm">
              <button
                type="button"
                className="w-full px-5 py-4 text-left"
                onClick={() => setOpenId(open ? null : item.id)}
              >
                <p className="font-semibold">{item.question}</p>
              </button>
              {open && (
                <CardContent className="border-t border-border pt-4 text-sm text-muted-foreground">
                  {item.answer}
                </CardContent>
              )}
            </Card>
          )
        })}
      </section>
    </div>
  )
}
