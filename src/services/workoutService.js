import {
  programsRepo,
  workoutDaysRepo,
  exercisesRepo,
  exerciseLogsRepo,
  workoutSessionsRepo,
  studentsRepo,
  usersRepo,
  setLogsRepo,
  workoutFeedbackRepo,
} from '../data/repositories.js';
import { addDays, startOfWeekISO, toISODate, todayISO, weekDates, weekdayIndex, formatShortDate } from '../utils/date.js';
import { getPerformances, previousSets } from './performanceService.js';
import { percent } from '../utils/format.js';
import { logActivity } from './activityService.js';

// ---------------------------------------------------------------------------
// Program reads (assemble normalized tables into a nested object)
// ---------------------------------------------------------------------------
async function assembleProgram(program) {
  if (!program) return null;
  const days = await workoutDaysRepo.findAll({ where: { programId: program.id }, orderBy: ['weekday', 'asc'] });
  const exercises = await exercisesRepo.findAll({ where: { programId: program.id }, orderBy: ['position', 'asc'] });
  return {
    ...program,
    days: days.map((day) => ({ ...day, exercises: exercises.filter((e) => e.dayId === day.id) })),
  };
}

export async function getPrograms(studentId) {
  const programs = await programsRepo.findAll({ where: { studentId }, orderBy: ['createdAt', 'desc'] });
  return Promise.all(programs.map(assembleProgram));
}

export async function getProgram(programId) {
  return assembleProgram(await programsRepo.findById(programId));
}

export async function getActiveProgram(studentId) {
  return assembleProgram(await programsRepo.findOne({ studentId, isActive: true }));
}

// ---------------------------------------------------------------------------
// Program writes
// ---------------------------------------------------------------------------
export function validateProgram(program) {
  if (!program.name?.trim()) throw new Error('Program adı zorunludur.');
  if (!program.days?.length) throw new Error('En az bir antrenman günü ekleyin.');
  const weekdays = program.days.map((d) => Number(d.weekday));
  if (new Set(weekdays).size !== weekdays.length) throw new Error('Her antrenman günü haftanın farklı bir gününde olmalı.');
  program.days.forEach((day, i) => {
    if (!day.name?.trim()) throw new Error(`${i + 1}. antrenman gününe bir ad verin.`);
    if (!day.exercises?.length) throw new Error(`“${day.name}” için en az bir egzersiz ekleyin.`);
    day.exercises.forEach((e, j) => {
      if (!e.name?.trim()) throw new Error(`“${day.name}” içindeki ${j + 1}. egzersize bir ad verin.`);
      if (!(Number(e.sets) >= 1)) throw new Error(`“${e.name}”: set sayısı en az 1 olmalı.`);
      if (!String(e.reps ?? '').trim()) throw new Error(`“${e.name}”: tekrar sayısı zorunludur.`);
      if (Number(e.weight) < 0 || Number(e.restSeconds) < 0) throw new Error(`“${e.name}”: değerler negatif olamaz.`);
    });
  });
}

/**
 * Creates or updates a program with its nested days and exercises.
 * Existing day/exercise ids are preserved so completion logs stay linked.
 */
export async function saveProgram(input) {
  validateProgram(input);
  const base = {
    studentId: input.studentId,
    trainerId: input.trainerId,
    name: input.name.trim(),
    description: (input.description || '').trim(),
    isActive: Boolean(input.isActive),
    startDate: input.startDate || todayISO(),
  };

  const isNew = !input.id;
  const program = isNew ? await programsRepo.insert(base) : await programsRepo.update(input.id, base);

  if (program.isActive) await deactivateOtherPrograms(program.studentId, program.id);

  const existingDays = await workoutDaysRepo.findAll({ where: { programId: program.id } });
  const existingExercises = await exercisesRepo.findAll({ where: { programId: program.id } });
  const keptDayIds = new Set();
  const keptExerciseIds = new Set();

  for (const [dayPos, day] of input.days.entries()) {
    const dayData = { programId: program.id, weekday: Number(day.weekday), name: day.name.trim(), position: dayPos };
    const savedDay = existingDays.some((d) => d.id === day.id)
      ? await workoutDaysRepo.update(day.id, dayData)
      : await workoutDaysRepo.insert(dayData);
    keptDayIds.add(savedDay.id);

    for (const [position, e] of day.exercises.entries()) {
      const exerciseData = {
        dayId: savedDay.id,
        programId: program.id,
        name: e.name.trim(),
        sets: Number(e.sets),
        reps: String(e.reps).trim(),
        weight: Number(e.weight) || 0,
        restSeconds: Number(e.restSeconds) || 0,
        description: (e.description || '').trim(),
        position,
      };
      const saved = existingExercises.some((x) => x.id === e.id)
        ? await exercisesRepo.update(e.id, exerciseData)
        : await exercisesRepo.insert(exerciseData);
      keptExerciseIds.add(saved.id);
    }
  }

  // Remove days/exercises that were deleted in the builder.
  for (const d of existingDays) if (!keptDayIds.has(d.id)) await workoutDaysRepo.remove(d.id);
  for (const e of existingExercises) if (!keptExerciseIds.has(e.id)) await exercisesRepo.remove(e.id);

  if (isNew) {
    const student = await studentsRepo.findById(program.studentId);
    const user = student && (await usersRepo.findById(student.userId));
    await logActivity({
      trainerId: program.trainerId,
      studentId: program.studentId,
      type: 'program_assigned',
      text: `${user?.name} için yeni antrenman programı atandı: “${program.name}”`,
    });
  }
  return getProgram(program.id);
}

async function deactivateOtherPrograms(studentId, keepId) {
  const others = await programsRepo.findAll({ where: { studentId, isActive: true } });
  for (const p of others) if (p.id !== keepId) await programsRepo.update(p.id, { isActive: false });
}

export async function activateProgram(programId) {
  const program = await programsRepo.update(programId, { isActive: true });
  await deactivateOtherPrograms(program.studentId, program.id);
  return program;
}

export async function deleteProgram(programId) {
  // Logs and sessions keep a snapshot (name/sets/reps/weight), so workout
  // history survives program deletion (SQL: ON DELETE SET NULL).
  await exercisesRepo.removeWhere({ programId });
  await workoutDaysRepo.removeWhere({ programId });
  await programsRepo.remove(programId);
}

// ---------------------------------------------------------------------------
// Tracking
// ---------------------------------------------------------------------------

/** Today's (or any date's) workout with per-exercise completion. */
export async function getWorkoutForDate(studentId, date = todayISO(), program = null) {
  const active = program || (await getActiveProgram(studentId));
  if (!active) return { program: null, day: null };
  const day = active.days.find((d) => d.weekday === weekdayIndex(date));
  if (!day) return { program: active, day: null, date };

  const logs = await exerciseLogsRepo.findAll({ where: { studentId, dayId: day.id, date } });
  const doneIds = new Set(logs.map((l) => l.exerciseId));
  const setLogs = await setLogsRepo.findAll({ where: { studentId, dayId: day.id, date } });
  const performances = await getPerformances(studentId);
  const exercises = day.exercises.map((e) => ({
    ...e,
    completed: doneIds.has(e.id),
    setLog: setLogs.find((l) => l.exerciseId === e.id)?.sets || [],
    previous: previousSets(performances, e.name, date),
  }));
  const completedCount = exercises.filter((e) => e.completed).length;
  const session = await workoutSessionsRepo.findOne({ studentId, dayId: day.id, date });
  return {
    program: active,
    date,
    day: { ...day, exercises },
    completedCount,
    total: exercises.length,
    percent: percent(completedCount, exercises.length),
    isCompleted: Boolean(session),
    session,
    feedback: await workoutFeedbackRepo.findOne({ studentId, dayId: day.id, date }),
  };
}

/**
 * Marks an exercise done / not done. When the last exercise of the day is
 * completed the whole workout is automatically marked as completed.
 */
export async function toggleExercise(studentId, exerciseId, date = todayISO()) {
  if (date > todayISO()) throw new Error('Gelecekteki bir antrenmanı tamamlayamazsınız.');
  const exercise = await exercisesRepo.findById(exerciseId);
  if (!exercise) throw new Error('Egzersiz bulunamadı.');

  const existing = await exerciseLogsRepo.findOne({ studentId, exerciseId, date });
  if (existing) {
    await exerciseLogsRepo.remove(existing.id);
    await workoutSessionsRepo.removeWhere({ studentId, dayId: exercise.dayId, date });
    return { completed: false, workoutCompleted: false };
  }

  await exerciseLogsRepo.insert({
    studentId,
    exerciseId,
    dayId: exercise.dayId,
    programId: exercise.programId,
    date,
    name: exercise.name,
    sets: exercise.sets,
    reps: exercise.reps,
    weight: exercise.weight,
    completedAt: new Date().toISOString(),
  });

  const dayExercises = await exercisesRepo.findAll({ where: { dayId: exercise.dayId } });
  const logs = await exerciseLogsRepo.findAll({ where: { studentId, dayId: exercise.dayId, date } });
  const done = new Set(logs.map((l) => l.exerciseId));
  const allDone = dayExercises.every((e) => done.has(e.id));

  if (allDone && !(await workoutSessionsRepo.findOne({ studentId, dayId: exercise.dayId, date }))) {
    const day = await workoutDaysRepo.findById(exercise.dayId);
    await workoutSessionsRepo.insert({
      studentId,
      programId: exercise.programId,
      dayId: exercise.dayId,
      dayName: day?.name,
      date,
      exerciseCount: dayExercises.length,
      completedAt: new Date().toISOString(),
    });
    const student = await studentsRepo.findById(studentId);
    const user = student && (await usersRepo.findById(student.userId));
    await logActivity({
      trainerId: student?.trainerId,
      studentId,
      type: 'workout_completed',
      text: `${user?.name}, “${day?.name}” antrenmanını tamamladı`,
    });
    return { completed: true, workoutCompleted: true };
  }
  return { completed: true, workoutCompleted: false };
}

/** Status of each day of the week containing `refDate`. */
export async function getWeekOverview(studentId, refDate = todayISO(), programArg = null) {
  const program = programArg || (await getActiveProgram(studentId));
  const today = todayISO();
  const dates = weekDates(refDate);
  if (!program) return { days: [], scheduled: 0, completed: 0, percent: 0, dueSoFar: 0 };

  const sessions = await workoutSessionsRepo.findAll({ where: { studentId, date: dates } });
  const logs = await exerciseLogsRepo.findAll({ where: { studentId, date: dates } });

  const days = dates.map((date, index) => {
    const day = program.days.find((d) => d.weekday === index);
    if (!day) return { date, weekday: index, day: null, status: 'rest', percent: 0 };
    const done = logs.filter((l) => l.dayId === day.id && l.date === date).length;
    const pct = percent(done, day.exercises.length);
    let status;
    if (sessions.some((s) => s.dayId === day.id && s.date === date)) status = 'completed';
    else if (date > today) status = 'upcoming';
    else if (date === today) status = done ? 'in-progress' : 'today';
    else status = done ? 'partial' : 'missed';
    return { date, weekday: index, day, status, percent: status === 'completed' ? 100 : pct };
  });

  const scheduledDays = days.filter((d) => d.day);
  const completed = days.filter((d) => d.status === 'completed').length;
  const dueSoFar = scheduledDays.filter((d) => d.date <= today).length;
  return {
    days,
    scheduled: scheduledDays.length,
    completed,
    dueSoFar,
    percent: percent(completed, scheduledDays.length),
  };
}

/** Completion rate for the last `weeks` weeks (oldest first) — chart data. */
export async function getWeeklyCompletionHistory(studentId, weeks = 8) {
  const program = await getActiveProgram(studentId);
  const student = await studentsRepo.findById(studentId);
  const sessions = await workoutSessionsRepo.findAll({ where: { studentId } });
  const today = todayISO();
  const result = [];

  for (let w = weeks - 1; w >= 0; w -= 1) {
    const weekStart = startOfWeekISO(addDays(new Date(), -7 * w));
    const dates = weekDates(weekStart).filter((d) => d <= today && (!student || d >= student.joinedAt));
    const scheduled = program ? dates.filter((d) => program.days.some((day) => day.weekday === weekdayIndex(d))).length : 0;
    const completed = sessions.filter((s) => dates.includes(s.date)).length;
    result.push({
      weekStart,
      label: formatShortDate(weekStart),
      scheduled,
      completed,
      rate: scheduled ? Math.min(100, percent(completed, scheduled)) : 0,
    });
  }
  return result;
}

/** Previous workouts grouped by date + day, newest first. */
export async function getWorkoutHistory(studentId, limit = 20) {
  const setLogs = (await setLogsRepo.findAll({ where: { studentId } })).filter((l) => l.sets.some(Boolean));
  const feedback = await workoutFeedbackRepo.findAll({ where: { studentId } });
  const ticked = await exerciseLogsRepo.findAll({ where: { studentId }, orderBy: ['date', 'desc'] });
  const sameEntry = (a, b) => a.date === b.date && a.exerciseId === b.exerciseId;
  const logs = [
    ...ticked.map((l) => ({ ...l, performed: setLogs.find((s) => sameEntry(s, l)) })),
    // Started but not finished: only the sets that were entered.
    ...setLogs.filter((s) => !ticked.some((l) => sameEntry(s, l))).map((s) => ({ ...s, sets: s.sets.filter(Boolean).length, reps: '', weight: 0, completedAt: s.updatedAt, performed: s })),
  ];
  const sessions = await workoutSessionsRepo.findAll({ where: { studentId } });
  const days = await workoutDaysRepo.findAll();
  const groups = new Map();
  logs.forEach((log) => {
    const key = `${log.date}|${log.dayId}`;
    if (!groups.has(key)) {
      const session = sessions.find((s) => s.date === log.date && s.dayId === log.dayId);
      const day = days.find((d) => d.id === log.dayId);
      groups.set(key, {
        key,
        date: log.date,
        dayName: session?.dayName || day?.name || 'Antrenman',
        completed: Boolean(session),
        totalExercises: session?.exerciseCount ?? null,
        exercises: [],
        feedback: feedback.find((f) => f.date === log.date && f.dayId === log.dayId),
      });
    }
    groups.get(key).exercises.push(log);
  });
  return [...groups.values()]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, limit)
    .map((g) => ({
      ...g,
      exercises: g.exercises.sort((a, b) => a.completedAt.localeCompare(b.completedAt)),
      volume: g.exercises.reduce((sum, e) => sum + (Number(e.weight) || 0) * Number(e.sets) * (parseInt(e.reps, 10) || 0), 0),
    }));
}

export async function getCompletedSessionCount(studentId) {
  return workoutSessionsRepo.count({ studentId });
}

/** Trainer-wide workout stats for the dashboard. */
export async function getTrainerWorkoutStats(trainerId) {
  const today = todayISO();
  const students = await studentsRepo.findAll({ where: { trainerId } });
  const ids = students.map((s) => s.id);
  const completedToday = await workoutSessionsRepo.count({ studentId: ids, date: today });

  const behind = [];
  for (const student of students.filter((s) => s.status === 'active')) {
    const program = await getActiveProgram(student.id);
    if (!program) {
      behind.push({ student, reason: 'Program atanmamış', completed: 0, due: 0 });
      continue;
    }
    const week = await getWeekOverview(student.id, today, program);
    const todayEntry = week.days.find((d) => d.date === today);
    const missed = week.days.filter((d) => d.status === 'missed' || d.status === 'partial').length;
    const todayPending = todayEntry?.day && todayEntry.status !== 'completed';
    if (missed || todayPending) {
      behind.push({
        student,
        completed: week.completed,
        due: week.dueSoFar,
        reason: missed
          ? `Bu hafta ${missed} antrenman kaçırıldı`
          : `Bugünkü “${todayEntry.day.name}” tamamlanmadı`,
      });
    }
  }
  return { completedToday, behind };
}
