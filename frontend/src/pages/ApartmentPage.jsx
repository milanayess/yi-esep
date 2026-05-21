import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api/client';
import DataTable from '../components/DataTable';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { currentMonth, formatDate, formatNumber } from '../utils/format';

export default function ApartmentPage() {
  const { token } = useAuth();
  const { t, resourceName } = useLanguage();
  const [data, setData] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const response = await apiFetch(`/dashboard?month=${currentMonth()}`, { token });
        if (!ignore) {
          setData(response);
        }
      } catch (error) {
        if (!ignore) {
          setMessage(error.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, [token]);

  const meterRows = useMemo(
    () =>
      (data?.resources || []).map((resource) => ({
        id: resource.resource_id,
        resource: resourceName(resource.code, resource.name),
        latest: resource.latest_reading
          ? `${formatNumber(resource.latest_reading, 3)} ${resource.unit} (${formatDate(resource.latest_reading_date)})`
          : '—',
      })),
    [data, resourceName],
  );

  return (
    <div className="stack">
      {message ? <div className="info-banner">{message}</div> : null}

      {loading ? (
        <div className="empty-block">{t('loading')}</div>
      ) : (
        <>
          <section className="panel">
            <div className="panel__header">
              <h2>{t('myApartment')}</h2>
            </div>

            <dl className="details-list">
              <div className="details-list__row">
                <dt>{t('apartment')}</dt>
                <dd>№{data?.user?.apartment_number || '—'}</dd>
              </div>
              <div className="details-list__row">
                <dt>{t('address')}</dt>
                <dd>{data?.user?.address || '—'}</dd>
              </div>
              <div className="details-list__row">
                <dt>{t('accountNumber')}</dt>
                <dd>{data?.user?.account_number || '—'}</dd>
              </div>
              <div className="details-list__row">
                <dt>{t('areaM2')}</dt>
                <dd>{data?.user?.area_m2 ? `${formatNumber(data.user.area_m2, 2)} м²` : '—'}</dd>
              </div>
              <div className="details-list__row">
                <dt>{t('residentsCount')}</dt>
                <dd>{data?.user?.residents_count || 1}</dd>
              </div>
            </dl>
          </section>

          <section className="panel">
            <div className="panel__header">
              <h2>Показания по ресурсам</h2>
            </div>
            <DataTable
              columns={[
                { key: 'resource', title: t('resource') },
                { key: 'latest', title: t('latestValue') },
              ]}
              rows={meterRows}
              emptyText={t('noData')}
            />
          </section>

          
        </>
      )}
    </div>
  );
}
