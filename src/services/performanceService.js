/**
 * What the student actually lifted: set-by-set logs, last time's numbers and
 * personal records. Workouts ticked without set details count with the
 * planned sets, reps and weight that were stored when they were ticked.
 */
import { exerciseLogsRepo, exercisesRepo, setLogsRepo } from '../data/repositories.js';
import { repsUnit, searchKey } from '../utils/format.js';
import { todayISO } from '../utils/date.js';
import { toggleExercise } from './workoutService.js';

const nameKey = (name) => searchKey(name.trim());
const filled = (row) => (row?.sets || []).filter(Boolean);

function plannedSets(log) {
  const reps = parseInt(log.reps, 10);
  return Number.isNaN(reps) ? [] : Array.from({ length: Number(log.sets) || 1 }, () => ({ weight: Number(log.weight) || 0, reps }));
}

/** Heavier wins; at the same weight more reps wins. */
const isBetter = (a, b) => !b || a.weight > b.weight || (a.weight === b.weight && a.reps > b.reps);
const bestOf = (sets) => sets.reduce((best, s) => (isBetter(s, best) ? s : best), null);

/** Every exercise the student has done: Map(name key -> { name, unit, entries: [{ date, sets }] }), oldest first. */
export async function getPerformances(studentId) {
  const [logs, setLogs] = await Promise.all([exerciseLogsRepo.findAll({ where: { studentId } }), setLogsRepo.findAll({ where: { studentId } })]);
  const rows = new Map();
  logs.forEach((log) => rows.set(`${log.date}|${log.exerciseId}`, { name: log.name, date: log.date, unit: repsUnit(log.reps), sets: plannedSets(log) }));
  setLogs.forEach((row) => {
    if (filled(row).length) rows.set(`${row.date}|${row.exerciseId}`, { name: row.name, date: row.date, unit: row.unit, sets: filled(row) });
  });
  const byName = new Map();
  [...rows.values()]
    .filter((r) => r.sets.length)
    .sort((a, b) => a.date.localeCompare(b.date))
    .forEach((r) => {
      const key = nameKey(r.name);
      if (!byName.has(key)) byName.set(key, { name: r.name, unit: r.unit, entries: [] });
      byName.get(key).entries.push({ date: r.date, sets: r.sets });
    });
  return byName;
}

/** The sets from the last time an exercise was done before `date`. */
export function previousSets(performances, name, date) {
  return performances.get(nameKey(name))?.entries.findLast((e) => e.date < date)?.sets || [];
}

/** Records and chart points per exercise, most recently trained first. */
export async function getExerciseProgress(studentId) {
  const performances = await getPerformances(studentId);
  return [...performances.values()]
    .map(({ name, unit, entries }) => {
      const points = entries.map((e) => ({ date: e.date, ...bestOf(e.sets) }));
      const best = bestOf(points);
      return { name, unit, points, best, last: points.at(-1), first: points[0], usesWeight: best.weight > 0 };
    })
    .sort((a, b) => b.last.date.localeCompare(a.last.date) || a.name.localeCompare(b.name, 'tr'));
}

/**
 * Saves one set (`values` = { weight, reps }) or clears it (`null`). The
 * exercise is ticked once every planned set is in, and unticked when one is cleared.
 */
export async function logSet(studentId, exerciseId, date, index, values) {
  if (date > todayISO()) throw new Error('Gelecekteki bir antrenmana set giremezsiniz.');
  const exercise = await exercisesRepo.findById(exerciseId);
  if (!exercise) throw new Error('Egzersiz bulunamadı.');

  let isRecord = false;
  if (values) {
    const { weight, reps } = values;
    if (!(weight >= 0 && weight <= 1000)) throw new Error('Ağırlık 0 ile 1000 kg arasında olmalı.');
    if (!(Number.isInteger(reps) && reps >= 1 && reps <= 9999)) throw new Error('Tekrar en az 1 olmalı.');
    const entries = (await getPerformances(studentId)).get(nameKey(exercise.name))?.entries || [];
    // Compare with earlier days, plus the other sets already saved today.
    const today = await setLogsRepo.findOne({ studentId, exerciseId, date });
    const earlier = [...entries.filter((e) => e.date < date).flatMap((e) => e.sets), ...(today?.sets || []).filter((s, i) => s && i !== index)];
    isRecord = entries.some((e) => e.date < date) && isBetter({ weight, reps }, bestOf(earlier));
  }

  const row = await setLogsRepo.findOne({ studentId, exerciseId, date });
  const sets = Array.from({ length: Math.max(exercise.sets, row?.sets.length || 0) }, (_, i) => (i === index ? values : row?.sets[i] || null));
  if (row) await setLogsRepo.update(row.id, { sets, name: exercise.name });
  else {
    await setLogsRepo.insert({
      studentId, exerciseId, dayId: exercise.dayId, programId: exercise.programId, date,
      name: exercise.name, unit: repsUnit(exercise.reps), sets,
    });
  }

  const allSetsIn = sets.filter(Boolean).length >= exercise.sets;
  const isTicked = Boolean(await exerciseLogsRepo.findOne({ studentId, exerciseId, date }));
  const toggled = allSetsIn !== isTicked && (allSetsIn || !values) ? await toggleExercise(studentId, exerciseId, date) : null;
  return { isRecord, workoutCompleted: Boolean(toggled?.workoutCompleted) };
}
