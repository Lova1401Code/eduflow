import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ChevronDown,
  Clock,
  GraduationCap,
  Mail,
  MapPin,
  Menu,
  Monitor,
  Phone,
  Share2,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { CloudDivider } from '@/components/public/CloudDivider'
import { cn } from '@/utils/cn'

const directLinks = [
  { to: '/', label: 'Accueil' },
  { to: '/actualites', label: 'Actualités' },
  { to: '/contact', label: 'Contact' },
]

const schoolLinks = [
  { to: '/a-propos', label: 'À propos' },
  { to: '/vie-scolaire', label: 'Vie scolaire' },
  { to: '/personnel', label: 'Personnel' },
  { to: '/galerie', label: 'Galerie' },
]

const teachingsLinks = [
  { to: '/enseignements', label: 'Nos enseignements' },
  { to: '/inscriptions', label: 'Inscriptions' },
]

const parentLinks = [
  { to: '/calendrier', label: 'Calendrier' },
  { to: '/resultats', label: 'Résultats' },
  { to: '/faq', label: 'FAQ' },
  { to: '/telechargements', label: 'Téléchargements' },
]

const portalLinks = [
  { to: '/login', label: 'Administration' },
  { to: '/login', label: 'Portail Enseignant' },
  { to: '/login', label: 'Portail Parent' },
  { to: '/login', label: 'Portail Élève' },
]

const portalRegistrationLinks = [
  { to: '/espace/parent/inscription', label: 'Inscription Portail Parent' },
  { to: '/espace/eleve/inscription', label: 'Activation Compte Élève' },
]

function NavLinkStyles({ isActive }) {
  return cn(
    'whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition-colors',
    isActive
      ? 'bg-white text-ink font-semibold shadow-sm'
      : 'text-ink-soft hover:bg-white/70 hover:text-ink'
  )
}

function NavDropdown({ label, links }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-white/70 hover:text-ink"
        >
          {label}
          <ChevronDown className="h-3.5 w-3.5 opacity-60" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="center" className="w-52 rounded-2xl border-0 bg-white p-2 shadow-lg">
        {links.map((link) => (
          <DropdownMenuItem
            asChild
            key={link.to}
            className="rounded-xl text-ink-soft data-[highlighted]:bg-cream data-[highlighted]:text-ink"
          >
            <Link to={link.to}>{link.label}</Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function EspaceNumeriqueMenu({ onNavigate }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="rounded-full border-ink/10 bg-white text-ink hover:bg-cream">
          <Monitor className="h-4 w-4" />
          <span className="hidden xl:inline">Espace numérique</span>
          <span className="xl:hidden">Espace</span>
          <ChevronDown className="h-3.5 w-3.5 opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 rounded-2xl border-0 bg-white p-2 shadow-lg">
        <DropdownMenuLabel className="px-3 py-1 text-xs font-bold uppercase tracking-widest text-ink-soft/70">
          Accès portails
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-cream-deep" />
        {portalLinks.map((link) => (
          <DropdownMenuItem
            asChild
            key={link.label}
            className="rounded-xl text-ink-soft data-[highlighted]:bg-cream data-[highlighted]:text-ink"
          >
            <Link to={link.to} onClick={onNavigate}>{link.label}</Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator className="bg-cream-deep" />
        {portalRegistrationLinks.map((link) => (
          <DropdownMenuItem
            asChild
            key={link.label}
            className="rounded-xl text-ink-soft data-[highlighted]:bg-cream data-[highlighted]:text-ink"
          >
            <Link to={link.to} onClick={onNavigate}>{link.label}</Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function MobileSection({ label, links, onNavigate }) {
  return (
    <div className="border-t border-cream-deep pt-3">
      <p className="px-3 pb-1 font-display text-xs font-semibold uppercase tracking-widest text-sun">
        {label}
      </p>
      {links.map((link) => (
        <Link
          key={link.label}
          to={link.to}
          onClick={onNavigate}
          className="block rounded-xl px-3 py-2 text-sm text-ink-soft transition-colors hover:bg-white hover:text-ink"
        >
          {link.label}
        </Link>
      ))}
    </div>
  )
}

export function PublicLayout() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <header className="sticky top-0 z-40 bg-cream/90 backdrop-blur-md">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-11 w-11 rotate-3 items-center justify-center rounded-2xl bg-sun text-white shadow-md">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div className="leading-tight">
              <div className="font-display text-lg font-semibold text-ink">École Privée EduFlow</div>
              <div className="hidden text-[10px] font-semibold uppercase tracking-widest text-sun sm:block">
                Primaire · Collège · Lycée
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-0.5 lg:flex">
            {directLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) => NavLinkStyles({ isActive })}
              >
                {link.label}
              </NavLink>
            ))}
            <NavDropdown label="L'école" links={schoolLinks} />
            <NavDropdown label="Enseignements" links={teachingsLinks} />
            <NavDropdown label="Espace parents" links={parentLinks} />
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <EspaceNumeriqueMenu onNavigate={close} />
            </div>
            <Button
              asChild
              variant="sun"
              size="sm"
              className="hidden rounded-full px-5 py-2 text-sm font-semibold md:inline-flex"
            >
              <Link to="/inscriptions">S&apos;inscrire</Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full text-ink hover:bg-white lg:hidden"
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </Button>
          </div>
        </div>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden bg-cream lg:hidden"
            >
              <div className="space-y-1 px-4 pb-5 pt-2">
                {directLinks.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === '/'}
                    onClick={close}
                    className={({ isActive }) =>
                      cn(
                        'block rounded-full px-3 py-2 text-sm font-medium',
                        isActive ? 'bg-white text-ink shadow-sm' : 'text-ink-soft'
                      )
                    }
                  >
                    {link.label}
                  </NavLink>
                ))}

                <MobileSection label="L'école" links={schoolLinks} onNavigate={close} />
                <MobileSection label="Enseignements" links={teachingsLinks} onNavigate={close} />
                <MobileSection label="Espace parents" links={parentLinks} onNavigate={close} />

                <div className="border-t border-cream-deep pt-3">
                  <p className="px-3 pb-1 font-display text-xs font-semibold uppercase tracking-widest text-sun">
                    Espace numérique
                  </p>
                  {portalLinks.map((link) => (
                    <Link
                      key={link.label}
                      to={link.to}
                      onClick={close}
                      className="block rounded-xl px-3 py-2 text-sm text-ink-soft transition-colors hover:bg-white hover:text-ink"
                    >
                      {link.label}
                    </Link>
                  ))}
                  {portalRegistrationLinks.map((link) => (
                    <Link
                      key={link.label}
                      to={link.to}
                      onClick={close}
                      className="block rounded-xl px-3 py-2 text-sm text-ink-soft transition-colors hover:bg-white hover:text-ink"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>

                <Button asChild variant="sun" className="mt-3 w-full rounded-full">
                  <Link to="/inscriptions" onClick={close}>
                    S&apos;inscrire
                  </Link>
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <div className="text-ink">
        <CloudDivider className="text-ink" />
      </div>
      <footer className="bg-ink text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-12 pt-6 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
          <div>
            <div className="mb-4 flex items-center gap-2.5">
              <div className="flex h-11 w-11 rotate-3 items-center justify-center rounded-2xl bg-sun text-white">
                <GraduationCap className="h-6 w-6" />
              </div>
              <span className="font-display text-lg font-semibold">École Privée EduFlow</span>
            </div>
            <p className="text-sm leading-relaxed text-white/60">
              Établissement privé d&apos;enseignement primaire, collège et lycée à Antananarivo.
              Accompagner chaque élève vers la réussite.
            </p>
            <div className="mt-5 flex gap-2">
              {[
                { href: 'https://facebook.com', label: 'Facebook' },
                { href: 'https://instagram.com', label: 'Instagram' },
                { href: 'https://youtube.com', label: 'YouTube' },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-sun"
                >
                  <Share2 className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
          <div>
            <h4 className="mb-4 font-display text-base font-semibold text-butter">Navigation</h4>
            <ul className="space-y-2.5 text-sm text-white/60">
              {directLinks.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="inline-flex items-center gap-2 transition-colors hover:text-white">
                    <span className="h-1.5 w-1.5 rounded-full bg-sun" />
                    {l.label}
                  </Link>
                </li>
              ))}
              {schoolLinks.slice(0, 3).map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="inline-flex items-center gap-2 transition-colors hover:text-white">
                    <span className="h-1.5 w-1.5 rounded-full bg-sun" />
                    {l.label}
                  </Link>
                </li>
              ))}
              {teachingsLinks.slice(0, 1).map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="inline-flex items-center gap-2 transition-colors hover:text-white">
                    <span className="h-1.5 w-1.5 rounded-full bg-sun" />
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="mb-4 font-display text-base font-semibold text-butter">Espace parents</h4>
            <ul className="space-y-2.5 text-sm text-white/60">
              {parentLinks.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="inline-flex items-center gap-2 transition-colors hover:text-white">
                    <span className="h-1.5 w-1.5 rounded-full bg-mint" />
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/personnel" className="inline-flex items-center gap-2 transition-colors hover:text-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-mint" />
                  Personnel
                </Link>
              </li>
              <li>
                <Link to="/inscriptions" className="inline-flex items-center gap-2 transition-colors hover:text-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-mint" />
                  Inscriptions
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="mb-4 font-display text-base font-semibold text-butter">Contact</h4>
            <ul className="space-y-3 text-sm text-white/60">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sun" />
                Lot II M 45, Antananarivo 101
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-sun" />
                +261 20 22 123 45
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-sun" />
                contact@eduflow.mg
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-sun" />
                Lun — Ven : 7h30 — 17h00
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs text-white/40">
          © {new Date().getFullYear()} École Privée EduFlow. Tous droits réservés.
        </div>
      </footer>
    </div>
  )
}
