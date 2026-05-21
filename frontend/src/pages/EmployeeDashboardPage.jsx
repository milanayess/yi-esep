import { useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../api/client';
import AnimatedBarsChart from '../components/AnimatedBarsChart';
import AnimatedLineChart from '../components/AnimatedLineChart';
import DataTable from '../components/DataTable';
import ReceiptPanel from '../components/ReceiptPanel';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { buildResidentGroupedResources, buildResidentTrendPoints } from '../utils/charts';
import { formatDate, formatNumber, previousMonth } from '../utils/format';

export default function EmployeeDashboardPage() {
  const { token } = useAuth();
  const { t, resourceName } = useLanguage();
  const [month, setMonth] = useState(previousMonth());
  const [apartment, setApartment] = useState('');
  const [data, setData] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadDashboard(selectedMonth = month, selectedApartment = apartment) {
    setLoading(true);
    setMessage('');

    try {
      const response = await apiFetch(
        `/employee/dashboard?month=${selectedMonth}${selectedApartment ? `&apartment=${encodeURIComponent(selectedApartment)}` : ''}`,
        { token },
      );

      setData(response);

      if (!selectedApartment && response.selected_resident?.apartment_number) {
        setApartment(response.selected_resident.apartment_number);
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard(month, apartment);
  }, [month, apartment]);

  const selected = data?.selected_resident;
  const groupedConsumption = useMemo(() => buildResidentGroupedResources(data?.resources || []), [data]);
  const groupedTrends = useMemo(() => buildResidentTrendPoints(data?.resources || []), [data]);

  const resourceRows = useMemo(
    () =>
      data?.resources?.map((resource) => ({
        id: resource.resource_id,
        name: resourceName(resource.code, resource.name),
        consumption: `${formatNumber(resource.consumption, 3)} ${resource.unit}`,
        tariff: `${formatNumber(resource.tariff, 2)} / ${resource.unit}`,
        amount: resource.is_billable ? `${formatNumber(resource.monthly_cost, 2)} сом` : t('heatingOff'),
      })) || [],
    [data, resourceName, t],
  );

  const readingRows = useMemo(
    () =>
      (data?.readings || [])
        .filter((reading) => String(reading.apartment_number) === String(apartment))
        .map((reading) => ({
          id: reading.id,
          date: formatDate(reading.reading_date),
          resource: resourceName(reading.resource_code, reading.resource_name),
          volume: `${formatNumber(reading.volume, 3)} ${reading.unit}`,
          value: `${formatNumber(reading.reading_value, 3)} ${reading.unit}`,
        })) || [],
    [data, resourceName, apartment],
  );

  return (
    <div className="stack">
      <div className="toolbar toolbar--surface">
        <label className="field field--inline">
          <span>{t('month')}</span>
          <input type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
        </label>

        <label className="field field--inline field--wide">
          <span>{t('chooseApartment')}</span>
          <select value={apartment} onChange={(event) => setApartment(event.target.value)}>
            {(data?.apartments || []).map((item) => (
              <option key={item.id} value={item.apartment_number}>
                №{item.apartment_number} — {item.address || `${t('areaM2')}: ${item.area_m2 || '—'}`}
              </option>
            ))}
          </select>
        </label>
      </div>

      {message ? <div className="info-banner">{message}</div> : null}

      {loading ? (
        <div className="empty-block">{t('loading')}</div>
      ) : (
        <>
          <section className="selection-summary panel panel--compact">
            <div>
              <strong>{t('apartment')} №{selected?.apartment_number || '—'} · {t('accountNumber')}: {selected?.account_number || '—'}</strong>
              <p className="muted">
                {t('address')}: {selected?.address || '—'} · {t('floor')}: {selected?.floor || '—'} · {t('areaM2')}: {selected?.area_m2 ? `${formatNumber(selected.area_m2, 2)} м²` : '—'} · {t('residentsCount')}: {selected?.residents_count || 1}
              </p>
            </div>
            <div className="selection-summary__amount">
              <span>{t('totalAmount')}</span>
              <strong>{formatNumber(data?.totals?.amount, 2)} сом</strong>
            </div>
          </section>

          <ReceiptPanel
            resident={selected}
            month={month}
            period={data?.period}
            resources={(data?.resources || []).map((resource) => ({
              ...resource,
              display_name: resourceName(resource.code, resource.name),
            }))}
            totals={data?.totals}
          />

          <section className="panel">
            <div className="panel__header">
              <h2>{t('selectedApartmentConsumption')}</h2>
              <p className="muted">{t('chartsStaffOnly')}</p>
            </div>

            <div className="grid grid--2">
              <AnimatedBarsChart
                title={t('selectedApartmentConsumption')}
                subtitle={`${t('totalConsumption')}: ${formatNumber(data?.totals?.consumption, 3)}`}
                items={groupedConsumption}
                emptyText={t('noData')}
              />

              <div className="stack chart-stack">
                {groupedTrends.map((group) => (
                  <AnimatedLineChart
                    key={group.key}
                    title={`${resourceName(group.key, group.label)}: ${t('date')}`}
                    subtitle={t('consumption')}
                    points={group.points}
                    unit={group.unit}
                  />
                ))}
              </div>
            </div>
          </section>

          <section className="panel">
            <DataTable
              columns={[
                { key: 'name', title: t('resource') },
                { key: 'consumption', title: t('consumption') },
                { key: 'tariff', title: t('tariff') },
                { key: 'amount', title: t('amount') },
              ]}
              rows={resourceRows}
              emptyText={t('noData')}
            />
          </section>

          <section className="panel">
            <div className="panel__header">
              <h2>{t('latestReadings')}</h2>
            </div>
            <DataTable
              columns={[
                { key: 'date', title: t('date') },
                { key: 'resource', title: t('resource') },
                { key: 'volume', title: t('consumption') },
                { key: 'value', title: t('value') },
              ]}
              rows={readingRows}
              emptyText={t('noReadings')}
            />
          </section>
        </>
      )}
    </div>
  );
}
