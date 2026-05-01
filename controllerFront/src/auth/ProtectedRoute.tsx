import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAdminAuth } from './AdminAuthContext';

export default function ProtectedRoute() {
  const { isAuthenticated, isReady } = useAdminAuth();
  const location = useLocation();

  if (!isReady) {
    return <div className="min-h-screen flex items-center justify-center text-on-surface-variant">正在检查管理员登录状态...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
