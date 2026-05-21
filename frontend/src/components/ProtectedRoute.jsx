import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

function routeForRole(role) {
  if (role === 'admin') {
    return '/admin';
  }

  if (role === 'employee') {
    return '/employee';
  }

  return '/resident';
}

export default function ProtectedRoute({ children, role = null }) {
  const { token, user, loading } = useAuth();
  const { t } = useLanguage();

  if (loading) {
    return <div className="center-screen">{t('loadingProfile')}</div>;
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (role && user.role !== role) {
    return <Navigate to={routeForRole(user.role)} replace />;
  }

  return children;
}
