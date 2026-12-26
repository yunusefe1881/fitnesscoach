/**
 * Composes data from several services into dashboard view-models so pages
 * stay free of business logic.
 */
import { listStudents, getStudentByUserId } from './studentService.js';
import { getTrainerWorkoutStats, getWorkoutForDate, getWeekOverview, getActiveProgram } from './workoutService.js';
import { getDailyNutrition } from './nutritionService.js';
import { getMeasurementSummary } from './measurementService.js';
import { getRecentActivities } from './activityService.js';
import { getUnreadCount, getRecentReceived } from './messageService.js';
import { getCheckins, getStudentReports } from './checkinService.js';
import { getHabits } from './habitService.js';
import { startOfWeekISO, todayISO } from '../utils/date.js';

export async function getTrainerDashboard(trainerId) {
  const students = await listStudents(trainerId, { sort: 'newest' });
  const { completedToday, behind } = await getTrainerWorkoutStats(trainerId);
  const activeStudents = students.filter((s) => s.status === 'active');
  const byId = Object.fromEntries(students.map((s) => [s.id, s]));
  return {
    totalStudents: students.length,
    activeStudents: activeStudents.length,
    completedToday,
    behind: behind.map((b) => ({ ...b, student: byId[b.student.id] })),
    recentStudents: students.slice(0, 5),
    activities: await getRecentActivities(trainerId, 8),
    reports: await getStudentReports(trainerId),
    unreadCount: await getUnreadCount(trainerId),
    recentMessages: await getRecentReceived(trainerId, 4),
  };
}

export async function getStudentDashboard(userId) {
  const student = await getStudentByUserId(userId);
  if (!student) return null;
  const program = await getActiveProgram(student.id);
  return {
    student,
    workout: await getWorkoutForDate(student.id, todayISO(), program),
    week: await getWeekOverview(student.id, todayISO(), program),
    nutrition: await getDailyNutrition(student.id),
    measurements: await getMeasurementSummary(student.id),
    habits: await getHabits(student.id),
    checkin: (await getCheckins(student.id)).find((c) => c.weekStart === startOfWeekISO()),
    unreadCount: await getUnreadCount(userId),
    recentMessages: await getRecentReceived(userId, 3),
  };
}
