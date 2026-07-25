import { Link, Outlet } from 'react-router-dom'
import { GraduationCap } from 'lucide-react'

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-violet-50">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col lg:flex-row">
        <div className="relative hidden flex-1 overflow-hidden lg:flex">
          <img
            src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1200&q=80"
            alt="Campus EduFlow"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-indigo-950/80 via-indigo-900/50 to-transparent" />
          <div className="relative z-10 mt-auto p-10 text-white">
            <Link to="/" className="mb-6 inline-flex items-center gap-2 font-bold">
              <GraduationCap className="h-6 w-6" />
              École Privée EduFlow
            </Link>
            <h1 className="text-3xl font-bold leading-tight">Espace numérique de l&apos;établissement</h1>
            <p className="mt-3 max-w-md text-indigo-100">
              Accédez à l&apos;administration ou au portail enseignant pour gérer les élèves, classes et notes.
            </p>
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center p-6">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
