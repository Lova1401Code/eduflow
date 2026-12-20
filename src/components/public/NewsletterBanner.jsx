import { useState } from 'react'
import { Mail, Send } from 'lucide-react'
import { toast } from 'sonner'

export function NewsletterBanner() {
  const [email, setEmail] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (!email) return
    setEmail('')
    toast.success('Merci ! Vous êtes inscrit à la newsletter 🎉')
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-[2.5rem] bg-lagoon px-6 py-12 text-center sm:px-12 lg:py-16">
        <div className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-white/5" />
        <div className="pointer-events-none absolute -bottom-14 -right-8 h-48 w-48 rounded-full bg-white/5" />
        <div className="relative mx-auto max-w-2xl">
          <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-butter">
            <Mail className="h-3.5 w-3.5" /> Newsletter
          </span>
          <h2 className="font-display text-3xl font-semibold text-white sm:text-4xl">
            Restez connectés à l&apos;école
          </h2>
          <p className="mt-3 text-white/60">
            Recevez les actualités, événements et communiqués du secrétariat directement par email.
          </p>
          <form
            onSubmit={handleSubmit}
            className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-center"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Votre adresse email"
              className="h-12 w-full flex-1 rounded-full border-0 bg-white/10 px-5 text-sm text-white outline-none ring-1 ring-white/15 placeholder:text-white/40 focus:ring-2 focus:ring-butter sm:min-w-[280px] sm:flex-none sm:w-80"
            />
            <button
              type="submit"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-sun px-7 text-sm font-semibold text-white shadow-lg shadow-sun/30 transition-colors hover:bg-sun-dark"
            >
              S&apos;abonner <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}
