import { useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../api/client';
import DataTable from '../components/DataTable';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { currentMonth, formatDate, formatNumber, toInputDate } from '../utils/format';

const initialForm = {
  resource_code: 'cold_water',
  reading_date: toInputDate(new Date()),
  volume: '',
  reading_value: '',
  note: '',
};

export default function ReadingsPage() {
  const { token } = useAuth();
  const { t, resourceName } = useLanguage();
  const [month, setMonth] = useState(currentMonth());
  const [resourceCode, setResourceCode] = useState('');
  const [resources, setResources] = useState([]);
  const [data, setData] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function bootstrap() {
    const [resourceResponse, readingsResponse] = await Promise.all([
      apiFetch('/resources', { token }),
      apiFetch(`/readings?month=${month}${resourceCode ? `&resource_code=${resourceCode}` : ''}`, { token }),
    ]);

    setResources(resourceResponse.resources);
    setData(readingsResponse);

    if (!form.resource_code && resourceResponse.resources.length) {
      setForm((prev) => ({ ...prev, resource_code: resourceResponse.resources[0].code }));
    }
  }

  useEffect(() => {
    bootstrap().catch((error) => setMessage(error.message));
  }, [month, resourceCode]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setMessage('');

    try {
      const response = await apiFetch('/readings/manual', {
        method: 'POST',
        token,
        body: {
          ...form,
          volume: form.volume ? Number(form.volume) : null,
          reading_value: form.reading_value ? Number(form.reading_value) : null,
        },
      });

      setForm((prev) => ({ ...prev, volume: '', reading_value: '', note: '' }));
      setMessage(response.message || t('readingSaved'));
      await bootstrap();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  const rows = useMemo(
    () =>
      data?.readings?.map((reading) => ({
        id: reading.id,
        date: formatDate(reading.reading_date),
        resource: resourceName(reading.resource_code, reading.resource_name),
        volume: `${formatNumber(reading.volume, 3)} ${reading.unit}`,
        value: `${formatNumber(reading.reading_value, 3)} ${reading.unit}`,
      })) || [],
    [data, resourceName],
  );

  return (
    <div className="stack">
      <section className="panel">
        <div className="panel__header">
          <h2>{t('addManualReading')}</h2>
        </div>

        <form className="stack" onSubmit={handleSubmit}>
          <div className="grid grid--3">
            <label className="field">
              <span>{t('resource')}</span>
              <select value={form.resource_code} onChange={(event) => setForm((prev) => ({ ...prev, resource_code: event.target.value }))}>
                {resources.map((resource) => (
                  <option key={resource.code} value={resource.code}>{resourceName(resource.code, resource.name)}</option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>{t('date')}</span>
              <input type="date" value={form.reading_date} onChange={(event) => setForm((prev) => ({ ...prev, reading_date: event.target.value }))} required />
            </label>

            <label className="field">
              <span>{t('meterFinalValue')}</span>
              <input type="number" step="0.001" min="0" value={form.reading_value} onChange={(event) => setForm((prev) => ({ ...prev, reading_value: event.target.value }))} />
            </label>
          </div>

          {message ? <div className="info-banner">{message}</div> : null}

          <button className="button button--primary" type="submit" disabled={submitting}>
            {submitting ? t('saving') : t('saveReading')}
          </button>
        </form>
      </section>

      <section className="panel">
        <div className="toolbar toolbar--surface">
          <label className="field field--inline">
            <span>{t('month')}</span>
            <input type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
          </label>

          <label className="field field--inline">
            <span>{t('resource')}</span>
            <select value={resourceCode} onChange={(event) => setResourceCode(event.target.value)}>
              <option value="">{t('allResources')}</option>
              {resources.map((resource) => (
                <option key={resource.code} value={resource.code}>{resourceName(resource.code, resource.name)}</option>
              ))}
            </select>
          </label>
        </div>

        <DataTable
          columns={[
            { key: 'date', title: t('date') },
            { key: 'resource', title: t('resource') },
            { key: 'volume', title: t('consumption') },
            { key: 'value', title: t('finalValue') },
          ]}
          rows={rows}
          emptyText={t('noReadings')}
        />
      </section>
    </div>
  );
}
