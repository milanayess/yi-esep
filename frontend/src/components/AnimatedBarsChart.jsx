import { useEffect, useMemo, useState } from 'react';

function formatValue(value) {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return '0';
  }

  return new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: value >= 100 ? 0 : 2,
  }).format(value);
}

export default function AnimatedBarsChart({ title, subtitle, items = [], unit = '', emptyText = 'Нет данных для построения графика.' }) {
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setAnimated(true));
    return () => cancelAnimationFrame(frame);
  }, [items]);

  const normalized = useMemo(() => {
    const maxValue = Math.max(...items.map((item) => Number(item.value) || 0), 0);

    return items.map((item) => ({
      ...item,
      numericValue: Number(item.value) || 0,
      percent: maxValue > 0 ? ((Number(item.value) || 0) / maxValue) * 100 : 0,
    }));
  }, [items]);

  return (
    <div className="panel chart-panel">
      <div className="panel__header">
        <h2>{title}</h2>
        {subtitle ? <p className="muted">{subtitle}</p> : null}
      </div>

      {normalized.length ? (
        <div className="bars-chart" role="img" aria-label={title}>
          {normalized.map((item) => (
            <div className="bars-chart__row" key={item.key || item.label}>
              <div className="bars-chart__label">{item.label}</div>
              <div className="bars-chart__track">
                <div
                  className="bars-chart__bar"
                  style={{ width: `${animated ? item.percent : 0}%` }}
                />
              </div>
              <div className="bars-chart__value">{formatValue(item.numericValue)} {unit || item.unit || ''}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-block">{emptyText}</div>
      )}
    </div>
  );
}
