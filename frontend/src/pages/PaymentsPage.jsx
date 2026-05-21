import { useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../api/client';
import DataTable from '../components/DataTable';
import ReceiptPanel from '../components/ReceiptPanel';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { previousMonth } from '../utils/format';
import { monthLabel } from '../utils/receipt';

function addMonths(month, delta) {
  const [year, monthIndex] = month.split('-').map(Number);
  const date = new Date(year, monthIndex - 1 + delta, 1);

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function paymentStorageKey(accountNumber, month) {
  return `myresource_paid_${accountNumber || 'account'}_${month}`;
}

export default function PaymentsPage() {
  const { token } = useAuth();
  const { t, resourceName } = useLanguage();
  const [month, setMonth] = useState(previousMonth());
  const [data, setData] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [paidMonths, setPaidMonths] = useState({});

  useEffect(() => {
    let ignore = false;

    async function load() {
      setLoading(true);
      setMessage('');

      try {
        const response = await apiFetch(`/dashboard?month=${month}`, { token });

        if (!ignore) {
          setData(response);
          const key = paymentStorageKey(response.user?.account_number, month);
          setPaidMonths((prev) => ({
            ...prev,
            [month]: localStorage.getItem(key) === 'paid',
          }));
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
  }, [month, token]);

  const receiptResources = useMemo(
    () =>
      (data?.resources || []).map((resource) => ({
        ...resource,
        display_name: resourceName(resource.code, resource.name),
      })),
    [data, resourceName],
  );

  const archiveRows = useMemo(
    () => [0, -1, -2, -3].map((delta) => {
      const archiveMonth = addMonths(previousMonth(), delta);
      const key = data?.user?.account_number ? paymentStorageKey(data.user.account_number, archiveMonth) : '';
      const isPaid = archiveMonth === month
        ? Boolean(paidMonths[archiveMonth])
        : key && localStorage.getItem(key) === 'paid';

      return {
        id: archiveMonth,
        month: monthLabel(archiveMonth),
        status: isPaid ? t('paid') : t('unpaid'),
        action: archiveMonth,
      };
    }),
    [data, month, paidMonths, t],
  );

  function handlePayment() {
    const key = paymentStorageKey(data?.user?.account_number, month);
    localStorage.setItem(key, 'paid');
    setPaidMonths((prev) => ({ ...prev, [month]: true }));
    setMessage('Оплата принята в демонстрационном режиме. Статус квитанции изменён на «Оплачено».');
  }

  return (
    <div className="stack">
      <div className="toolbar toolbar--surface">
        <label className="field field--inline">
          <span>{t('month')}</span>
          <input type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
        </label>
      </div>

      {message ? <div className="info-banner">{message}</div> : null}

      {loading ? (
        <div className="empty-block">{t('loading')}</div>
      ) : (
        <>
          <ReceiptPanel
            resident={data?.user}
            month={month}
            period={data?.period}
            resources={receiptResources}
            totals={data?.totals}
            showPayment
            isPaid={Boolean(paidMonths[month])}
            onPay={handlePayment}
          />

          <section className="panel">
            <div className="panel__header">
              <h2>{t('receiptArchive')}</h2>
            </div>
            <DataTable
              columns={[
                { key: 'month', title: t('month') },
                { key: 'status', title: t('status') },
                {
                  key: 'action',
                  title: t('actions'),
                  render: (row) => (
                    <button className="button button--secondary button--compact" type="button" onClick={() => setMonth(row.action)}>
                      Открыть
                    </button>
                  ),
                },
              ]}
              rows={archiveRows}
              emptyText={t('noData')}
            />
          </section>
        </>
      )}
    </div>
  );
}
