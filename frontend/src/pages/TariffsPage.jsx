import { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import DataTable from '../components/DataTable';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { currentMonth, formatNumber } from '../utils/format';

export default function TariffsPage() {
  const { token } = useAuth();
  const { t, resourceName } = useLanguage();
  const [month, setMonth] = useState(currentMonth());
  const [tariffs, setTariffs] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    apiFetch(`/tariffs?month=${month}`, { token })
      .then((response) => setTariffs(response.tariffs))
      .catch((error) => setMessage(error.message));
  }, [month]);

  const rows = tariffs.map((tariff) => ({
    ...tariff,
    resource_name: resourceName(tariff.resource_code, tariff.resource_name),
    status: tariff.is_billable === false ? t('heatingOff') : t('active'),
  }));

  return (
    <div className="stack">
      <div className="toolbar toolbar--surface">
        <label className="field field--inline">
          <span>{t('month')}</span>
          <input type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
        </label>
      </div>

      {message ? <div className="info-banner">{message}</div> : null}

      <section className="panel">
        <DataTable
          columns={[
            { key: 'resource_name', title: t('resource') },
            { key: 'title', title: t('tariff') },
            { key: 'price_per_unit', title: t('pricePerUnit'), render: (row) => `${formatNumber(row.price_per_unit, 2)} / ${row.unit}` },
            { key: 'starts_at', title: t('startsAt') },
            { key: 'status', title: t('status') },
          ]}
          rows={rows}
          emptyText={t('noData')}
        />
      </section>
    </div>
  );
}
