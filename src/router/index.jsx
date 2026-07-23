import { Navigate, Route, Routes } from 'react-router-dom'
import { PublicLayout } from '@/layouts/PublicLayout'
import { AuthLayout } from '@/layouts/AuthLayout'
import { AdminLayout } from '@/layouts/AdminLayout'
import { TeacherLayout } from '@/layouts/TeacherLayout'
import { ProtectedRoute } from '@/features/auth/ProtectedRoute'
import { RoleGuard } from '@/features/auth/RoleGuard'
import { ADMIN_ROLES, ROLES } from '@/utils/constants'

import HomePage from '@/pages/public/HomePage'
import AboutPage from '@/pages/public/AboutPage'
import FormationsPage from '@/pages/public/FormationsPage'
import NewsPage from '@/pages/public/NewsPage'
import NewsDetailPage from '@/pages/public/NewsDetailPage'
import GalleryPage from '@/pages/public/GalleryPage'
import ContactPage from '@/pages/public/ContactPage'
import LoginPage from '@/pages/auth/LoginPage'

import AdminDashboard from '@/pages/admin/AdminDashboard'
import StudentsPage from '@/pages/admin/StudentsPage'
import TeachersPage from '@/pages/admin/TeachersPage'
import ClassesPage from '@/pages/admin/ClassesPage'
import SubjectsPage from '@/pages/admin/SubjectsPage'
import GradesPage from '@/pages/admin/GradesPage'
import ProfilePage from '@/pages/shared/ProfilePage'

import TeacherDashboard from '@/pages/teacher/TeacherDashboard'
import TeacherClassesPage from '@/pages/teacher/TeacherClassesPage'
import TeacherStudentsPage from '@/pages/teacher/TeacherStudentsPage'
import TeacherGradesPage from '@/pages/teacher/TeacherGradesPage'

export default function AppRouter() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="a-propos" element={<AboutPage />} />
        <Route path="formations" element={<FormationsPage />} />
        <Route path="actualites" element={<NewsPage />} />
        <Route path="actualites/:slug" element={<NewsDetailPage />} />
        <Route path="galerie" element={<GalleryPage />} />
        <Route path="contact" element={<ContactPage />} />
      </Route>

      <Route element={<AuthLayout />}>
        <Route path="login" element={<LoginPage />} />
      </Route>

      <Route
        path="admin"
        element={
          <ProtectedRoute>
            <RoleGuard allowedRoles={ADMIN_ROLES}>
              <AdminLayout />
            </RoleGuard>
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="eleves" element={<StudentsPage />} />
        <Route path="enseignants" element={<TeachersPage />} />
        <Route path="classes" element={<ClassesPage />} />
        <Route path="matieres" element={<SubjectsPage />} />
        <Route path="notes" element={<GradesPage />} />
        <Route path="profil" element={<ProfilePage />} />
      </Route>

      <Route
        path="teacher"
        element={
          <ProtectedRoute>
            <RoleGuard allowedRoles={[ROLES.TEACHER]}>
              <TeacherLayout />
            </RoleGuard>
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<TeacherDashboard />} />
        <Route path="classes" element={<TeacherClassesPage />} />
        <Route path="eleves" element={<TeacherStudentsPage />} />
        <Route path="notes" element={<TeacherGradesPage />} />
        <Route path="profil" element={<ProfilePage />} />
      </Route>

      {/* Routes futures : Parent / Élève
      <Route path="parent" element={...} />
      <Route path="eleve" element={...} />
      */}

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
