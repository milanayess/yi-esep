import { useEffect, useMemo, useRef, useState } from 'react';
import { apiFetch, apiUpload } from '../api/client';
import DataTable from '../components/DataTable';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { currentMonth, formatDate, formatNumber } from '../utils/format';

export default function AdminDashboardPage() {
  const { token } = useAuth();
  const { t, resourceName } = useLanguage();
  const [month, setMonth] = useState(currentMonth());
  const [data, setData] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  async function loadDashboard(selectedMonth = month) {
    setLoading(true);

    try {
      const response = await apiFetch(`/admin/dashboard?month=${selectedMonth}`, { token });
      setData(response);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard(month);
  }, [month]);

  async function handleFileSelected(event) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setUploading(true);
    setMessage('');

    try {
      const response = await apiUpload('/readings/upload', {
        token,
        file,
        extraFields: {
          category: 'admin',
          month,
        },
      });

      setMessage(response.message || t('fileUploadedSystem', { name: file.name }));
    } catch (error) {
      setMessage(error.message);
    } finally {
      event.target.value = '';
      setUploading(false);
    }
  }

  const resourceRows = useMemo(
    () =>
      data?.resources?.map((resource) => ({
        ...resource,
        resource_name: resourceName(resource.resource_code, resource.resource_name),
        consumption: `${formatNumber(resource.total_consumption, 3)} ${resource.unit}`,
        tariff: `${formatNumber(resource.tariff, 2)} / ${resource.unit}`,
        amount: resource.is_billable ? `${formatNumber(resource.estimated_amount, 2)} сом` : t('heatingOff'),
      })) || [],
    [data, resourceName, t],
  );

  return (
    <div className="stack">
      <div className="toolbar toolbar--surface">
        <label className="field field--inline">
          <span>{t('month')}</span>
          <input type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
        </label>

        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.xlsx,.xls,.pdf,.jpg,.jpeg,.png"
          className="hidden-input"
          onChange={handleFileSelected}
        />

        <button
          className="button button--primary"
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? t('uploading') : t('uploadFileReadings')}
        </button>
      </div>

      {message ? <div className="info-banner">{message}</div> : null}
      {loading ? (
        <div className="empty-block">{t('loading')}</div>
      ) : (
        <>
          <section className="panel">
            <div className="panel__header">
              <h2>{t('houseAggregated')}</h2>
            </div>

            <DataTable
              columns={[
                { key: 'resource_name', title: t('resource') },
                { key: 'consumption', title: t('consumption') },
                { key: 'tariff', title: t('tariff') },
                { key: 'amount', title: t('amount') },
              ]}
              rows={resourceRows}
              emptyText={t('noData')}
            />
          </section>

          <section className="grid grid--2">
            <div className="panel">
              <div className="panel__header">
                <h2>{t('topConsumers')}</h2>
              </div>

              <DataTable
                columns={[
                  { key: 'name', title: t('resident') },
                  { key: 'apartment_number', title: t('apartment') },
                  {
                    key: 'total_consumption',
                    title: t('consumption'),
                    render: (row) => formatNumber(row.total_consumption, 3),
                  },
                ]}
                rows={data?.top_consumers || []}
                emptyText={t('noData')}
              />
            </div>

            <div className="panel">
              <div className="panel__header">
                <h2>{t('latestReadings')}</h2>
              </div>

              <DataTable
                columns={[
                  { key: 'resident', title: t('resident') },
                  { key: 'apartment_number', title: t('apartment') },
                  { key: 'resource_name', title: t('resource'), render: (row) => resourceName(row.resource_code, row.resource_name) },
                  {
                    key: 'volume',
                    title: t('consumption'),
                    render: (row) => `${formatNumber(row.volume, 3)} ${row.unit}`,
                  },
                  {
                    key: 'reading_date',
                    title: t('date'),
                    render: (row) => formatDate(row.reading_date),
                  },
                ]}
                rows={data?.latest_readings || []}
                emptyText={t('noReadings')}
              />
            </div>
          </section>
        </>
      )}
    </div>
  );
}
