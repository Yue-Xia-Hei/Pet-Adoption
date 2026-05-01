import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminAuthProvider, useAdminAuth } from './auth/AdminAuthContext';
import ProtectedRoute from './auth/ProtectedRoute';
import AdminLoginPage from './pages/AdminLoginPage';
import PetManagementPage from './pages/PetManagementPage';
import ApplicationReviewPage from './pages/ApplicationReviewPage';
import UserManagementPage from './pages/UserManagementPage';
import ProfileSettingsPage from './pages/ProfileSettingsPage';

function HomeRoute() {
  const { isAuthenticated, isReady } = useAdminAuth();

  if (!isReady) {
    return <div className="min-h-screen flex items-center justify-center text-on-surface-variant">正在加载控制台...</div>;
  }

  return isAuthenticated ? <Navigate to="/pets" replace /> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AdminAuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<AdminLoginPage />} />
          <Route path="/" element={<HomeRoute />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/pets" element={<PetManagementPage />} />
            <Route path="/applications" element={<ApplicationReviewPage />} />
            <Route path="/users" element={<UserManagementPage />} />
            <Route path="/profile" element={<ProfileSettingsPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AdminAuthProvider>
  );
}
