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
  return `${formatNumber(value)}\u00a0${unit}`;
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
const AVATAR_COLORS = ['#157f4a', '#0b6fa4', '#b5520a', '#7e3fb8', '#b81e48', '#0e7c70', '#8a6400', '#4a4fc4'];
export function colorFromString(text = '') {
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) | 0;
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

/** Countdown style: 90 -> "1:30". */
export function formatClock(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/** "3 set × 12 tekrar, 15 kg". Reps may also be free text such as "30 sn". */
export function exerciseSpec({ sets, reps, weight }) {
  const repsText = /^[\d\s–-]+$/.test(String(reps)) ? `${reps} tekrar` : reps;
  return `${sets} set × ${repsText}, ${weight ? formatWeight(weight) : 'vücut ağırlığı'}`;
}

/** Unit of a reps field: "45 sn" -> "sn", "8-10" -> "tekrar". */
export function repsUnit(reps) {
  return String(reps ?? '').match(/^\s*[\d\s–-]+\s*(\D+)$/)?.[1].trim() || 'tekrar';
}

/** One finished set: "15 kg × 12", or "45 sn" without a weight. */
export function formatSet({ weight, reps }, unit = 'tekrar') {
  if (!weight) return `${reps} ${unit}`;
  return `${formatWeight(weight)} × ${reps}${unit === 'tekrar' ? '' : ` ${unit}`}`;
}
