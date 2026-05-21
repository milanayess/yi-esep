import { useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../api/client';
import DataTable from '../components/DataTable';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { currentMonth, formatDate, formatNumber } from '../utils/format';

export default function AdminReadingsPage() {
  const { token, user } = useAuth();
  const { t, resourceName } = useLanguage();
  const [month, setMonth] = useState(currentMonth());
  const [apartment, setApartment] = useState('');
  const [resourceCode, setResourceCode] = useState('');
  const [resources, setResources] = useState([]);
  const [apartments, setApartments] = useState([]);
  const [data, setData] = useState(null);
  const [message, setMessage] = useState('');

  const isEmployee = user?.role === 'employee';

  async function bootstrap() {
    try {
      const endpoint = isEmployee ? '/employee/readings' : '/admin/readings';
      const apartmentEndpoint = isEmployee ? '/employee/apartments' : '/auth/residents';
      const [resourceResponse, apartmentResponse, readingsResponse] = await Promise.all([
        apiFetch('/resources', { token }),
        apiFetch(apartmentEndpoint, { token }),
        apiFetch(
          `${endpoint}?month=${month}${apartment ? `&apartment=${encodeURIComponent(apartment)}` : ''}${
            resourceCode ? `&resource_code=${resourceCode}` : ''
          }`,
          { token },
        ),
      ]);

      setResources(resourceResponse.resources);
      setApartments(apartmentResponse.apartments || apartmentResponse.residents || []);
      setData(readingsResponse);
    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    bootstrap();
  }, [month, apartment, resourceCode, isEmployee]);

  const rows = useMemo(
    () =>
      data?.readings?.map((reading) => ({
        id: reading.id,
        date: formatDate(reading.reading_date),
        resident: isEmployee ? t('ownerHidden') : reading.resident,
        apartment: reading.apartment_number,
        address: reading.address || '—',
        area: reading.area_m2 ? `${formatNumber(reading.area_m2, 2)} м²` : '—',
        people: reading.residents_count || 1,
        resource: resourceName(reading.resource_code, reading.resource_name),
        volume: `${formatNumber(reading.volume, 3)} ${reading.unit}`,
        reading_value: `${formatNumber(reading.reading_value, 3)} ${reading.unit}`,
      })) || [],
    [data, isEmployee, resourceName, t],
  );

  const columns = isEmployee
    ? [
        { key: 'date', title: t('date') },
        { key: 'apartment', title: t('apartment') },
        { key: 'address', title: t('address') },
        { key: 'area', title: t('area') },
        { key: 'people', title: t('residentsCount') },
        { key: 'resource', title: t('resource') },
        { key: 'volume', title: t('consumption') },
        { key: 'reading_value', title: t('finalValue') },
      ]
    : [
        { key: 'date', title: t('date') },
        { key: 'resident', title: t('resident') },
        { key: 'apartment', title: t('apartment') },
        { key: 'address', title: t('address') },
        { key: 'area', title: t('area') },
        { key: 'people', title: t('residentsCount') },
        { key: 'resource', title: t('resource') },
        { key: 'volume', title: t('consumption') },
        { key: 'reading_value', title: t('finalValue') },
      ];

  return (
    <div className="stack">
      <section className="panel">
        <div className="toolbar toolbar--surface">
          <label className="field field--inline">
            <span>{t('month')}</span>
            <input type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
          </label>

          <label className="field field--inline field--wide">
            <span>{t('apartment')}</span>
            <select value={apartment} onChange={(event) => setApartment(event.target.value)}>
              <option value="">{t('allApartments')}</option>
              {apartments.map((item) => (
                <option key={item.id} value={item.apartment_number}>
                  №{item.apartment_number} — {isEmployee ? item.address || `${t('areaM2')}: ${item.area_m2 || '—'}` : item.name}
                </option>
              ))}
            </select>
          </label>

          <label className="field field--inline">
            <span>{t('resource')}</span>
            <select value={resourceCode} onChange={(event) => setResourceCode(event.target.value)}>
              <option value="">{t('allResources')}</option>
              {resources.map((resource) => (
                <option key={resource.code} value={resource.code}>
                  {resourceName(resource.code, resource.name)}
                </option>
              ))}
            </select>
          </label>
        </div>

        {message ? <div className="info-banner">{message}</div> : null}

        <DataTable columns={columns} rows={rows} emptyText={t('noReadings')} />
      </section>
    </div>
  );
}
