import { formatNumber } from './format';

const SUPPORT_PHONE = '+996 (312) XX-XX-XX';
const SUPPORT_WHATSAPP = '+996 555 000 000';

function safeText(value) {
  return String(value ?? '—')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function money(value) {
  return `${formatNumber(Number(value || 0), 2)} сом`;
}

export function monthLabel(month) {
  if (!month) {
    return '—';
  }

  const [year, monthNumber] = month.split('-').map(Number);
  const date = new Date(year, monthNumber - 1, 1);
  const value = date.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' });

  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function receiptFileName(resident = {}, month = '') {
  const account = resident.account_number || 'account';
  return `kvitanciya_${account}_${month || 'month'}.pdf`;
}

export function normalizeReceiptRows(resources = []) {
  return resources.map((resource) => {
    const consumption = Number(resource.consumption || 0);
    const closingReading = resource.closing_reading ?? resource.latest_reading ?? null;
    const openingReading = resource.opening_reading ?? (
      closingReading !== null && closingReading !== undefined
        ? Math.max(0, Number(closingReading) - consumption)
        : null
    );
    const accrual = resource.is_billable ? Number(resource.monthly_cost || 0) : 0;

    return {
      id: resource.resource_id || resource.code,
      name: resource.display_name || resource.name || 'Ресурс',
      unit: resource.unit || '',
      openingReading,
      closingReading,
      consumption,
      tariff: Number(resource.tariff || 0),
      accrual,
      recalc: 0,
      benefit: 0,
      penalty: 0,
      toPay: accrual,
      isBillable: resource.is_billable !== false,
    };
  });
}

function buildSvg({ resident, month, period, rows, total }) {
  const width = 794;
  const height = 1123;
  const left = 44;
  const right = width - left;
  const line = (y, x1 = left, x2 = right) => `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#111827" stroke-width="1"/>`;
  const text = (x, y, value, size = 16, weight = 400, anchor = 'start') => (
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${safeText(value)}</text>`
  );
  const small = (x, y, value, anchor = 'start') => text(x, y, value, 12, 400, anchor);
  const bold = (x, y, value, size = 14, anchor = 'start') => text(x, y, value, size, 700, anchor);
  const box = (x, y, w, h, fill = '#ffffff') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="#111827" stroke-width="1"/>`;

  const monthText = monthLabel(month);
  const payer = resident?.name || (resident?.apartment_number ? `Квартира №${resident.apartment_number}` : 'Жилец');
  const address = resident?.address || '—';
  const apartment = resident?.apartment_number || '—';
  const account = resident?.account_number || '—';
  const area = resident?.area_m2 ? `${formatNumber(resident.area_m2, 2)} м²` : '—';
  const people = resident?.residents_count || 1;

  let y = 42;
  const parts = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    '<rect width="100%" height="100%" fill="#ffffff"/>',
    '<style>text{font-family:Arial,Helvetica,sans-serif;fill:#111827}.muted{fill:#4b5563}</style>',
    text(left, y, 'ИЗВЕЩЕНИЕ-КВИТАНЦИЯ', 24, 800),
    text(right, y, `за ${monthText}`, 14, 700, 'end'),
  ];

  y += 30;
  parts.push(line(y));
  y += 26;
  parts.push(bold(left, y, payer, 15));
  parts.push(small(left, y + 20, address));
  parts.push(small(left, y + 40, `Квартира №${apartment} · Лицевой счёт: ${account}`));
  parts.push(small(left, y + 60, `Площадь: ${area} · Проживающих: ${people}`));
  parts.push(small(430, y, 'УК «Мой Ресурс»'));
  parts.push(small(430, y + 20, `Аварийная служба: ${SUPPORT_PHONE}`));
  parts.push(small(430, y + 40, `WhatsApp: ${SUPPORT_WHATSAPP}`));
  parts.push(small(430, y + 60, `Период: ${period?.from || '—'} — ${period?.to || '—'}`));

  y += 96;
  parts.push(bold(left, y, 'Показания и расход за прошедший месяц', 15));
  y += 14;

  const readingsCols = [left, 250, 390, 530, 650, right];
  const readingsHeaderY = y;
  const readingsRowH = 28;
  parts.push(box(left, y, right - left, readingsRowH, '#f3f6fb'));
  parts.push(bold(readingsCols[0] + 8, y + 19, 'Ресурс', 12));
  parts.push(bold(readingsCols[1] + 8, y + 19, 'Предыдущее', 12));
  parts.push(bold(readingsCols[2] + 8, y + 19, 'Текущее', 12));
  parts.push(bold(readingsCols[3] + 8, y + 19, 'Расход', 12));
  parts.push(bold(readingsCols[4] + 8, y + 19, 'Ед. изм.', 12));
  for (let i = 1; i < readingsCols.length - 1; i += 1) {
    parts.push(`<line x1="${readingsCols[i]}" y1="${readingsHeaderY}" x2="${readingsCols[i]}" y2="${readingsHeaderY + readingsRowH * (rows.length + 1)}" stroke="#111827" stroke-width="1"/>`);
  }

  y += readingsRowH;
  rows.forEach((row) => {
    parts.push(box(left, y, right - left, readingsRowH));
    parts.push(small(readingsCols[0] + 8, y + 19, row.name));
    parts.push(small(readingsCols[1] + 8, y + 19, row.openingReading === null || row.openingReading === undefined ? '—' : formatNumber(row.openingReading, 3)));
    parts.push(small(readingsCols[2] + 8, y + 19, row.closingReading === null || row.closingReading === undefined ? '—' : formatNumber(row.closingReading, 3)));
    parts.push(small(readingsCols[3] + 8, y + 19, formatNumber(row.consumption, 3)));
    parts.push(small(readingsCols[4] + 8, y + 19, row.unit));
    y += readingsRowH;
  });

  y += 32;
  parts.push(bold(left, y, 'Начисления', 15));
  y += 14;

  const chargeCols = [left, 194, 258, 328, 402, 484, 560, 624, 682, right];
  const chargeHeaderY = y;
  const chargeRowH = 30;
  parts.push(box(left, y, right - left, chargeRowH, '#f3f6fb'));
  const headers = ['Услуга', 'Ед.', 'Расход', 'Тариф', 'Начислено', 'Перерасчёт', 'Льгота', 'Пени', 'К оплате'];
  headers.forEach((header, index) => {
    parts.push(bold(chargeCols[index] + 5, y + 20, header, 10));
  });
  for (let i = 1; i < chargeCols.length - 1; i += 1) {
    parts.push(`<line x1="${chargeCols[i]}" y1="${chargeHeaderY}" x2="${chargeCols[i]}" y2="${chargeHeaderY + chargeRowH * (rows.length + 2)}" stroke="#111827" stroke-width="1"/>`);
  }

  y += chargeRowH;
  rows.forEach((row) => {
    parts.push(box(left, y, right - left, chargeRowH));
    parts.push(small(chargeCols[0] + 5, y + 20, row.name));
    parts.push(small(chargeCols[1] + 5, y + 20, row.unit));
    parts.push(small(chargeCols[2] + 5, y + 20, formatNumber(row.consumption, 3)));
    parts.push(small(chargeCols[3] + 5, y + 20, formatNumber(row.tariff, 2)));
    parts.push(small(chargeCols[4] + 5, y + 20, formatNumber(row.accrual, 2)));
    parts.push(small(chargeCols[5] + 5, y + 20, '0,00'));
    parts.push(small(chargeCols[6] + 5, y + 20, '0,00'));
    parts.push(small(chargeCols[7] + 5, y + 20, '0,00'));
    parts.push(small(chargeCols[8] + 5, y + 20, formatNumber(row.toPay, 2)));
    y += chargeRowH;
  });

  parts.push(box(left, y, right - left, chargeRowH, '#f7fafc'));
  parts.push(bold(chargeCols[0] + 5, y + 20, 'Итого:', 11));
  parts.push(bold(chargeCols[4] + 5, y + 20, formatNumber(total, 2), 11));
  parts.push(bold(chargeCols[8] + 5, y + 20, formatNumber(total, 2), 11));
  y += chargeRowH;

  y += 30;
  parts.push(bold(right, y, `Итого к оплате: ${money(total)}`, 18, 'end'));
  parts.push('</svg>');

  return parts.join('');
}

function dataUrlToBytes(dataUrl) {
  const base64 = dataUrl.split(',')[1];
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);

  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }

  return bytes;
}

function createPdfBlob(jpegBytes, imageWidth, imageHeight) {
  const encoder = new TextEncoder();
  const parts = [];
  const offsets = [];
  let length = 0;

  function pushText(value) {
    const bytes = encoder.encode(value);
    parts.push(bytes);
    length += bytes.length;
  }

  function pushBytes(bytes) {
    parts.push(bytes);
    length += bytes.length;
  }

  function beginObject(number) {
    offsets[number] = length;
    pushText(`${number} 0 obj\n`);
  }

  function endObject() {
    pushText('\nendobj\n');
  }

  pushText('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

  beginObject(1);
  pushText('<< /Type /Catalog /Pages 2 0 R >>');
  endObject();

  beginObject(2);
  pushText('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  endObject();

  beginObject(3);
  pushText('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
  endObject();

  beginObject(4);
  pushText(`<< /Type /XObject /Subtype /Image /Width ${imageWidth} /Height ${imageHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`);
  pushBytes(jpegBytes);
  pushText('\nendstream');
  endObject();

  const content = 'q\n595 0 0 842 0 0 cm\n/Im0 Do\nQ\n';
  beginObject(5);
  pushText(`<< /Length ${encoder.encode(content).length} >>\nstream\n${content}endstream`);
  endObject();

  const xrefOffset = length;
  pushText('xref\n0 6\n0000000000 65535 f \n');
  for (let i = 1; i <= 5; i += 1) {
    pushText(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  pushText(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);

  return new Blob(parts, { type: 'application/pdf' });
}

async function svgToJpegBytes(svg) {
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  try {
    const image = new Image();
    image.decoding = 'sync';

    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
      image.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth || 794;
    canvas.height = image.naturalHeight || 1123;
    const context = canvas.getContext('2d');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0);

    return {
      bytes: dataUrlToBytes(canvas.toDataURL('image/jpeg', 0.94)),
      width: canvas.width,
      height: canvas.height,
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function downloadReceiptPdf({ resident, month, period, resources, totals }) {
  const rows = normalizeReceiptRows(resources || []);
  const total = Number(totals?.amount ?? rows.reduce((sum, row) => sum + row.toPay, 0));
  const svg = buildSvg({ resident, month, period, rows, total });
  const image = await svgToJpegBytes(svg);
  const pdfBlob = createPdfBlob(image.bytes, image.width, image.height);
  const url = URL.createObjectURL(pdfBlob);
  const link = document.createElement('a');

  link.href = url;
  link.download = receiptFileName(resident, month);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 500);
}
