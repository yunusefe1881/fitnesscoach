/**
 * One repository per table. Table names map 1:1 to the tables described in
 * docs/database-schema.sql, so a future MySQL migration keeps the same names.
 */
import { Repository } from './db.js';

export const TABLES = {
  users: 'users',
  students: 'students',
  workoutPrograms: 'workout_programs',
  workoutDays: 'workout_days',
  exercises: 'exercises',
  exerciseLogs: 'exercise_logs',
  workoutSessions: 'workout_sessions',
  nutritionPlans: 'nutrition_plans',
  meals: 'meals',
  mealItems: 'meal_items',
  mealLogs: 'meal_logs',
  measurements: 'measurements',
  notes: 'trainer_notes',
  messages: 'messages',
  activities: 'activities',
  setLogs: 'set_logs',
  workoutFeedback: 'workout_feedback',
  programTemplates: 'program_templates',
  checkins: 'checkins',
  habits: 'habits',
  habitLogs: 'habit_logs',
};

export const usersRepo = new Repository(TABLES.users);
export const studentsRepo = new Repository(TABLES.students);
export const programsRepo = new Repository(TABLES.workoutPrograms);
export const workoutDaysRepo = new Repository(TABLES.workoutDays);
export const exercisesRepo = new Repository(TABLES.exercises);
export const exerciseLogsRepo = new Repository(TABLES.exerciseLogs);
export const workoutSessionsRepo = new Repository(TABLES.workoutSessions);
export const nutritionPlansRepo = new Repository(TABLES.nutritionPlans);
export const mealsRepo = new Repository(TABLES.meals);
export const mealItemsRepo = new Repository(TABLES.mealItems);
export const mealLogsRepo = new Repository(TABLES.mealLogs);
export const measurementsRepo = new Repository(TABLES.measurements);
export const notesRepo = new Repository(TABLES.notes);
export const messagesRepo = new Repository(TABLES.messages);
export const activitiesRepo = new Repository(TABLES.activities);
export const setLogsRepo = new Repository(TABLES.setLogs);
export const workoutFeedbackRepo = new Repository(TABLES.workoutFeedback);
export const programTemplatesRepo = new Repository(TABLES.programTemplates);
export const checkinsRepo = new Repository(TABLES.checkins);
export const habitsRepo = new Repository(TABLES.habits);
export const habitLogsRepo = new Repository(TABLES.habitLogs);
