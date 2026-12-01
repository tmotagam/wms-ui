import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { AuthProvider } from './auth/authprovider';
import RequireAuth from './auth/authchecker';
import RoleGuard from './auth/RoleGuard';
import NavBar from './components/navbar';
import LoginForm from './pages/loginform';
import WarehouseMap from './pages/WarehouseMap';
import ShuttlePage from './pages/shuttle';
import AuditorPage from './pages/auditor';

/**
 * App Root Router
 * - `/login` is public.
 * - All other routes require authentication (<RequireAuth>) and render inside <NavBar />.
 * - Role-specific routes are additionally guarded by <RoleGuard>.
 */
const App: React.FC = () => (
  <BrowserRouter>
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginForm />} />

        <Route
          element={
            <RequireAuth>
              <NavBar />
            </RequireAuth>
          }
        >
          <Route path="/" element={<WarehouseMap />} />
          <Route path="/shuttle" element={<ShuttlePage />} />

          <Route
            path="/audit"
            element={
              <RoleGuard roles={['admin', 'auditor']}>
                <AuditorPage />
              </RoleGuard>
            }
          />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  </BrowserRouter>
);

export default App;
