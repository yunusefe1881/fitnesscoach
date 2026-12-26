/** Student feedback: notes after a workout and the weekly check-in form. */
import { checkinsRepo, studentsRepo, usersRepo, workoutFeedbackRepo } from '../data/repositories.js';
import { CHECKIN_FIELDS, effortLabel } from '../constants.js';
import { addDays, startOfWeekISO, toISODate } from '../utils/date.js';
import { logActivity } from './activityService.js';

async function studentWithName(studentId) {
  const student = await studentsRepo.findById(studentId);
  const user = student && (await usersRepo.findById(student.userId));
  return { ...student, name: user?.name };
}

async function upsert(repo, where, data) {
  const existing = await repo.findOne(where);
  return { row: existing ? await repo.update(existing.id, data) : await repo.insert({ ...where, ...data }), isNew: !existing };
}

export async function saveWorkoutFeedback({ studentId, dayId, dayName, date, effort, note }) {
  if (!effort) throw new Error('Antrenmanın ne kadar zor olduğunu seçin.');
  const { row, isNew } = await upsert(workoutFeedbackRepo, { studentId, dayId, date }, { dayName, effort, note: note.trim() });
  if (isNew) {
    const student = await studentWithName(studentId);
    await logActivity({ trainerId: student.trainerId, studentId, type: 'workout_feedback', text: `${student.name}, “${dayName}” için geri bildirim bıraktı: ${effortLabel(effort)}` });
  }
  return row;
}

export async function getWorkoutFeedback(studentId, dayId, date) {
  return workoutFeedbackRepo.findOne({ studentId, dayId, date });
}

/** One check-in per week; sending again in the same week updates it. */
export async function saveCheckin(studentId, values) {
  if (CHECKIN_FIELDS.some((f) => !values[f.key])) throw new Error('Lütfen dört soruyu da yanıtlayın.');
  const data = { ...Object.fromEntries(CHECKIN_FIELDS.map((f) => [f.key, values[f.key]])), note: (values.note || '').trim() };
  const { row, isNew } = await upsert(checkinsRepo, { studentId, weekStart: startOfWeekISO() }, data);
  if (isNew) {
    const student = await studentWithName(studentId);
    await logActivity({ trainerId: student.trainerId, studentId, type: 'checkin', text: `${student.name} haftalık durumunu gönderdi` });
  }
  return row;
}

export async function getCheckins(studentId) {
  return checkinsRepo.findAll({ where: { studentId }, orderBy: ['weekStart', 'desc'] });
}

/** Answers a trainer should look at: poor sleep or energy, high stress or pain. */
export function checkinWarnings(checkin) {
  return CHECKIN_FIELDS.filter((f) => (f.highIsGood ? checkin[f.key] <= 2 : checkin[f.key] >= 4)).map((f) => `${f.label}: ${f.options[checkin[f.key] - 1].toLocaleLowerCase('tr-TR')}`);
}

/** Feedback and check-ins from the last 7 days, newest first — trainer dashboard. */
export async function getStudentReports(trainerId, limit = 6) {
  const students = await studentsRepo.findAll({ where: { trainerId } });
  const users = await usersRepo.findAll({ where: { id: students.map((s) => s.userId) } });
  const since = toISODate(addDays(new Date(), -7));
  const where = { studentId: students.map((s) => s.id) };
  const [feedback, checkins] = await Promise.all([workoutFeedbackRepo.findAll({ where }), checkinsRepo.findAll({ where })]);
  return [...feedback.map((f) => ({ ...f, kind: 'feedback' })), ...checkins.map((c) => ({ ...c, kind: 'checkin', warnings: checkinWarnings(c) }))]
    .filter((r) => toISODate(r.updatedAt) >= since)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, limit)
    .map((r) => {
      const student = students.find((s) => s.id === r.studentId);
      return { ...r, student: { ...student, ...pick(users.find((u) => u.id === student.userId)) } };
    });
}
const pick = (user) => ({ name: user?.name, avatar: user?.avatar });
