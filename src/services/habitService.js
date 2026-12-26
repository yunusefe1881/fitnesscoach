/** Daily habits with a target. Habits are switched off, not deleted, so history stays. */
import { habitLogsRepo, habitsRepo } from '../data/repositories.js';
import { addDays, toISODate, todayISO } from '../utils/date.js';

/** Days in a row that met the target. Today only counts once it is met. */
function streakOf(logs) {
  const met = new Set(logs.filter((l) => l.value >= l.target).map((l) => l.date));
  let day = todayISO();
  if (!met.has(day)) day = toISODate(addDays(day, -1));
  let streak = 0;
  while (met.has(day)) {
    streak += 1;
    day = toISODate(addDays(day, -1));
  }
  return streak;
}

export async function getHabits(studentId) {
  const habits = await habitsRepo.findAll({ where: { studentId, isActive: true }, orderBy: ['createdAt', 'asc'] });
  const logs = await habitLogsRepo.findAll({ where: { studentId } });
  const today = todayISO();
  const week = Array.from({ length: 7 }, (_, i) => toISODate(addDays(today, i - 6)));
  return habits.map((habit) => {
    const own = logs.filter((l) => l.habitId === habit.id);
    return {
      ...habit,
      today: own.find((l) => l.date === today)?.value || 0,
      streak: streakOf(own),
      week: week.map((date) => {
        const log = own.find((l) => l.date === date);
        return { date, value: log?.value || 0, met: Boolean(log && log.value >= log.target) };
      }),
    };
  });
}

/** Saves the whole list; habits missing from it are switched off. */
export async function saveHabits(studentId, list) {
  const rows = list.map((h) => ({ ...h, label: h.label.trim(), unit: h.unit.trim(), target: Number(h.target) }));
  rows.forEach((h) => {
    if (!h.label) throw new Error('Her alışkanlığa bir ad verin.');
    if (!(h.target > 0)) throw new Error(`“${h.label}” için sıfırdan büyük bir hedef girin.`);
  });
  if (new Set(rows.map((h) => h.label.toLocaleLowerCase('tr-TR'))).size !== rows.length) throw new Error('Aynı alışkanlık iki kez eklenemez.');

  const existing = await habitsRepo.findAll({ where: { studentId } });
  const kept = new Set();
  for (const { label, unit, target, step } of rows) {
    const data = { label, unit, target, step: Number(step) || 1, isActive: true };
    const match = existing.find((x) => x.label.toLocaleLowerCase('tr-TR') === label.toLocaleLowerCase('tr-TR'));
    kept.add((match ? await habitsRepo.update(match.id, data) : await habitsRepo.insert({ studentId, ...data })).id);
  }
  for (const h of existing) if (h.isActive && !kept.has(h.id)) await habitsRepo.update(h.id, { isActive: false });
}

export async function logHabit(habit, value, date = todayISO()) {
  const clean = Math.max(0, Math.min(1000000, Math.round((Number(value) || 0) * 100) / 100));
  const data = { value: clean, target: habit.target };
  const existing = await habitLogsRepo.findOne({ habitId: habit.id, date });
  if (existing) return habitLogsRepo.update(existing.id, data);
  return habitLogsRepo.insert({ habitId: habit.id, studentId: habit.studentId, date, ...data });
}
