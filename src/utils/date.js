/** Date helpers. Calendar dates are stored as 'YYYY-MM-DD' strings (SQL DATE). */

/** Monday-first weekday names; index matches workout_days.weekday (0 = Monday). */
export const WEEKDAYS = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
export const WEEKDAYS_SHORT = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

const pad = (n) => String(n).padStart(2, '0');

export function toISODate(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayISO() {
  return toISODate(new Date());
}

/** Parses 'YYYY-MM-DD' as a local date (avoids UTC shift). */
export function parseISODate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(date, days) {
  const d = typeof date === 'string' ? parseISODate(date) : new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

/** 0 = Monday … 6 = Sunday */
export function weekdayIndex(date) {
  const d = typeof date === 'string' ? parseISODate(date) : new Date(date);
  return (d.getDay() + 6) % 7;
}

/** Monday of the week containing `date`, as ISO string. */
export function startOfWeekISO(date = new Date()) {
  const d = typeof date === 'string' ? parseISODate(date) : new Date(date);
  return toISODate(addDays(d, -weekdayIndex(d)));
}

/** The 7 ISO dates (Mon..Sun) of the week containing `date`. */
export function weekDates(date = new Date()) {
  const monday = startOfWeekISO(date);
  return Array.from({ length: 7 }, (_, i) => toISODate(addDays(monday, i)));
}

export function formatDate(value, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!value) return '—';
  const d = typeof value === 'string' && value.length === 10 ? parseISODate(value) : new Date(value);
  return d.toLocaleDateString('tr-TR', options);
}

export function formatShortDate(value) {
  return formatDate(value, { day: 'numeric', month: 'short' });
}

export function formatTime(value) {
  return new Date(value).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
}

export function formatDateTime(value) {
  return `${formatDate(value)}, ${formatTime(value)}`;
}

export function relativeTime(value) {
  const diff = (Date.now() - new Date(value).getTime()) / 1000;
  if (diff < 60) return 'az önce';
  if (diff < 3600) return `${Math.floor(diff / 60)} dk önce`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} sa önce`;
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)} gün önce`;
  return formatDate(value);
}

export function isSameDay(a, b) {
  return toISODate(a) === toISODate(b);
}

export function daysBetween(a, b) {
  return Math.round((parseISODate(toISODate(b)) - parseISODate(toISODate(a))) / 86400000);
}

export function greeting(hour = new Date().getHours()) {
  if (hour < 12) return 'Günaydın';
  return hour < 18 ? 'İyi günler' : 'İyi akşamlar';
}
