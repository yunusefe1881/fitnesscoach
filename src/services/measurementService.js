import { measurementsRepo, studentsRepo, usersRepo } from '../data/repositories.js';
import { MEASUREMENT_FIELDS } from '../constants.js';
import { formatWeight } from '../utils/format.js';
import { toNumberOrNull } from '../utils/validation.js';
import { logActivity } from './activityService.js';

function normalize(data) {
  const row = { date: data.date, note: (data.note || '').trim() };
  MEASUREMENT_FIELDS.forEach(({ key }) => {
    row[key] = toNumberOrNull(data[key]);
  });
  return row;
}

/** Chronological (oldest first) — ready for charts. */
export async function getMeasurements(studentId) {
  const rows = await measurementsRepo.findAll({ where: { studentId }, orderBy: ['date', 'asc'] });
  return rows.sort((a, b) => (a.date === b.date ? a.createdAt.localeCompare(b.createdAt) : a.date.localeCompare(b.date)));
}

export async function getLatestMeasurement(studentId) {
  const rows = await getMeasurements(studentId);
  return rows[rows.length - 1] || null;
}

export async function addMeasurement(studentId, data, { loggedByStudent = false } = {}) {
  const row = normalize(data);
  if (!row.date) throw new Error('Tarih zorunludur.');
  if (row.weight == null) throw new Error('Kilo zorunludur.');
  const created = await measurementsRepo.insert({ studentId, ...row });
  if (loggedByStudent) {
    const student = await studentsRepo.findById(studentId);
    const user = student && (await usersRepo.findById(student.userId));
    await logActivity({
      trainerId: student?.trainerId,
      studentId,
      type: 'measurement_added',
      text: `${user?.name || 'Bir öğrenci'} yeni ölçüm kaydetti (${formatWeight(row.weight)})`,
    });
  }
  return created;
}

export async function updateMeasurement(id, data) {
  const row = normalize(data);
  if (row.weight == null) throw new Error('Kilo zorunludur.');
  return measurementsRepo.update(id, row);
}

export async function deleteMeasurement(id) {
  return measurementsRepo.remove(id);
}

/** First vs latest values for every field. */
export async function getMeasurementSummary(studentId) {
  const rows = await getMeasurements(studentId);
  const summary = { count: rows.length, first: rows[0] || null, latest: rows[rows.length - 1] || null, changes: {} };
  MEASUREMENT_FIELDS.forEach(({ key }) => {
    const withValue = rows.filter((r) => r[key] != null);
    if (withValue.length >= 1) {
      const first = withValue[0][key];
      const last = withValue[withValue.length - 1][key];
      const previous = withValue.length > 1 ? withValue[withValue.length - 2][key] : null;
      summary.changes[key] = {
        first,
        last,
        total: last - first,
        sincePrevious: previous == null ? null : last - previous,
      };
    }
  });
  return summary;
}
