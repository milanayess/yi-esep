import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch, apiUpload } from '../api/client';
import DataTable from '../components/DataTable';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { currentMonth, formatDate, formatDateTime, formatNumber } from '../utils/format';

const SUPPORT_WHATSAPP = '+996 555 000 000';
const SUPPORT_WHATSAPP_LINK = `https://wa.me/${SUPPORT_WHATSAPP.replace(/\D/g, '')}`;

function buildPeakAlerts(resources = [], resourceName, t) {
  return resources
    .map((resource) => {
      const daily = (resource.daily || [])
        .map((item) => ({
          date: item.date,
          volume: Number(item.volume) || 0,
        }))
        .filter((item) => item.volume > 0);

      if (daily.length < 3) {
        return null;
      }

      const total = daily.reduce((sum, item) => sum + item.volume, 0);
      const average = total / daily.length;
      const peak = daily.reduce((max, item) => (item.volume > max.volume ? item : max), daily[0]);
      const threshold = average * 1.35;

      if (!average || peak.volume <= threshold) {
        return null;
      }

      return {
        id: resource.resource_id,
        title: `${t('peakDetected')}: ${resourceName(resource.code, resource.name)}`,
        text: `${t('peakDay')}: ${formatDate(peak.date)} — ${formatNumber(peak.volume, 3)} ${resource.unit}. ${t('dailyAverage')}: ${formatNumber(average, 3)} ${resource.unit}.`,
      };
    })
    .filter(Boolean);
}

export default function ResidentDashboardPage() {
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
    setMessage('');

    try {
      const response = await apiFetch(`/dashboard?month=${selectedMonth}`, { token });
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
          category: 'resident',
          month,
        },
      });

      setMessage(response.message || t('fileUploaded', { name: file.name }));
    } catch (error) {
      setMessage(error.message);
    } finally {
      event.target.value = '';
      setUploading(false);
    }
  }

  const resourceTable = useMemo(() => {
    return (
      data?.resources?.map((resource) => ({
        id: resource.resource_id,
        name: resourceName(resource.code, resource.name),
        consumption: `${formatNumber(resource.consumption, 3)} ${resource.unit}`,
        tariff: `${formatNumber(resource.tariff, 2)} / ${resource.unit}`,
        amount: resource.is_billable ? `${formatNumber(resource.monthly_cost, 2)} сом` : t('heatingOff'),
        latest: resource.latest_reading
          ? `${formatNumber(resource.latest_reading, 3)} (${formatDate(resource.latest_reading_date)})`
          : '—',
      })) || []
    );
  }, [data, resourceName, t]);

  const peakAlerts = useMemo(
    () => buildPeakAlerts(data?.resources || [], resourceName, t),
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
          {uploading ? t('uploading') : t('uploadReadings')}
        </button>
      </div>

      {message ? <div className="info-banner">{message}</div> : null}

      {loading ? (
        <div className="empty-block">{t('loading')}</div>
      ) : (
        <>
          <section className="resident-hero panel">
            <div>
              <p className="eyebrow">{t('totalAmount')}</p>
              <h2>{formatNumber(data?.totals?.amount, 2)} сом</h2>
              <p className="muted">{data?.period?.from} — {data?.period?.to}</p>
            </div>
            <div className="resident-hero__meta">
              <div><strong>{t('apartment')} №{data?.user?.apartment_number || '—'}</strong></div>
              <div>{t('accountNumber')}: {data?.user?.account_number || '—'}</div>
              <div>{t('address')}: {data?.user?.address || '—'}</div>
              <div>{t('areaM2')}: {data?.user?.area_m2 ? `${formatNumber(data.user.area_m2, 2)} м²` : '—'}</div>
              <div>{t('residentsCount')}: {data?.user?.residents_count || 1}</div>
            </div>
          </section>

          <section className="panel">
            <div className="panel__header">
              <h2>{t('quickActions')}</h2>
            </div>
            <div className="quick-actions">
              <button className="button button--primary" type="button" onClick={() => fileInputRef.current?.click()}>
                {t('uploadReadings')}
              </button>
              <Link className="button button--secondary" to="/resident/payments">{t('payOnline')}</Link>
              <a className="button button--secondary" href={SUPPORT_WHATSAPP_LINK} target="_blank" rel="noreferrer">
                {t('contactWhatsapp')}
              </a>
            </div>
          </section>

          <section className="panel">
            <div className="panel__header">
              <h2>{t('peakNotifications')}</h2>
            </div>

            {peakAlerts.length ? (
              <div className="notice-list">
                {peakAlerts.map((alert) => (
                  <div className="notice-card notice-card--warning" key={alert.id}>
                    <strong>{alert.title}</strong>
                    <p>{alert.text}</p>
                    <p>{t('economyRecommendation')}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="notice-card notice-card--success">
                <strong>{t('peakNormal')}</strong>
              </div>
            )}
          </section>

          <section className="panel">
            <div className="panel__header">
              <h2>{t('apartmentResources')}</h2>
            </div>

            <DataTable
              columns={[
                { key: 'name', title: t('resource') },
                { key: 'consumption', title: t('consumption') },
                { key: 'tariff', title: t('tariff') },
                { key: 'amount', title: t('amount') },
                { key: 'latest', title: t('latestValue') },
              ]}
              rows={resourceTable}
              emptyText={t('noData')}
            />
          </section>

          <section className="grid grid--2">
            <div className="panel">
              <div className="panel__header">
                <h2>{t('news')}</h2>
              </div>

              <div className="stack">
                {data?.latest_news?.length ? (
                  data.latest_news.map((item) => (
                    <article className="news-card" key={item.id}>
                      <div className="news-card__meta">
                        {formatDateTime(item.published_at)} {item.is_pinned ? `• ${t('pinned')}` : ''}
                      </div>
                      <h3>{item.title}</h3>
                      <p>{item.excerpt || item.body}</p>
                    </article>
                  ))
                ) : (
                  <div className="empty-block">{t('noNews')}</div>
                )}
              </div>
            </div>

            <div className="panel">
              <div className="panel__header">
                <h2>{t('contactsUk')}</h2>
              </div>
              <div className="contact-list">
                <div><strong>{t('emergencyService')}:</strong> +996 (312) 11-11-11</div>
                <div><strong>{t('callCenter')}:</strong> 105</div>
                <div><strong>{t('supportEmail')}:</strong> uk@domain.kg</div>
                <div><strong>{t('whatsappNumber')}:</strong> {SUPPORT_WHATSAPP}</div>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
