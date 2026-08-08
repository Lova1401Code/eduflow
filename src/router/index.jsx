import { Navigate, Route, Routes } from 'react-router-dom'
import { PublicLayout } from '@/layouts/PublicLayout'
import { AuthLayout } from '@/layouts/AuthLayout'
import { AdminLayout } from '@/layouts/AdminLayout'
import { TeacherLayout } from '@/layouts/TeacherLayout'
import { ParentLayout } from '@/layouts/ParentLayout'
import { StudentLayout } from '@/layouts/StudentLayout'
import { ProtectedRoute } from '@/features/auth/ProtectedRoute'
import { RoleGuard } from '@/features/auth/RoleGuard'
import { ADMIN_ROLES, ROLES } from '@/utils/constants'

import HomePage from '@/pages/public/HomePage'
import AboutPage from '@/pages/public/AboutPage'
import TeachingsPage from '@/pages/public/TeachingsPage'
import LevelDetailPage from '@/pages/public/LevelDetailPage'
import SeriesDetailPage from '@/pages/public/SeriesDetailPage'
import SchoolLifePage from '@/pages/public/SchoolLifePage'
import AdmissionsPage from '@/pages/public/AdmissionsPage'
import NewsPage from '@/pages/public/NewsPage'
import NewsDetailPage from '@/pages/public/NewsDetailPage'
import GalleryPage from '@/pages/public/GalleryPage'
import ContactPage from '@/pages/public/ContactPage'
import ResultsPage from '@/pages/public/ResultsPage'
import ParentRegisterPage from '@/pages/public/ParentRegisterPage'
import StudentRegisterPage from '@/pages/public/StudentRegisterPage'
import CalendarPage from '@/pages/public/CalendarPage'
import StaffPage from '@/pages/public/StaffPage'
import FaqPage from '@/pages/public/FaqPage'
import DownloadsPage from '@/pages/public/DownloadsPage'
import LoginPage from '@/pages/auth/LoginPage'
import ChangePasswordPage from '@/pages/auth/ChangePasswordPage'
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage'
import ResetPasswordPage from '@/pages/auth/ResetPasswordPage'

import AdminDashboard from '@/pages/admin/AdminDashboard'
import StudentsPage from '@/pages/admin/StudentsPage'
import TeachersPage from '@/pages/admin/TeachersPage'
import ClassesPage from '@/pages/admin/ClassesPage'
import SubjectsPage from '@/pages/admin/SubjectsPage'
import GradesPage from '@/pages/admin/GradesPage'
import AdminAbsencesPage from '@/pages/admin/AdminAbsencesPage'
import ParentsPage from '@/pages/admin/ParentsPage'
import AssignmentsPage from '@/pages/admin/AssignmentsPage'
import PaymentsPage from '@/pages/admin/PaymentsPage'
import AdminNewsPage from '@/pages/admin/AdminNewsPage'
import CommunicationsPage from '@/pages/admin/CommunicationsPage'
import AdminDisciplinePage from '@/pages/admin/AdminDisciplinePage'
import AdminAdmissionsPage from '@/pages/admin/AdminAdmissionsPage'
import AdminTimetablePage from '@/pages/admin/AdminTimetablePage'
import SettingsPage from '@/pages/admin/SettingsPage'
import AdminUsersPage from '@/pages/admin/AdminUsersPage'
import ProfilePage from '@/pages/shared/ProfilePage'
import MessagesPage from '@/pages/shared/MessagesPage'
import DisciplinePage from '@/pages/shared/DisciplinePage'

import TeacherDashboard from '@/pages/teacher/TeacherDashboard'
import TeacherClassesPage from '@/pages/teacher/TeacherClassesPage'
import TeacherStudentsPage from '@/pages/teacher/TeacherStudentsPage'
import TeacherGradesPage from '@/pages/teacher/TeacherGradesPage'
import TeacherHomeworkPage from '@/pages/teacher/TeacherHomeworkPage'
import TeacherSchedulePage from '@/pages/teacher/TeacherSchedulePage'
import TeacherBadgePage from '@/pages/teacher/TeacherBadgePage'
import TeacherAbsencesPage from '@/pages/teacher/TeacherAbsencesPage'

import ParentDashboard from '@/pages/parent/ParentDashboard'
import ParentGradesPage from '@/pages/parent/ParentGradesPage'
import ParentBulletinsPage from '@/pages/parent/ParentBulletinsPage'
import ParentHomeworkPage from '@/pages/parent/ParentHomeworkPage'
import ParentAbsencesPage from '@/pages/parent/ParentAbsencesPage'
import ParentPaymentsPage from '@/pages/parent/ParentPaymentsPage'

import StudentDashboard from '@/pages/student/StudentDashboard'
import StudentGradesPage from '@/pages/student/StudentGradesPage'
import StudentBulletinsPage from '@/pages/student/StudentBulletinsPage'
import StudentHomeworkPage from '@/pages/student/StudentHomeworkPage'
import StudentBadgePage from '@/pages/student/StudentBadgePage'
import StudentSchedulePage from '@/pages/student/StudentSchedulePage'
import StudentAbsencesPage from '@/pages/student/StudentAbsencesPage'

export default function AppRouter() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="a-propos" element={<AboutPage />} />
        <Route path="enseignements" element={<TeachingsPage />} />
        <Route path="enseignements/lycee/:serie" element={<SeriesDetailPage />} />
        <Route path="enseignements/:slug" element={<LevelDetailPage />} />
        <Route path="vie-scolaire" element={<SchoolLifePage />} />
        <Route path="inscriptions" element={<AdmissionsPage />} />
        <Route path="espace/parent/inscription" element={<ParentRegisterPage />} />
        <Route path="espace/eleve/inscription" element={<StudentRegisterPage />} />
        <Route path="actualites" element={<NewsPage />} />
        <Route path="actualites/:slug" element={<NewsDetailPage />} />
        <Route path="galerie" element={<GalleryPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="resultats" element={<ResultsPage />} />
        <Route path="calendrier" element={<CalendarPage />} />
        <Route path="personnel" element={<StaffPage />} />
        <Route path="faq" element={<FaqPage />} />
        <Route path="telechargements" element={<DownloadsPage />} />
        <Route path="espace/parent" element={<Navigate to="/login" replace />} />
        <Route path="espace/eleve" element={<Navigate to="/login" replace />} />
        <Route path="formations" element={<Navigate to="/enseignements" replace />} />
      </Route>

      <Route element={<AuthLayout />}>
        <Route path="login" element={<LoginPage />} />
        <Route path="mot-de-passe-oublie" element={<ForgotPasswordPage />} />
        <Route path="reinitialiser-mot-de-passe" element={<ResetPasswordPage />} />
        <Route
          path="changer-mot-de-passe"
          element={
            <ProtectedRoute>
              <ChangePasswordPage />
            </ProtectedRoute>
          }
        />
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
        <Route path="affectations" element={<AssignmentsPage />} />
        <Route path="parents" element={<ParentsPage />} />
        <Route path="notes" element={<GradesPage />} />
        <Route path="absences" element={<AdminAbsencesPage />} />
        <Route path="ecolage" element={<PaymentsPage />} />
        <Route path="publications" element={<AdminNewsPage />} />
        <Route path="admissions" element={<AdminAdmissionsPage />} />
        <Route path="communications" element={<CommunicationsPage />} />
        <Route path="emploi-du-temps" element={<AdminTimetablePage />} />
        <Route path="discipline" element={<AdminDisciplinePage />} />
        <Route
          path="parametres"
          element={
            <RoleGuard allowedRoles={[ROLES.SUPER_ADMIN]}>
              <SettingsPage />
            </RoleGuard>
          }
        />
        <Route
          path="comptes"
          element={
            <RoleGuard allowedRoles={[ROLES.SUPER_ADMIN]}>
              <AdminUsersPage />
            </RoleGuard>
          }
        />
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
        <Route path="devoirs" element={<TeacherHomeworkPage />} />
        <Route path="emploi-du-temps" element={<TeacherSchedulePage />} />
        <Route path="absences" element={<TeacherAbsencesPage />} />
        <Route path="messages" element={<MessagesPage />} />
        <Route path="discipline" element={<DisciplinePage />} />
        <Route path="badge" element={<TeacherBadgePage />} />
        <Route path="profil" element={<ProfilePage />} />
      </Route>

      <Route
        path="parent"
        element={
          <ProtectedRoute>
            <RoleGuard allowedRoles={[ROLES.PARENT]}>
              <ParentLayout />
            </RoleGuard>
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<ParentDashboard />} />
        <Route path="notes" element={<ParentGradesPage />} />
        <Route path="bulletins" element={<ParentBulletinsPage />} />
        <Route path="devoirs" element={<ParentHomeworkPage />} />
        <Route path="messages" element={<MessagesPage />} />
        <Route path="ecolage" element={<ParentPaymentsPage />} />
        <Route path="absences" element={<ParentAbsencesPage />} />
        <Route path="discipline" element={<DisciplinePage />} />
        <Route path="profil" element={<ProfilePage />} />
      </Route>

      <Route
        path="student"
        element={
          <ProtectedRoute>
            <RoleGuard allowedRoles={[ROLES.STUDENT]}>
              <StudentLayout />
            </RoleGuard>
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="notes" element={<StudentGradesPage />} />
        <Route path="bulletins" element={<StudentBulletinsPage />} />
        <Route path="devoirs" element={<StudentHomeworkPage />} />
        <Route path="messages" element={<MessagesPage />} />
        <Route path="absences" element={<StudentAbsencesPage />} />
        <Route path="discipline" element={<DisciplinePage />} />
        <Route path="badge" element={<StudentBadgePage />} />
        <Route path="emploi-du-temps" element={<StudentSchedulePage />} />
        <Route path="profil" element={<ProfilePage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
