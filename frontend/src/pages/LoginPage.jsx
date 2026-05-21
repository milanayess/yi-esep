import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from '../components/LanguageSwitcher';

const demoAccounts = {
  admin: {
    loginType: 'phone',
    identifier: '+996700000001',
    password: 'Admin-2026',
  },
  employee1: {
    loginType: 'phone',
    identifier: '+996700000101',
    password: 'Employee-01',
  },
  employee2: {
    loginType: 'phone',
    identifier: '+996700000102',
    password: 'Employee-02',
  },
  employee3: {
    loginType: 'phone',
    identifier: '+996700000103',
    password: 'Employee-03',
  },
  residentPhone: {
    loginType: 'phone',
    identifier: '+996700000012',
    password: 'Resident-12',
  },
  residentAccount: {
    loginType: 'account_code',
    identifier: 'MR-00012',
    password: '0012',
  },
};

function routeForRole(role) {
  if (role === 'admin') {
    return '/admin';
  }

  if (role === 'employee') {
    return '/employee';
  }

  return '/resident';
}

function roleFromPath(pathname) {
  if (pathname.startsWith('/admin')) {
    return 'admin';
  }

  if (pathname.startsWith('/employee')) {
    return 'employee';
  }

  return 'resident';
}

function defaultCredentials(role) {
  if (role === 'admin') {
    return demoAccounts.admin;
  }

  if (role === 'employee') {
    return demoAccounts.employee1;
  }

  return demoAccounts.residentPhone;
}

export default function LoginPage({ defaultRole = null }) {
  const { signIn, user, token } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();

  const role = defaultRole || roleFromPath(location.pathname);
  const isResident = role === 'resident';
  const isEmployee = role === 'employee';

  const initialCredentials = useMemo(() => defaultCredentials(role), [role]);

  const [form, setForm] = useState(initialCredentials);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setForm(initialCredentials);
    setError('');
  }, [initialCredentials]);

  if (token && user) {
    return <Navigate to={routeForRole(user.role)} replace />;
  }

  function setResidentLogin(loginType) {
    if (loginType === 'account_code') {
      setForm(demoAccounts.residentAccount);
      return;
    }

    setForm(demoAccounts.residentPhone);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      await signIn(form.identifier.trim(), form.password.trim(), {
        loginType: form.loginType,
        role,
      });
    } catch (err) {
      setError(err?.message || 'Неверные данные для входа.');
    } finally {
      setSubmitting(false);
    }
  }

  const roleTitle = role === 'admin'
    ? 'Администратор'
    : role === 'employee'
      ? 'Сотрудник УК/РСО'
      : 'Жилец';

  const identifierLabel = form.loginType === 'account_code'
    ? 'Номер лицевого счёта'
    : 'Номер телефона';

  const passwordLabel = form.loginType === 'account_code'
    ? 'Код из квитанции'
    : 'Пароль';

  return (
    <div className="auth-page">
      <form className="auth-card auth-card--wide" onSubmit={handleSubmit}>
        <div className="auth-topline">
          <div>
            <h1>{t('appName')}</h1>
            <p className="auth-role-note">{roleTitle}</p>
          </div>

          <LanguageSwitcher variant="light" />
        </div>

        {isResident ? (
          <div className="auth-tabs">
            <button
              type="button"
              className={form.loginType === 'phone' ? 'tab-button tab-button--active' : 'tab-button'}
              onClick={() => setResidentLogin('phone')}
            >
              По телефону
            </button>

            <button
              type="button"
              className={form.loginType === 'account_code' ? 'tab-button tab-button--active' : 'tab-button'}
              onClick={() => setResidentLogin('account_code')}
            >
              По лицевому счёту
            </button>
          </div>
        ) : null}

        {isEmployee ? (
          <div className="demo-account-grid">
            <button type="button" onClick={() => setForm(demoAccounts.employee1)}>Сотрудник 1</button>
            <button type="button" onClick={() => setForm(demoAccounts.employee2)}>Сотрудник 2</button>
            <button type="button" onClick={() => setForm(demoAccounts.employee3)}>Сотрудник 3</button>
          </div>
        ) : null}

        <label className="field">
          <span>{identifierLabel}</span>
          <input
            type="text"
            value={form.identifier}
            onChange={(event) => setForm((prev) => ({ ...prev, identifier: event.target.value }))}
            required
          />
        </label>

        <label className="field">
          <span>{passwordLabel}</span>
          <input
            type="password"
            value={form.password}
            onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
            required
          />
        </label>

        {error ? <div className="form-error">{error}</div> : null}

        <button className="button button--primary" type="submit" disabled={submitting}>
          {submitting ? 'Вход...' : 'Войти'}
        </button>

        {isResident ? (
          <div className="muted">
            Нет аккаунта? <Link to="/register">Зарегистрироваться</Link>
          </div>
        ) : (
          <div className="muted">
            <Link to="/login">Жилец</Link>
            {' · '}
            <Link to="/employee/login">Сотрудник</Link>
            {' · '}
            <Link to="/admin/login">Администратор</Link>
          </div>
        )}
      </form>
    </div>
  );
}
