import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Bell,
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  School,
  User,
  Users,
  ClipboardList,
  Layers,
  UserX,
  Settings,
  UserRound,
  Wallet,
  Link2,
  Newspaper,
  ShieldCheck,
  FileCheck2,
  CalendarClock,
  Mail,
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { notificationService } from '@/services/notificationService'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { cn } from '@/utils/cn'
import { getInitials, timeAgo } from '@/utils/format'
import { ROLE_LABELS } from '@/utils/constants'
import { SessionCountdown } from '@/components/common/SessionCountdown'
import { isSuperAdmin } from '@/utils/permissions'

const adminLinks = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/eleves', label: 'Élèves', icon: Users },
  { to: '/admin/parents', label: 'Parents', icon: UserRound },
  { to: '/admin/enseignants', label: 'Enseignants', icon: GraduationCap },
  { to: '/admin/affectations', label: 'Affectations', icon: Link2 },
  { to: '/admin/classes', label: 'Classes', icon: School },
  { to: '/admin/matieres', label: 'Matières', icon: BookOpen },
  { to: '/admin/emploi-du-temps', label: 'Emploi du temps', icon: CalendarClock },
  { to: '/admin/notes', label: 'Notes', icon: ClipboardList },
  { to: '/admin/absences', label: 'Absences', icon: UserX },
  { to: '/admin/discipline', label: 'Discipline', icon: ShieldCheck },
  { to: '/admin/ecolage', label: 'Écolage', icon: Wallet },
  { to: '/admin/publications', label: 'Publications', icon: Newspaper },
  { to: '/admin/admissions', label: 'Admissions', icon: FileCheck2 },
  { to: '/admin/communications', label: 'Communications', icon: Mail },
  { to: '/admin/comptes', label: 'Comptes & rôles', icon: ShieldCheck, superOnly: true },
  { to: '/admin/parametres', label: 'Paramètres', icon: Settings, superOnly: true },
  { to: '/admin/profil', label: 'Profil', icon: User },
]

function getAdminLinks(user) {
  const superOnly = isSuperAdmin(user?.role)
  return adminLinks.filter((l) => !l.superOnly || superOnly)
}

function SidebarNav({ links, onNavigate }) {
  return (
    <nav className="space-y-1 px-3 py-4">
      {links.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
              isActive
                ? 'bg-primary text-white shadow-sm'
                : 'text-slate-600 hover:bg-accent hover:text-accent-foreground'
            )
          }
        >
          <Icon className="h-4 w-4" />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}

export function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    let active = true
    notificationService.getForRole('admin').then((items) => {
      if (active) setNotifications(items)
    })
    return () => {
      active = false
    }
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const unread = notifications.filter((n) => !n.read).length

  const handleOpenNotification = (n) => {
    notificationService.markAsRead(n.id)
    if (n.link) navigate(n.link)
    notificationService.getForRole('admin').then(setNotifications)
  }

  const handleMarkAllRead = () => {
    notificationService.markAllRead('admin').then(() =>
      notificationService.getForRole('admin').then(setNotifications)
    )
  }

  const brand = (
    <Link to="/admin/dashboard" className="flex items-center gap-2 px-4 py-5 font-bold">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white">
        <Layers className="h-5 w-5" />
      </div>
      <div>
        <div className="text-sm leading-none">EduFlow</div>
        <div className="text-xs font-normal text-muted-foreground">Administration</div>
      </div>
    </Link>
  )

  const links = getAdminLinks(user)

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-border bg-white lg:block">
        {brand}
        <SidebarNav links={links} />
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent className="p-0">
          {brand}
          <SidebarNav links={links} onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-border bg-white/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileOpen(true)}>
              <Menu />
            </Button>
            <p className="hidden text-sm text-muted-foreground sm:block">
              Bonjour, <span className="font-medium text-foreground">{user?.firstName}</span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                  <Bell className="h-5 w-5" />
                  {unread > 0 && (
                    <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-destructive" />
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                <DropdownMenuItem onClick={handleMarkAllRead}>
                  Tout marquer comme lu
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {notifications.length === 0 ? (
                  <p className="px-3 py-4 text-center text-xs text-muted-foreground">
                    Aucune notification
                  </p>
                ) : (
                  notifications.slice(0, 8).map((n) => (
                    <DropdownMenuItem
                      key={n.id}
                      onClick={() => handleOpenNotification(n)}
                      className="flex flex-col items-start gap-0.5 py-3"
                    >
                      <span className="font-medium">{n.title}</span>
                      <span className="text-xs text-muted-foreground">{n.message}</span>
                      <span className="text-[11px] text-muted-foreground">{timeAgo(n.createdAt)}</span>
                    </DropdownMenuItem>
                  ))
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2 px-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.avatar} />
                    <AvatarFallback>{getInitials(user?.firstName, user?.lastName)}</AvatarFallback>
                  </Avatar>
                  <span className="hidden text-sm font-medium md:inline">{user?.name}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>
                  <div>{user?.name}</div>
                  <div className="text-xs font-normal text-muted-foreground">{ROLE_LABELS[user?.role]}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate('/admin/profil')}>
                  <User className="h-4 w-4" /> Profil
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="h-4 w-4" /> Déconnexion
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
      <SessionCountdown />
    </div>
  )
}
