import { useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../api/client';
import DataTable from '../components/DataTable';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { currentMonth, formatNumber } from '../utils/format';

export default function CalculatorPage() {
  const { token } = useAuth();
  const { t, resourceName } = useLanguage();
  const [month, setMonth] = useState(currentMonth());
  const [tariffs, setTariffs] = useState([]);
  const [consumption, setConsumption] = useState({});
  const [message, setMessage] = useState('');

  useEffect(() => {
    apiFetch(`/tariffs?month=${month}`, { token })
      .then((response) => {
        setTariffs(response.tariffs);
        setConsumption((prev) => {
          const next = { ...prev };

          response.tariffs.forEach((tariff) => {
            next[tariff.resource_code] = next[tariff.resource_code] ?? '';
          });

          return next;
        });
      })
      .catch((error) => setMessage(error.message));
  }, [month]);

  const calculation = useMemo(() => {
    const rows = tariffs.map((tariff) => {
      const volume = Number(consumption[tariff.resource_code] || 0);
      const isBillable = tariff.is_billable !== false;
      const amount = isBillable
        ? volume * Number(tariff.price_per_unit)
        : 0;

      return {
        id: tariff.id,
        resource: resourceName(tariff.resource_code, tariff.resource_name),
        unit: tariff.unit,
        tariff: `${formatNumber(tariff.price_per_unit, 2)} / ${tariff.unit}`,
        volume,
        amount,
        status: isBillable ? t('active') : t('heatingOff'),
      };
    });

    return {
      rows,
      totalAmount: rows.reduce((sum, item) => sum + item.amount, 0),
      totalVolume: rows.reduce((sum, item) => sum + item.volume, 0),
    };
  }, [tariffs, consumption, resourceName, t]);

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
        <div className="panel__header">
          <h2>{t('calculatorTitle')}</h2>
          <p className="muted">{t('calculatorDescription')}</p>
        </div>

        <div className="grid grid--2">
          {tariffs.map((tariff) => (
            <label className="field" key={tariff.id}>
              <span>
                {resourceName(tariff.resource_code, tariff.resource_name)} ({tariff.unit})
              </span>
              <input
                type="number"
                step="0.001"
                min="0"
                value={consumption[tariff.resource_code] ?? ''}
                onChange={(event) =>
                  setConsumption((prev) => ({
                    ...prev,
                    [tariff.resource_code]: event.target.value,
                  }))
                }
              />
            </label>
          ))}
        </div>

        <DataTable
          columns={[
            { key: 'resource', title: t('resource') },
            { key: 'tariff', title: t('tariff') },
            { key: 'volume', title: t('consumption'), render: (row) => `${formatNumber(row.volume, 3)} ${row.unit}` },
            { key: 'amount', title: t('amount'), render: (row) => `${formatNumber(row.amount, 2)} сом` },
            { key: 'status', title: t('status') },
          ]}
          rows={calculation.rows}
          emptyText={t('noData')}
        />
      </section>
    </div>
  );
}
