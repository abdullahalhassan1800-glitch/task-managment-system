import { type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import { AppLayout } from './components/layout/AppLayout'
import { FullPageLoader } from './components/ui/Spinner'
import { homeForRole } from './lib/navigation'
import { isSupabaseConfigured } from './supabase/config'
import { SetupScreen } from './pages/setup/SetupScreen'
import type { Role } from './types'

import { LoginPage } from './pages/auth/Login'
import { RegisterPage } from './pages/auth/Register'
import { ForgotPasswordPage } from './pages/auth/ForgotPassword'

import { AdminDashboardPage } from './pages/admin/Dashboard'
import { AdminEmployeesPage } from './pages/admin/Employees'
import { AdminEmployeeDetailsPage } from './pages/admin/EmployeeDetails'
import { AdminTasksPage } from './pages/admin/Tasks'
import { CalendarPage } from './pages/shared/Calendar'
import { AdminPerformancePage } from './pages/admin/Performance'
import { AdminReportsPage } from './pages/admin/Reports'
import { AdminSettingsPage } from './pages/admin/Settings'
import { NotificationsPage } from './pages/shared/Notifications'
import { ProfilePage } from './pages/shared/Profile'

import { EmployeeDashboardPage } from './pages/employee/Dashboard'
import { EmployeeTasksPage } from './pages/employee/MyTasks'
import { TaskDetailsPage } from './pages/task/TaskDetails'

function RequireAuth({ children, roles }: { children: ReactNode; roles?: Role[] }) {
  const { user, loading } = useAuth()
  if (loading) return <FullPageLoader label="Loading your workspace..." />
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to={homeForRole(user.role)} replace />
  return <>{children}</>
}

function RoleHome() {
  const { user } = useAuth()
  return <Navigate to={user ? homeForRole(user.role) : '/login'} replace />
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route path="/" element={<RoleHome />} />
        <Route path="/dashboard" element={<RoleHome />} />

        {/* Admin */}
        <Route
          element={
            <RequireAuth roles={['admin']}>
              <AdminDashboardPage />
            </RequireAuth>
          }
          path="/admin/dashboard"
        />
        <Route
          element={
            <RequireAuth roles={['admin']}>
              <AdminEmployeesPage />
            </RequireAuth>
          }
          path="/admin/employees"
        />
        <Route
          element={
            <RequireAuth roles={['admin']}>
              <AdminEmployeeDetailsPage />
            </RequireAuth>
          }
          path="/admin/employees/:id"
        />
        <Route
          element={
            <RequireAuth roles={['admin']}>
              <AdminTasksPage />
            </RequireAuth>
          }
          path="/admin/tasks"
        />
        <Route
          element={
            <RequireAuth roles={['admin']}>
              <TaskDetailsPage />
            </RequireAuth>
          }
          path="/admin/tasks/:id"
        />
        <Route
          element={
            <RequireAuth roles={['admin']}>
              <CalendarPage basePath="/admin" />
            </RequireAuth>
          }
          path="/admin/calendar"
        />
        <Route
          element={
            <RequireAuth roles={['admin']}>
              <AdminPerformancePage />
            </RequireAuth>
          }
          path="/admin/performance"
        />
        <Route
          element={
            <RequireAuth roles={['admin']}>
              <AdminReportsPage />
            </RequireAuth>
          }
          path="/admin/reports"
        />
        <Route
          element={
            <RequireAuth roles={['admin']}>
              <NotificationsPage />
            </RequireAuth>
          }
          path="/admin/notifications"
        />
        <Route
          element={
            <RequireAuth roles={['admin']}>
              <AdminSettingsPage />
            </RequireAuth>
          }
          path="/admin/settings"
        />
        <Route
          element={
            <RequireAuth roles={['admin']}>
              <ProfilePage />
            </RequireAuth>
          }
          path="/admin/profile"
        />

        {/* Employee */}
        <Route
          element={
            <RequireAuth roles={['employee']}>
              <EmployeeDashboardPage />
            </RequireAuth>
          }
          path="/employee/dashboard"
        />
        <Route
          element={
            <RequireAuth roles={['employee']}>
              <EmployeeTasksPage />
            </RequireAuth>
          }
          path="/employee/tasks"
        />
        <Route
          element={
            <RequireAuth roles={['employee']}>
              <TaskDetailsPage />
            </RequireAuth>
          }
          path="/employee/tasks/:id"
        />
        <Route
          element={
            <RequireAuth roles={['employee']}>
              <CalendarPage basePath="/employee" />
            </RequireAuth>
          }
          path="/employee/calendar"
        />
        <Route
          element={
            <RequireAuth roles={['employee']}>
              <NotificationsPage />
            </RequireAuth>
          }
          path="/employee/notifications"
        />
        <Route
          element={
            <RequireAuth roles={['employee']}>
              <ProfilePage />
            </RequireAuth>
          }
          path="/employee/profile"
        />

        <Route path="*" element={<RoleHome />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

function App() {
  if (!isSupabaseConfigured()) {
    return <SetupScreen />
  }
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}

export default App
