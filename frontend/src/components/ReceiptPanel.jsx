import { useMemo, useState } from 'react';
import { downloadReceiptPdf, monthLabel, normalizeReceiptRows } from '../utils/receipt';
import { formatNumber } from '../utils/format';

function money(value) {
  return `${formatNumber(Number(value || 0), 2)} сом`;
}

function readingValue(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return '—';
  }

  return formatNumber(Number(value), 3);
}

export default function ReceiptPanel({
  resident,
  month,
  period,
  resources = [],
  totals = {},
  showPayment = false,
  isPaid = false,
  onPay = null,
}) {
  const [downloading, setDownloading] = useState(false);
  const rows = useMemo(() => normalizeReceiptRows(resources), [resources]);
  const totalAmount = Number(totals?.amount ?? rows.reduce((sum, row) => sum + row.toPay, 0));

  async function handleDownload() {
    setDownloading(true);

    try {
      await downloadReceiptPdf({
        resident,
        month,
        period,
        resources,
        totals: { amount: totalAmount },
      });
    } finally {
      setDownloading(false);
    }
  }

  return (
    <section className="panel receipt-panel">
      <div className="panel__header receipt-header-row">
        <div>
          <h2>Квитанция за прошедший месяц</h2>
          <p className="muted">{monthLabel(month)} · {period?.from || '—'} — {period?.to || '—'}</p>
        </div>

        <div className="receipt-actions">
          <button className="button button--secondary" type="button" onClick={handleDownload} disabled={downloading || !rows.length}>
            {downloading ? 'Формирование...' : 'Скачать квитанцию'}
          </button>

          {showPayment ? (
            <button className="button button--primary" type="button" onClick={onPay} disabled={isPaid || !rows.length}>
              {isPaid ? 'Оплачено' : 'Оплатить'}
            </button>
          ) : null}
        </div>
      </div>

      <div className="receipt-card">
        <div className="receipt-card__top">
          <div>
            <div className="receipt-card__title">ИЗВЕЩЕНИЕ-КВИТАНЦИЯ</div>
            <div className="receipt-card__period">за {monthLabel(month)}</div>
          </div>
          <div className="receipt-card__right">
            <strong>Лицевой счёт: {resident?.account_number || '—'}</strong>
            <span>Квартира №{resident?.apartment_number || '—'}</span>
          </div>
        </div>

        <div className="receipt-meta">
          <div><strong>Плательщик:</strong> {resident?.name || (resident?.apartment_number ? `Квартира №${resident.apartment_number}` : '—')}</div>
          <div><strong>Адрес:</strong> {resident?.address || '—'}</div>
          <div><strong>Площадь:</strong> {resident?.area_m2 ? `${formatNumber(resident.area_m2, 2)} м²` : '—'}</div>
          <div><strong>Проживающих:</strong> {resident?.residents_count || 1}</div>
        </div>

        <div className="receipt-table-block">
          <h3>Показания и расход</h3>
          <div className="table-wrap">
            <table className="receipt-table">
              <thead>
                <tr>
                  <th>Ресурс</th>
                  <th>Предыдущее</th>
                  <th>Текущее</th>
                  <th>Расход</th>
                  <th>Ед. изм.</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={`reading-${row.id}`}>
                    <td>{row.name}</td>
                    <td>{readingValue(row.openingReading)}</td>
                    <td>{readingValue(row.closingReading)}</td>
                    <td>{formatNumber(row.consumption, 3)}</td>
                    <td>{row.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="receipt-table-block">
          <h3>Начисления</h3>
          <div className="table-wrap">
            <table className="receipt-table receipt-table--charges">
              <thead>
                <tr>
                  <th>Услуга</th>
                  <th>Ед. изм.</th>
                  <th>Расход</th>
                  <th>Тариф</th>
                  <th>Начислено</th>
                  <th>Перерасчёт</th>
                  <th>Льгота</th>
                  <th>Пени</th>
                  <th>К оплате</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={`charge-${row.id}`}>
                    <td>{row.name}</td>
                    <td>{row.unit}</td>
                    <td>{formatNumber(row.consumption, 3)}</td>
                    <td>{formatNumber(row.tariff, 2)}</td>
                    <td>{formatNumber(row.accrual, 2)}</td>
                    <td>0,00</td>
                    <td>0,00</td>
                    <td>0,00</td>
                    <td>{formatNumber(row.toPay, 2)}</td>
                  </tr>
                ))}
                <tr className="receipt-table__total">
                  <td colSpan="4">Итого</td>
                  <td>{formatNumber(totalAmount, 2)}</td>
                  <td>0,00</td>
                  <td>0,00</td>
                  <td>0,00</td>
                  <td>{formatNumber(totalAmount, 2)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="receipt-total-row">
          <span>Задолженность на начало месяца: 0,00 сом</span>
          <strong>Итого к оплате: {money(totalAmount)}</strong>
        </div>
      </div>
    </section>
  );
}
