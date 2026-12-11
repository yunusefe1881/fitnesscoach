import { activitiesRepo } from '../data/repositories.js';

export async function logActivity({ trainerId, studentId, type, text }) {
  if (!trainerId) return null;
  return activitiesRepo.insert({ trainerId, studentId, type, text });
}

export async function getRecentActivities(trainerId, limit = 8) {
  return activitiesRepo.findAll({ where: { trainerId }, orderBy: ['createdAt', 'desc'], limit });
}
