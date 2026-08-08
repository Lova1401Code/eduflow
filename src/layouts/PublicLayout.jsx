import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ChevronDown,
  GraduationCap,
  Menu,
  Monitor,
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
    'whitespace-nowrap rounded-lg px-2 py-2 text-sm font-medium transition-colors',
    isActive
      ? 'bg-accent text-accent-foreground'
      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
  )
}

function NavDropdown({ label, links }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-2 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          {label}
          <ChevronDown className="h-3.5 w-3.5 opacity-60" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="center" className="w-52">
        {links.map((link) => (
          <DropdownMenuItem asChild key={link.to}>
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
        <Button variant="outline" className="gap-1.5">
          <Monitor className="h-4 w-4" />
          <span className="hidden xl:inline">Espace numérique</span>
          <span className="xl:hidden">Espace</span>
          <ChevronDown className="h-3.5 w-3.5 opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Accès portails</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {portalLinks.map((link) => (
          <DropdownMenuItem asChild key={link.label}>
            <Link to={link.to} onClick={onNavigate}>{link.label}</Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        {portalRegistrationLinks.map((link) => (
          <DropdownMenuItem asChild key={link.label}>
            <Link to={link.to} onClick={onNavigate}>{link.label}</Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function PublicLayout() {
  const [open, setOpen] = useState(false)

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex shrink-0 items-center gap-2 font-bold text-foreground">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <div className="text-sm sm:text-base">École Privée EduFlow</div>
              <div className="hidden text-[10px] font-normal text-muted-foreground sm:block">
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
              <EspaceNumeriqueMenu />
            </div>
            <Button asChild size="sm" className="hidden md:inline-flex">
              <Link to="/inscriptions">S&apos;inscrire</Link>
            </Button>
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setOpen(!open)}>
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
              className="overflow-hidden border-t border-border lg:hidden"
            >
              <div className="space-y-1 px-4 py-3">
                {directLinks.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === '/'}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'block rounded-lg px-3 py-2 text-sm font-medium',
                        isActive ? 'bg-accent text-accent-foreground' : 'text-muted-foreground'
                      )
                    }
                  >
                    {link.label}
                  </NavLink>
                ))}

                <div className="border-t border-border pt-2">
                  <p className="px-3 py-1 text-xs font-semibold uppercase text-muted-foreground">
                    L&apos;école
                  </p>
                  {schoolLinks.map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      onClick={() => setOpen(false)}
                      className="block rounded-lg px-3 py-2 text-sm text-muted-foreground"
                    >
                      {link.label}
                    </NavLink>
                  ))}
                </div>

                <div className="border-t border-border pt-2">
                  <p className="px-3 py-1 text-xs font-semibold uppercase text-muted-foreground">
                    Enseignements
                  </p>
                  {teachingsLinks.map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      onClick={() => setOpen(false)}
                      className="block rounded-lg px-3 py-2 text-sm text-muted-foreground"
                    >
                      {link.label}
                    </NavLink>
                  ))}
                </div>

                <div className="border-t border-border pt-2">
                  <p className="px-3 py-1 text-xs font-semibold uppercase text-muted-foreground">
                    Espace parents
                  </p>
                  {parentLinks.map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      onClick={() => setOpen(false)}
                      className="block rounded-lg px-3 py-2 text-sm text-muted-foreground"
                    >
                      {link.label}
                    </NavLink>
                  ))}
                </div>

                <div className="border-t border-border pt-2">
                  <p className="px-3 py-1 text-xs font-semibold uppercase text-muted-foreground">
                    Espace numérique
                  </p>
                  {portalLinks.map((link) => (
                    <Link
                      key={link.label}
                      to={link.to}
                      onClick={() => setOpen(false)}
                      className="block rounded-lg px-3 py-2 text-sm text-muted-foreground"
                    >
                      {link.label}
                    </Link>
                  ))}
                  {portalRegistrationLinks.map((link) => (
                    <Link
                      key={link.label}
                      to={link.to}
                      onClick={() => setOpen(false)}
                      className="block rounded-lg px-3 py-2 text-sm text-muted-foreground"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>

                <Button asChild className="mt-2 w-full">
                  <Link to="/inscriptions" onClick={() => setOpen(false)}>
                    S&apos;inscrire
                  </Link>
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="border-t border-border bg-slate-900 text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
          <div>
            <div className="mb-3 flex items-center gap-2 font-bold text-white">
              <GraduationCap className="h-5 w-5" />
              École Privée EduFlow
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              Établissement privé d&apos;enseignement primaire, collège et lycée à Antananarivo.
              Accompagner chaque élève vers la réussite.
            </p>
            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              <a href="https://facebook.com" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-white">
                <Share2 className="h-4 w-4" /> Facebook
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-white">
                <Share2 className="h-4 w-4" /> Instagram
              </a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-white">
                <Share2 className="h-4 w-4" /> YouTube
              </a>
            </div>
          </div>
          <div>
            <h4 className="mb-3 font-semibold text-white">Navigation</h4>
            <ul className="space-y-2 text-sm">
              {directLinks.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
              {schoolLinks.slice(0, 3).map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
              {teachingsLinks.slice(0, 1).map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="mb-3 font-semibold text-white">Espace parents</h4>
            <ul className="space-y-2 text-sm">
              {parentLinks.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/personnel" className="hover:text-white">
                  Personnel
                </Link>
              </li>
              <li>
                <Link to="/inscriptions" className="hover:text-white">
                  Inscriptions
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 font-semibold text-white">Contact</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>Lot II M 45, Antananarivo 101</li>
              <li>+261 20 22 123 45</li>
              <li>contact@eduflow.mg</li>
              <li>Lun — Ven : 7h30 — 17h00</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} École Privée EduFlow. Tous droits réservés.
        </div>
      </footer>
    </div>
  )
}
