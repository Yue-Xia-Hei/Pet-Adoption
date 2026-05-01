import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext';
import ProtectedRoute from './auth/ProtectedRoute';
import Onboarding from './pages/Onboarding';
import Discover from './pages/Discover';
import PetDetail from './pages/PetDetail';
import Apply from './pages/Apply';
import Profile from './pages/Profile';
import ApplicationRecords from './pages/ApplicationRecords';
import Login from './pages/Login';
import Register from './pages/Register';

function HomeRoute() {
  const { isAuthenticated, isReady } = useAuth();

  if (!isReady) {
    return <div className="min-h-screen flex items-center justify-center text-on-surface-variant">正在加载应用...</div>;
  }

  return isAuthenticated ? <Onboarding /> : <Navigate to="/login" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/" element={<HomeRoute />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/discover" element={<Discover />} />
        <Route path="/pet/:id" element={<PetDetail />} />
        <Route path="/apply/:id" element={<Apply />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/applications" element={<ApplicationRecords />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-surface-container-lowest flex justify-center">
      <div className="w-full max-w-md bg-background min-h-screen relative shadow-2xl overflow-x-hidden">
        <AuthProvider>
          <Router>
            <AppRoutes />
          </Router>
        </AuthProvider>
      </div>
    </div>
  );
}
