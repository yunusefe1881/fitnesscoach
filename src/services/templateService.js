/** Reusable workout programs. A template is a copy: later edits to a program do not change it. */
import { programTemplatesRepo } from '../data/repositories.js';

export async function getTemplates(trainerId) {
  return programTemplatesRepo.findAll({ where: { trainerId }, orderBy: ['name', 'asc'] });
}

export async function saveAsTemplate(trainerId, program) {
  const data = {
    trainerId,
    name: program.name,
    description: program.description || '',
    days: program.days.map((d) => ({
      weekday: d.weekday,
      name: d.name,
      exercises: d.exercises.map(({ name, sets, reps, weight, restSeconds, description }) => ({ name, sets, reps, weight, restSeconds, description })),
    })),
  };
  const existing = await programTemplatesRepo.findOne({ trainerId, name: program.name });
  if (existing) return { template: await programTemplatesRepo.update(existing.id, data), updated: true };
  return { template: await programTemplatesRepo.insert(data), updated: false };
}

export async function deleteTemplate(id) {
  return programTemplatesRepo.remove(id);
}
