import { useMemo, useState } from 'react';
import DataTable from '../components/DataTable';
import { useLanguage } from '../context/LanguageContext';

export default function RequestsPage() {
  const { t } = useLanguage();
  const [form, setForm] = useState({ type: 'requestEmergency', description: '' });
  const [message, setMessage] = useState('');
  const [requests, setRequests] = useState([]);

  function handleSubmit(event) {
    event.preventDefault();

    const nextRequest = {
      id: Date.now(),
      date: new Date().toLocaleDateString('ru-RU'),
      type: t(form.type),
      description: form.description,
      status: t('requestStatusAccepted'),
    };

    setRequests((prev) => [nextRequest, ...prev]);
    setForm({ type: 'requestEmergency', description: '' });
    setMessage(t('requestCreated'));
  }

  const rows = useMemo(() => requests, [requests]);

  return (
    <div className="stack">
      {message ? <div className="info-banner">{message}</div> : null}

      <section className="panel">
        <div className="panel__header">
          <h2>{t('createRequest')}</h2>
        </div>

        <form className="stack" onSubmit={handleSubmit}>
          <div className="grid grid--2">
            <label className="field">
              <span>{t('requestType')}</span>
              <select value={form.type} onChange={(event) => setForm((prev) => ({ ...prev, type: event.target.value }))}>
                <option value="requestEmergency">{t('requestEmergency')}</option>
                <option value="requestPlumber">{t('requestPlumber')}</option>
                <option value="requestElectrician">{t('requestElectrician')}</option>
                <option value="requestDataChange">{t('requestDataChange')}</option>
              </select>
            </label>

            <label className="field">
              <span>{t('status')}</span>
              <input value={t('requestStatusAccepted')} disabled />
            </label>
          </div>

          <label className="field">
            <span>{t('requestDescription')}</span>
            <textarea
              rows="4"
              value={form.description}
              onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
              required
            />
          </label>

          <button className="button button--primary" type="submit">{t('createRequest')}</button>
        </form>
      </section>

      <section className="panel">
        <div className="panel__header">
          <h2>{t('requestHistory')}</h2>
        </div>
        <DataTable
          columns={[
            { key: 'date', title: t('date') },
            { key: 'type', title: t('requestType') },
            { key: 'description', title: t('requestDescription') },
            { key: 'status', title: t('status') },
          ]}
          rows={rows}
          emptyText={t('noData')}
        />
      </section>
    </div>
  );
}
