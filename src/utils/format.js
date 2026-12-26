export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toLocaleUpperCase('tr-TR'))
    .join('');
}

/** Turkish number format (decimal comma), at most one decimal. */
export function formatNumber(value) {
  if (value === null || value === undefined || value === '') return '—';
  return Number(value).toLocaleString('tr-TR', { maximumFractionDigits: 1, useGrouping: false });
}

/** Folds case and dotted/dotless i, so "İ", "I", "ı" and "i" all match in searches. */
export function searchKey(text = '') {
  return text.toLocaleLowerCase('tr-TR').replace(/ı/g, 'i');
}

export function formatWeight(value, unit = 'kg') {
  if (value === null || value === undefined || value === '') return '—';
  return `${formatNumber(value)} ${unit}`;
}

export function formatDelta(value, unit = '') {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  const rounded = Math.round(value * 10) / 10;
  const sign = rounded > 0 ? '+' : '';
  return `${sign}${formatNumber(rounded)}${unit ? ' ' + unit : ''}`;
}

export function formatRest(seconds) {
  if (!seconds) return '—';
  if (seconds < 60) return `${seconds} sn`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s ? `${m} dk ${s} sn` : `${m} dk`;
}

export function percent(done, total) {
  if (!total) return 0;
  return Math.round((done / total) * 100);
}

/** Stable color from a string — used for avatar backgrounds. */
const AVATAR_COLORS = ['#16a34a', '#0ea5e9', '#f97316', '#a855f7', '#e11d48', '#14b8a6', '#eab308', '#6366f1'];
export function colorFromString(text = '') {
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) | 0;
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}
