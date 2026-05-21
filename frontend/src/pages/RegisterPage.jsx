import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from '../components/LanguageSwitcher';

const initialForm = {
  name: '',
  phone: '',
  password: '',
  address: '',
  apartment_number: '',
  account_number: '',
  floor: '',
  area_m2: '',
  residents_count: '1',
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

export default function RegisterPage() {
  const { signUp, user, token } = useAuth();
  const { t } = useLanguage();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (token && user) {
    return <Navigate to={routeForRole(user.role)} replace />;
  }

  function updateField(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setMessage('');

    try {
      const response = await signUp({
        ...form,
        floor: form.floor ? Number(form.floor) : null,
        area_m2: form.area_m2 ? Number(form.area_m2) : null,
        residents_count: form.residents_count ? Number(form.residents_count) : 1,
      });
      setForm(initialForm);
      setMessage(response.message || 'Заявка отправлена администратору.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card auth-card--wide" onSubmit={handleSubmit}>
        <div className="auth-topline">
          <div>
            <h1>{t('registerResident')}</h1>
            <p className="auth-role-note">Регистрация по телефону и лицевому счёту</p>
          </div>
          <LanguageSwitcher variant="light" />
        </div>

        <div className="grid grid--2">
          <label className="field">
            <span>{t('fullName')}</span>
            <input name="name" value={form.name} onChange={updateField} required />
          </label>

          <label className="field">
            <span>{t('phone')}</span>
            <input name="phone" value={form.phone} onChange={updateField} required />
          </label>

          <label className="field">
            <span>{t('password')} · {t('passwordMin6')}</span>
            <input type="password" name="password" minLength="6" value={form.password} onChange={updateField} required />
          </label>

          <label className="field">
            <span>{t('accountNumber')}</span>
            <input name="account_number" value={form.account_number} onChange={updateField} required />
          </label>

          <label className="field field--span-2">
            <span>{t('addressFull')}</span>
            <input name="address" value={form.address} onChange={updateField} required />
          </label>

          <label className="field">
            <span>{t('apartment')}</span>
            <input name="apartment_number" value={form.apartment_number} onChange={updateField} required />
          </label>

          <label className="field">
            <span>{t('floor')}</span>
            <input type="number" min="1" max="99" name="floor" value={form.floor} onChange={updateField} />
          </label>

          <label className="field">
            <span>{t('areaM2')}</span>
            <input type="number" step="0.01" min="10" name="area_m2" value={form.area_m2} onChange={updateField} />
          </label>

          <label className="field">
            <span>{t('residentsCount')}</span>
            <input type="number" min="1" max="20" name="residents_count" value={form.residents_count} onChange={updateField} />
          </label>
        </div>

        {message ? <div className="info-banner">{message}</div> : null}
        {error ? <div className="form-error">{error}</div> : null}

        <button className="button button--primary" type="submit" disabled={submitting}>
          {submitting ? t('creating') : t('createCabinet')}
        </button>

        <div className="muted">
          {t('alreadyAccount')} <Link to="/login">{t('login')}</Link>
        </div>
      </form>
    </div>
  );
}
