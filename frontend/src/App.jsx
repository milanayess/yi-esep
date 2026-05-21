import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import { useLanguage } from './context/LanguageContext';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminNewsPage from './pages/AdminNewsPage';
import AdminReadingsPage from './pages/AdminReadingsPage';
import AdminTariffsPage from './pages/AdminTariffsPage';
import AdminUsersPage from './pages/AdminUsersPage';
import ApartmentPage from './pages/ApartmentPage';
import CalculatorPage from './pages/CalculatorPage';
import ContactsPage from './pages/ContactsPage';
import EmployeeDashboardPage from './pages/EmployeeDashboardPage';
import GuidePage from './pages/GuidePage';
import LoginPage from './pages/LoginPage';
import NewsPage from './pages/NewsPage';
import PaymentsPage from './pages/PaymentsPage';
import ReadingsPage from './pages/ReadingsPage';
import RegisterPage from './pages/RegisterPage';
import ResidentDashboardPage from './pages/ResidentDashboardPage';
import TariffsPage from './pages/TariffsPage';

function routeForRole(role) {
  if (role === 'admin') {
    return '/admin';
  }

  if (role === 'employee') {
    return '/employee';
  }

  return '/resident';
}

function HomeRedirect() {
  const { user, token, loading } = useAuth();
  const { t } = useLanguage();

  if (loading) {
    return <div className="center-screen">{t('loading')}</div>;
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={routeForRole(user.role)} replace />;
}

function GuestRoute({ children }) {
  const { user, token } = useAuth();

  if (token && user) {
    return <Navigate to={routeForRole(user.role)} replace />;
  }

  return children;
}

function Shell({ children, role = null }) {
  return (
    <ProtectedRoute role={role}>
      <Layout>{children}</Layout>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        }
      />
      <Route
        path="/employee/login"
        element={
          <GuestRoute>
            <LoginPage defaultRole="employee" />
          </GuestRoute>
        }
      />
      <Route
        path="/admin/login"
        element={
          <GuestRoute>
            <LoginPage defaultRole="admin" />
          </GuestRoute>
        }
      />

      <Route
        path="/register"
        element={
          <GuestRoute>
            <RegisterPage />
          </GuestRoute>
        }
      />

      <Route path="/" element={<HomeRedirect />} />

      <Route
        path="/resident"
        element={
          <Shell role="resident">
            <ResidentDashboardPage />
          </Shell>
        }
      />
      <Route
        path="/resident/readings"
        element={
          <Shell role="resident">
            <ReadingsPage />
          </Shell>
        }
      />
      <Route
        path="/resident/payments"
        element={
          <Shell role="resident">
            <PaymentsPage />
          </Shell>
        }
      />
      <Route
        path="/resident/apartment"
        element={
          <Shell role="resident">
            <ApartmentPage />
          </Shell>
        }
      />
      <Route
        path="/resident/contacts"
        element={
          <Shell role="resident">
            <ContactsPage />
          </Shell>
        }
      />
      <Route
        path="/resident/calculator"
        element={
          <Shell role="resident">
            <CalculatorPage />
          </Shell>
        }
      />

      <Route
        path="/employee"
        element={
          <Shell role="employee">
            <EmployeeDashboardPage />
          </Shell>
        }
      />
      <Route
        path="/employee/readings"
        element={
          <Shell role="employee">
            <AdminReadingsPage />
          </Shell>
        }
      />

      <Route
        path="/news"
        element={
          <Shell>
            <NewsPage />
          </Shell>
        }
      />
      <Route
        path="/tariffs"
        element={
          <Shell>
            <TariffsPage />
          </Shell>
        }
      />
      <Route
        path="/guide"
        element={
          <Shell>
            <GuidePage />
          </Shell>
        }
      />

      <Route
        path="/admin"
        element={
          <Shell role="admin">
            <AdminDashboardPage />
          </Shell>
        }
      />
      <Route
        path="/admin/users"
        element={
          <Shell role="admin">
            <AdminUsersPage />
          </Shell>
        }
      />
      <Route
        path="/admin/readings"
        element={
          <Shell role="admin">
            <AdminReadingsPage />
          </Shell>
        }
      />
      <Route
        path="/admin/tariffs"
        element={
          <Shell role="admin">
            <AdminTariffsPage />
          </Shell>
        }
      />
      <Route
        path="/admin/news"
        element={
          <Shell role="admin">
            <AdminNewsPage />
          </Shell>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
