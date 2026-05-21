export function formatNumber(value, digits = 2) {
  const numeric = Number(value ?? 0);

  return numeric.toLocaleString('ru-RU', {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  });
}

export function formatDate(value) {
  if (!value) {
    return '—';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString('ru-RU');
}

export function formatDateTime(value) {
  if (!value) {
    return '—';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString('ru-RU');
}

export function monthRange(month) {
  const [year, monthPart] = month.split('-').map(Number);
  const start = new Date(year, monthPart - 1, 1);
  const end = new Date(year, monthPart, 0);
  const today = new Date();

  const actualEnd =
    end.getFullYear() === today.getFullYear() && end.getMonth() === today.getMonth()
      ? today
      : end;

  return {
    from: toInputDate(start),
    to: toInputDate(actualEnd),
  };
}


export function previousMonth(reference = new Date()) {
  const date = new Date(reference.getFullYear(), reference.getMonth() - 1, 1);

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function currentMonth() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function toInputDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}
