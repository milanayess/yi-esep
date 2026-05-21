import { useEffect, useMemo, useState } from 'react';

function formatValue(value) {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return '0';
  }

  return new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: value >= 100 ? 0 : 2,
  }).format(value);
}

function buildPath(points, width, height, padding) {
  if (!points.length) {
    return '';
  }

  const maxValue = Math.max(...points.map((point) => point.value), 0);
  const innerWidth = width - padding * 2;
  const innerHeight = height - padding * 2;

  return points.map((point, index) => {
    const x = points.length === 1
      ? width / 2
      : padding + (innerWidth * index) / (points.length - 1);
    const y = maxValue > 0
      ? height - padding - (point.value / maxValue) * innerHeight
      : height / 2;

    return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
  }).join(' ');
}

export default function AnimatedLineChart({ title, subtitle, points = [], unit = '', emptyText = 'Недостаточно данных для графика.' }) {
  const [animated, setAnimated] = useState(false);
  const width = 640;
  const height = 240;
  const padding = 18;

  useEffect(() => {
    const frame = requestAnimationFrame(() => setAnimated(true));
    return () => cancelAnimationFrame(frame);
  }, [points]);

  const chart = useMemo(() => {
    const normalizedPoints = points.map((point) => ({
      ...point,
      value: Number(point.value) || 0,
    }));

    const path = buildPath(normalizedPoints, width, height, padding);
    const maxValue = Math.max(...normalizedPoints.map((point) => point.value), 0);

    const circles = normalizedPoints.map((point, index) => {
      const x = normalizedPoints.length === 1
        ? width / 2
        : padding + ((width - padding * 2) * index) / (normalizedPoints.length - 1);
      const y = maxValue > 0
        ? height - padding - (point.value / maxValue) * (height - padding * 2)
        : height / 2;

      return {
        ...point,
        x,
        y,
      };
    });

    return {
      path,
      circles,
      maxValue,
    };
  }, [points]);

  return (
    <div className="panel chart-panel">
      <div className="panel__header">
        <h2>{title}</h2>
        {subtitle ? <p className="muted">{subtitle}</p> : null}
      </div>

      {chart.circles.length ? (
        <div className="line-chart" role="img" aria-label={title}>
          <svg viewBox={`0 0 ${width} ${height}`} className="line-chart__svg" preserveAspectRatio="none">
            <defs>
              <linearGradient id="lineChartGradient" x1="0%" x2="0%" y1="0%" y2="100%">
                <stop offset="0%" stopColor="rgba(37, 99, 235, 0.28)" />
                <stop offset="100%" stopColor="rgba(37, 99, 235, 0.03)" />
              </linearGradient>
            </defs>
            <path d={`M ${padding} ${height - padding} L ${width - padding} ${height - padding}`} className="line-chart__axis" />
            <path d={chart.path} className={`line-chart__path ${animated ? 'line-chart__path--animated' : ''}`} />
            {chart.circles.map((point) => (
              <g key={`${point.label}-${point.x}`}>
                <circle cx={point.x} cy={point.y} r="4.5" className="line-chart__dot" />
              </g>
            ))}
          </svg>
          <div className="line-chart__labels">
            {chart.circles.map((point) => (
              <div className="line-chart__label" key={`${point.label}-${point.value}`}>
                <span>{point.label}</span>
                <strong>{formatValue(point.value)} {unit || point.unit || ''}</strong>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="empty-block">{emptyText}</div>
      )}
    </div>
  );
}
