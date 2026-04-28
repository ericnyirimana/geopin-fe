import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { GoogleOAuthProvider } from '@react-oauth/google';

import { AppLayout } from './components/layout/AppLayout';
import { ProtectedRoute } from './components/shared/ProtectedRoute';
import { RoleGuard } from './components/shared/RoleGuard';

import { LoginPage } from './pages/auth/LoginPage';
import { SignupPage } from './pages/auth/SignupPage';
import { DashboardPage } from './pages/DashboardPage';
import { AddressesPage } from './pages/addresses/AddressesPage';
import { AddressDetailPage } from './pages/addresses/AddressDetailPage';
import { RoutesPage } from './pages/routes/RoutesPage';
import { RouteDetailPage } from './pages/routes/RouteDetailPage';
import { ProfilePage } from './pages/settings/ProfilePage';
import { OrgSettingsPage } from './pages/settings/OrgSettingsPage';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminStatsPage } from './pages/admin/AdminStatsPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminOrgsPage } from './pages/admin/AdminOrgsPage';
import { AdminAuditPage } from './pages/admin/AdminAuditPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

export function App() {
  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />

          {/* Protected app shell */}
          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />

            <Route path="addresses">
              <Route index element={<AddressesPage />} />
              <Route path="new" element={<AddressesPage />} />
              <Route path=":id" element={<AddressDetailPage />} />
            </Route>

            <Route path="routes">
              <Route index element={<RoutesPage />} />
              <Route path=":id" element={<RouteDetailPage />} />
            </Route>

            <Route path="settings" element={<ProfilePage />} />

            <Route
              path="settings/org"
              element={
                <RoleGuard roles={['org_admin', 'super_admin']}>
                  <OrgSettingsPage />
                </RoleGuard>
              }
            />

            {/* Admin section */}
            <Route
              path="admin"
              element={
                <RoleGuard roles={['org_admin', 'super_admin']}>
                  <AdminLayout />
                </RoleGuard>
              }
            >
              <Route index element={<Navigate to="/admin/stats" replace />} />
              <Route path="stats" element={<AdminStatsPage />} />
              <Route path="users" element={<AdminUsersPage />} />
              <Route
                path="organizations"
                element={
                  <RoleGuard roles={['super_admin']}>
                    <AdminOrgsPage />
                  </RoleGuard>
                }
              />
              <Route path="audit" element={<AdminAuditPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
    </GoogleOAuthProvider>
  );
}
