import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export function CtaEnroll({ title = 'Les inscriptions sont ouvertes', subtitle }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-8 py-14 text-center text-white shadow-lg">
        <h2 className="text-3xl font-bold">{title}</h2>
        {subtitle && <p className="mx-auto mt-3 max-w-xl text-indigo-100">{subtitle}</p>}
        <Button asChild size="lg" variant="secondary" className="mt-8">
          <Link to="/inscriptions">S&apos;inscrire</Link>
        </Button>
      </div>
    </section>
  )
}
