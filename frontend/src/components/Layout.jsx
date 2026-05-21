import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from './LanguageSwitcher';

const SUPPORT_WHATSAPP = '+996 555 000 000';
const SUPPORT_WHATSAPP_LINK = `https://wa.me/${SUPPORT_WHATSAPP.replace(/\D/g, '')}`;

export default function Layout({ children }) {
  const { user, signOut } = useAuth();
  const { t } = useLanguage();

  const residentLinks = [
    { to: '/resident', label: t('navResidentHome') },
    { to: '/resident/readings', label: t('readings') },
    { to: '/resident/payments', label: t('payments') },
    { to: '/resident/apartment', label: t('myApartment') },
    { to: '/resident/contacts', label: t('contactsUk') },
    { to: '/news', label: t('news') },
    { to: '/tariffs', label: t('tariffs') },
  ];

  const employeeLinks = [
    { to: '/employee', label: t('navEmployeeHome') },
    { to: '/employee/readings', label: t('readings') },
    { to: '/guide', label: t('guide') },
    { to: '/news', label: t('news') },
    { to: '/tariffs', label: t('tariffs') },
  ];

  const adminLinks = [
    { to: '/admin', label: t('navAdminHome') },
    { to: '/admin/users', label: `${t('residents')} / ${t('employees')}` },
    { to: '/admin/readings', label: t('readings') },
    { to: '/admin/tariffs', label: t('tariffs') },
    { to: '/admin/news', label: t('news') },
    { to: '/guide', label: t('guide') },
  ];

  const links = user?.role === 'admin' ? adminLinks : user?.role === 'employee' ? employeeLinks : residentLinks;
  const titleKey = user?.role === 'admin' ? 'pageAdminTitle' : user?.role === 'employee' ? 'pageEmployeeTitle' : 'pageResidentTitle';
  const roleLabel = user?.role === 'admin'
    ? t('admin')
    : user?.role === 'employee'
      ? t('employee')
      : `${t('apartment')} №${user?.apartment_number || '—'} · ${t('accountNumber')}: ${user?.account_number || '—'}`;

  return (
    <div className="app-shell app-shell--top">
      <header className="topbar">
        <div className="topbar__main">
          <div className="brand brand--top">
            <div className="brand__name">{t('appName')}</div>
          </div>

          <nav className="topbar__nav">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/resident' || link.to === '/admin' || link.to === '/employee'}
                className={({ isActive }) => (isActive ? 'nav-link nav-link--active' : 'nav-link')}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="topbar__actions">
          <a className="support-chip" href={SUPPORT_WHATSAPP_LINK} target="_blank" rel="noreferrer">
            WhatsApp: {SUPPORT_WHATSAPP}
          </a>
          <LanguageSwitcher />
          <div className="profile-box profile-box--top">
            <div className="profile-box__name">{user?.name}</div>
            <div className="profile-box__meta">{roleLabel}</div>
          </div>
          <button className="button button--ghost button--compact" onClick={signOut}>
            {t('signOut')}
          </button>
        </div>
      </header>

      <div className="page">
        <header className="page__header">
          <div>
            <h1 className="page__title">{t(titleKey, { name: user?.name })}</h1>
          </div>
        </header>

        <main className="page__content">{children}</main>
      </div>
    </div>
  );
}
