import { useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../api/client';
import DataTable from '../components/DataTable';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { currentMonth, formatNumber } from '../utils/format';

const initialForm = {
  role: 'resident',
  name: '',
  password: '',
  apartment_number: '',
  account_number: '',
  address: '',
  floor: '',
  area_m2: '',
  residents_count: '1',
  phone: '',
};

function getStatusLabel(user, t) {
  if (user.registration_status === 'pending') {
    return t('statusPending');
  }

  if (user.registration_status === 'blocked' || !user.is_active) {
    return t('statusBlocked');
  }

  return t('statusApproved');
}

export default function AdminUsersPage() {
  const { token } = useAuth();
  const { t } = useLanguage();
  const [month, setMonth] = useState(currentMonth());
  const [residents, setResidents] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  async function loadUsers(selectedMonth = month) {
    try {
      const response = await apiFetch(`/admin/users?month=${selectedMonth}`, { token });
      setResidents(response.residents || response.users || []);
      setEmployees(response.employees || []);
    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    loadUsers(month);
  }, [month]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setMessage('');

    try {
      await apiFetch('/admin/users', {
        method: 'POST',
        token,
        body: {
          ...form,
          floor: form.role === 'resident' && form.floor ? Number(form.floor) : null,
          area_m2: form.role === 'resident' && form.area_m2 ? Number(form.area_m2) : null,
          residents_count: form.role === 'resident' ? Number(form.residents_count || 1) : null,
          apartment_number: form.role === 'resident' ? form.apartment_number : null,
          account_number: form.role === 'resident' ? form.account_number : null,
          address: form.role === 'resident' ? form.address : null,
        },
      });

      setForm(initialForm);
      setMessage(form.role === 'employee' ? t('employeeAdded') : t('residentAdded'));
      await loadUsers(month);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function updateStatus(user, isActive) {
    setUpdatingId(user.id);
    setMessage('');

    try {
      const response = await apiFetch(`/admin/users/${user.id}/status`, {
        method: 'PATCH',
        token,
        body: { is_active: isActive },
      });

      setMessage(response.message || getStatusLabel({ ...user, is_active: isActive }, t));
      await loadUsers(month);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setUpdatingId(null);
    }
  }

  const residentRows = useMemo(
    () =>
      residents.map((user) => ({
        ...user,
        id: user.id,
        name: user.name,
        apartment: user.apartment_number,
        account: user.account_number || '—',
        address: user.address || '—',
        area: user.area_m2 ? `${formatNumber(user.area_m2, 2)} м²` : '—',
        people: user.residents_count || 1,
        month_total: formatNumber(user.month_total, 2),
        month_consumption: formatNumber(user.month_consumption, 3),
        receipt: user.receipt_code || '—',
        status: getStatusLabel(user, t),
      })),
    [residents, t],
  );

  const employeeRows = useMemo(
    () =>
      employees.map((user) => ({
        ...user,
        id: user.id,
        name: user.name,
        phone: user.phone || '—',
        status: getStatusLabel(user, t),
      })),
    [employees, t],
  );


  const actionColumn = {
    key: 'actions',
    title: t('actions'),
    render: (row) => {
      const isUpdating = updatingId === row.id;

      if (row.registration_status === 'pending') {
        return (
          <button className="button button--compact button--primary" type="button" disabled={isUpdating} onClick={() => updateStatus(row, true)}>
            {t('confirmRegistration')}
          </button>
        );
      }

      if (row.is_active) {
        return (
          <button className="button button--compact button--secondary" type="button" disabled={isUpdating} onClick={() => updateStatus(row, false)}>
            {t('blockCabinet')}
          </button>
        );
      }

      return (
        <button className="button button--compact button--primary" type="button" disabled={isUpdating} onClick={() => updateStatus(row, true)}>
          {t('activateCabinet')}
        </button>
      );
    },
  };

  return (
    <div className="stack">
      <section className="panel">
        <div className="panel__header">
          <h2>{t('addResidentEmployee')}</h2>
          <p className="muted">Для входа используются номер телефона и пароль. Email в форме не нужен.</p>
        </div>

        <form className="stack" onSubmit={handleSubmit}>
          <div className="grid grid--2">
            <label className="field">
              <span>{t('role')}</span>
              <select value={form.role} onChange={(event) => setForm((prev) => ({ ...prev, role: event.target.value }))}>
                <option value="resident">{t('resident')}</option>
                <option value="employee">{t('employee')}</option>
              </select>
            </label>

            <label className="field">
              <span>{t('fullName')}</span>
              <input value={form.name} onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))} required />
            </label>


            <label className="field">
              <span>{t('password')} · {t('passwordMin6')}</span>
              <input type="password" minLength="6" value={form.password} onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))} required />
            </label>

            <label className="field">
              <span>{t('phone')}</span>
              <input value={form.phone} onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))} required />
            </label>

            {form.role === 'resident' ? (
              <>
                <label className="field">
                  <span>{t('apartment')}</span>
                  <input value={form.apartment_number} onChange={(event) => setForm((prev) => ({ ...prev, apartment_number: event.target.value }))} required />
                </label>

                <label className="field">
                  <span>{t('accountNumber')}</span>
                  <input value={form.account_number} onChange={(event) => setForm((prev) => ({ ...prev, account_number: event.target.value }))} required />
                </label>

                <label className="field field--span-2">
                  <span>{t('addressFull')}</span>
                  <input value={form.address} onChange={(event) => setForm((prev) => ({ ...prev, address: event.target.value }))} required />
                </label>

                <label className="field">
                  <span>{t('floor')}</span>
                  <input type="number" min="1" max="99" value={form.floor} onChange={(event) => setForm((prev) => ({ ...prev, floor: event.target.value }))} />
                </label>

                <label className="field">
                  <span>{t('areaM2')}</span>
                  <input type="number" step="0.01" min="10" value={form.area_m2} onChange={(event) => setForm((prev) => ({ ...prev, area_m2: event.target.value }))} />
                </label>

                <label className="field">
                  <span>{t('residentsCount')}</span>
                  <input type="number" min="1" max="20" value={form.residents_count} onChange={(event) => setForm((prev) => ({ ...prev, residents_count: event.target.value }))} />
                </label>
              </>
            ) : null}
          </div>

          {message ? <div className="info-banner">{message}</div> : null}

          <button className="button button--primary" type="submit" disabled={submitting}>
            {submitting ? t('creating') : form.role === 'employee' ? t('addEmployee') : t('addResident')}
          </button>
        </form>
      </section>

      <section className="panel">
        <div className="toolbar toolbar--surface">
          <label className="field field--inline">
            <span>{t('month')}</span>
            <input type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
          </label>
        </div>

        <DataTable
          columns={[
            { key: 'name', title: t('resident') },
            { key: 'apartment', title: t('apartment') },
            { key: 'account', title: t('accountNumber') },
            { key: 'address', title: t('address') },
            { key: 'receipt', title: t('receiptCode') },
            { key: 'area', title: t('area') },
            { key: 'people', title: t('residentsCount') },
            { key: 'month_consumption', title: t('consumption') },
            { key: 'month_total', title: t('amount') },
            { key: 'status', title: t('status') },
            actionColumn,
          ]}
          rows={residentRows}
          emptyText={t('noData')}
        />
      </section>

      <section className="panel">
        <div className="panel__header">
          <h2>{t('employees')}</h2>
        </div>
        <DataTable
          columns={[
            { key: 'name', title: t('fullName') },
            { key: 'phone', title: t('phone') },
            { key: 'status', title: t('status') },
            actionColumn,
          ]}
          rows={employeeRows}
          emptyText={t('noData')}
        />
      </section>
    </div>
  );
}
