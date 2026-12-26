import {
  studentsRepo,
  usersRepo,
  programsRepo,
  workoutDaysRepo,
  exercisesRepo,
  exerciseLogsRepo,
  workoutSessionsRepo,
  nutritionPlansRepo,
  mealsRepo,
  mealItemsRepo,
  mealLogsRepo,
  measurementsRepo,
  notesRepo,
  messagesRepo,
  activitiesRepo,
  setLogsRepo,
  workoutFeedbackRepo,
  checkinsRepo,
  habitsRepo,
  habitLogsRepo,
} from '../data/repositories.js';
import { ROLES } from '../constants.js';
import { todayISO } from '../utils/date.js';
import { searchKey } from '../utils/format.js';
import { toNumberOrNull } from '../utils/validation.js';
import { isEmailTaken, toPublicUser } from './authService.js';
import { getLatestMeasurement } from './measurementService.js';
import { logActivity } from './activityService.js';

/** Joins a student row with its user account and latest weight. */
async function hydrate(student) {
  if (!student) return null;
  const user = await usersRepo.findById(student.userId);
  const latest = await getLatestMeasurement(student.id);
  const program = await programsRepo.findOne({ studentId: student.id, isActive: true });
  const plan = await nutritionPlansRepo.findOne({ studentId: student.id, isActive: true });
  return {
    ...student,
    user: toPublicUser(user),
    name: user?.name || 'Bilinmiyor',
    email: user?.email || '',
    avatar: user?.avatar || null,
    currentWeight: latest?.weight ?? student.startWeight ?? null,
    lastMeasurementDate: latest?.date || null,
    activeProgramName: program?.name || null,
    activePlanName: plan?.name || null,
  };
}

export async function listStudents(trainerId, { search = '', status = 'all', sort = 'name' } = {}) {
  const rows = await studentsRepo.findAll({ where: { trainerId } });
  let students = await Promise.all(rows.map(hydrate));
  const term = searchKey(search.trim());
  if (term) {
    students = students.filter(
      (s) => searchKey(s.name).includes(term) || searchKey(s.email).includes(term) || searchKey(s.goal).includes(term),
    );
  }
  if (status !== 'all') students = students.filter((s) => s.status === status);
  const sorters = {
    name: (a, b) => a.name.localeCompare(b.name, 'tr'),
    newest: (a, b) => b.joinedAt.localeCompare(a.joinedAt),
    oldest: (a, b) => a.joinedAt.localeCompare(b.joinedAt),
  };
  return students.sort(sorters[sort] || sorters.name);
}

export async function getStudent(studentId) {
  return hydrate(await studentsRepo.findById(studentId));
}

export async function getStudentByUserId(userId) {
  return hydrate(await studentsRepo.findOne({ userId }));
}

export async function getTrainerForStudent(studentId) {
  const student = await studentsRepo.findById(studentId);
  return student ? toPublicUser(await usersRepo.findById(student.trainerId)) : null;
}

function studentFields(data) {
  return {
    age: toNumberOrNull(data.age),
    height: toNumberOrNull(data.height),
    gender: data.gender || 'other',
    goal: data.goal || '',
    phone: (data.phone || '').trim(),
    status: data.status || 'active',
  };
}

export async function createStudent(trainerId, data) {
  const email = data.email.trim().toLowerCase();
  if (await isEmailTaken(email)) throw new Error('Bu e-posta ile kayıtlı bir kullanıcı zaten var.');

  const user = await usersRepo.insert({
    role: ROLES.student,
    name: data.name.trim(),
    email,
    password: data.password || 'demo123',
    avatar: data.avatar || null,
  });
  const joinedAt = data.joinedAt || todayISO();
  const student = await studentsRepo.insert({
    userId: user.id,
    trainerId,
    joinedAt,
    startWeight: toNumberOrNull(data.weight),
    ...studentFields(data),
  });
  if (toNumberOrNull(data.weight) != null) {
    await measurementsRepo.insert({
      studentId: student.id,
      date: joinedAt,
      weight: toNumberOrNull(data.weight),
      waist: null,
      chest: null,
      arm: null,
      leg: null,
      hip: null,
      note: 'Başlangıç kilosu',
    });
  }
  await logActivity({ trainerId, studentId: student.id, type: 'student_added', text: `${user.name} yeni öğrenci olarak katıldı` });
  return hydrate(student);
}

export async function updateStudent(studentId, data) {
  const student = await studentsRepo.findById(studentId);
  if (!student) throw new Error('Öğrenci bulunamadı.');
  const email = data.email.trim().toLowerCase();
  if (await isEmailTaken(email, student.userId)) throw new Error('Bu e-posta ile kayıtlı bir kullanıcı zaten var.');
  const userPatch = { name: data.name.trim(), email, avatar: data.avatar ?? null };
  if (data.password) userPatch.password = data.password;
  await usersRepo.update(student.userId, userPatch);
  await studentsRepo.update(studentId, studentFields(data));
  return getStudent(studentId);
}

export async function setStudentStatus(studentId, status) {
  await studentsRepo.update(studentId, { status });
}

/** Deletes a student and everything that belongs to them (cascade). */
export async function deleteStudent(studentId) {
  const student = await studentsRepo.findById(studentId);
  if (!student) return;

  const programs = await programsRepo.findAll({ where: { studentId } });
  for (const p of programs) {
    await exercisesRepo.removeWhere({ programId: p.id });
    await workoutDaysRepo.removeWhere({ programId: p.id });
  }
  await programsRepo.removeWhere({ studentId });
  await exerciseLogsRepo.removeWhere({ studentId });
  await workoutSessionsRepo.removeWhere({ studentId });
  for (const repo of [setLogsRepo, workoutFeedbackRepo, checkinsRepo, habitsRepo, habitLogsRepo]) await repo.removeWhere({ studentId });

  const plans = await nutritionPlansRepo.findAll({ where: { studentId } });
  for (const plan of plans) {
    const meals = await mealsRepo.findAll({ where: { planId: plan.id } });
    await mealItemsRepo.removeWhere({ mealId: meals.map((m) => m.id) });
    await mealsRepo.removeWhere({ planId: plan.id });
  }
  await nutritionPlansRepo.removeWhere({ studentId });
  await mealLogsRepo.removeWhere({ studentId });

  await measurementsRepo.removeWhere({ studentId });
  await notesRepo.removeWhere({ studentId });
  await activitiesRepo.removeWhere({ studentId });
  await messagesRepo.removeWhere({ senderId: student.userId });
  await messagesRepo.removeWhere({ receiverId: student.userId });
  await studentsRepo.remove(studentId);
  await usersRepo.remove(student.userId);
}
