import { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import DataTable from '../components/DataTable';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { formatNumber, toInputDate } from '../utils/format';

const initialForm = {
  resource_code: 'cold_water',
  title: '',
  price_per_unit: '',
  service_fee: '0',
  starts_at: toInputDate(new Date()),
  ends_at: '',
};

export default function AdminTariffsPage() {
  const { token } = useAuth();
  const { t, resourceName } = useLanguage();
  const [resources, setResources] = useState([]);
  const [tariffs, setTariffs] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function bootstrap() {
    try {
      const [resourceResponse, tariffResponse] = await Promise.all([
        apiFetch('/resources', { token }),
        apiFetch('/admin/tariffs', { token }),
      ]);

      setResources(resourceResponse.resources);
      setTariffs(tariffResponse.tariffs);

      if (resourceResponse.resources.length && !form.resource_code) {
        setForm((prev) => ({ ...prev, resource_code: resourceResponse.resources[0].code }));
      }
    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    bootstrap();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setMessage('');

    try {
      await apiFetch('/admin/tariffs', {
        method: 'POST',
        token,
        body: {
          ...form,
          price_per_unit: Number(form.price_per_unit),
          service_fee: Number(form.service_fee || 0),
          ends_at: form.ends_at || null,
        },
      });

      setForm(initialForm);
      setMessage(t('tariffAdded'));
      await bootstrap();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  const rows = tariffs.map((tariff) => ({
    ...tariff,
    resource_name: resourceName(tariff.resource_code, tariff.resource_name),
  }));

  return (
    <div className="stack">
      <section className="panel">
        <div className="panel__header">
          <h2>{t('addTariff')}</h2>
        </div>

        <form className="stack" onSubmit={handleSubmit}>
          <div className="grid grid--2">
            <label className="field">
              <span>{t('resource')}</span>
              <select value={form.resource_code} onChange={(event) => setForm((prev) => ({ ...prev, resource_code: event.target.value }))}>
                {resources.map((resource) => (
                  <option key={resource.code} value={resource.code}>{resourceName(resource.code, resource.name)}</option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>{t('tariffTitle')}</span>
              <input value={form.title} onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))} required />
            </label>

            <label className="field">
              <span>{t('pricePerUnit')}</span>
              <input type="number" min="0" step="0.01" value={form.price_per_unit} onChange={(event) => setForm((prev) => ({ ...prev, price_per_unit: event.target.value }))} required />
            </label>

            <label className="field">
              <span>{t('serviceFee')}</span>
              <input type="number" min="0" step="0.01" value={form.service_fee} onChange={(event) => setForm((prev) => ({ ...prev, service_fee: event.target.value }))} />
            </label>

            <label className="field">
              <span>{t('startsAt')}</span>
              <input type="date" value={form.starts_at} onChange={(event) => setForm((prev) => ({ ...prev, starts_at: event.target.value }))} required />
            </label>

            <label className="field">
              <span>{t('endsAt')}</span>
              <input type="date" value={form.ends_at} onChange={(event) => setForm((prev) => ({ ...prev, ends_at: event.target.value }))} />
            </label>
          </div>

          {message ? <div className="info-banner">{message}</div> : null}

          <button className="button button--primary" type="submit" disabled={submitting}>
            {submitting ? t('saving') : t('saveTariff')}
          </button>
        </form>
      </section>

      <section className="panel">
        <DataTable
          columns={[
            { key: 'resource_name', title: t('resource') },
            { key: 'title', title: t('tariff') },
            { key: 'price_per_unit', title: t('price'), render: (row) => `${formatNumber(row.price_per_unit, 2)} / ${row.unit}` },
            { key: 'service_fee', title: t('serviceFee'), render: (row) => formatNumber(row.service_fee, 2) },
            { key: 'starts_at', title: t('startsAt') },
            { key: 'ends_at', title: t('endsAt') },
          ]}
          rows={rows}
          emptyText={t('noData')}
        />
      </section>
    </div>
  );
}
