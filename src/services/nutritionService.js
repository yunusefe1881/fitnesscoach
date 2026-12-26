import { nutritionPlansRepo, mealsRepo, mealItemsRepo, mealLogsRepo, studentsRepo, usersRepo } from '../data/repositories.js';
import { MEAL_CATEGORIES } from '../constants.js';
import { todayISO } from '../utils/date.js';
import { percent } from '../utils/format.js';
import { toNumberOrNull } from '../utils/validation.js';
import { logActivity } from './activityService.js';

const MACROS = ['calories', 'protein', 'carbs', 'fat'];
const MACRO_LABELS = { calories: 'kalori', protein: 'protein', carbs: 'karbonhidrat', fat: 'yağ' };
const categoryOrder = (key) => MEAL_CATEGORIES.findIndex((c) => c.key === key);

export function sumMacros(items) {
  const totals = { calories: 0, protein: 0, carbs: 0, fat: 0 };
  items.forEach((item) => {
    MACROS.forEach((m) => {
      totals[m] += Number(item[m]) || 0;
    });
  });
  MACROS.forEach((m) => {
    totals[m] = Math.round(totals[m] * 10) / 10;
  });
  return totals;
}

async function assemblePlan(plan) {
  if (!plan) return null;
  const meals = await mealsRepo.findAll({ where: { planId: plan.id } });
  const mealIds = meals.map((m) => m.id);
  const items = await mealItemsRepo.findAll({ where: { mealId: mealIds }, orderBy: ['position', 'asc'] });
  const assembledMeals = meals
    .sort((a, b) => categoryOrder(a.category) - categoryOrder(b.category) || (a.time || '').localeCompare(b.time || ''))
    .map((meal) => {
      const mealItems = items.filter((i) => i.mealId === meal.id);
      return { ...meal, items: mealItems, totals: sumMacros(mealItems) };
    });
  return { ...plan, meals: assembledMeals, totals: sumMacros(items) };
}

export async function getPlans(studentId) {
  const plans = await nutritionPlansRepo.findAll({ where: { studentId }, orderBy: ['createdAt', 'desc'] });
  return Promise.all(plans.map(assemblePlan));
}

export async function getPlan(planId) {
  return assemblePlan(await nutritionPlansRepo.findById(planId));
}

export async function getActivePlan(studentId) {
  return assemblePlan(await nutritionPlansRepo.findOne({ studentId, isActive: true }));
}

export function validatePlan(plan) {
  if (!plan.name?.trim()) throw new Error('Plan adı zorunludur.');
  if (!plan.meals?.length) throw new Error('En az bir öğün ekleyin.');
  plan.meals.forEach((meal) => {
    if (!MEAL_CATEGORIES.some((c) => c.key === meal.category)) throw new Error('Geçersiz öğün kategorisi.');
    if (!meal.items?.length) throw new Error('Her öğünde en az bir besin olmalı.');
    meal.items.forEach((item) => {
      if (!item.food?.trim()) throw new Error('Her besinin bir adı olmalı.');
      if (!item.quantity?.toString().trim()) throw new Error(`“${item.food}” için miktar girin.`);
      MACROS.forEach((m) => {
        if (item[m] !== '' && item[m] != null && (Number.isNaN(Number(item[m])) || Number(item[m]) < 0)) {
          throw new Error(`“${item.food}”: ${MACRO_LABELS[m]} değeri negatif olmayan bir sayı olmalı.`);
        }
      });
    });
  });
}

/** Create/update a plan with nested meals and items (ids preserved). */
export async function savePlan(input) {
  validatePlan(input);
  const base = {
    studentId: input.studentId,
    trainerId: input.trainerId,
    name: input.name.trim(),
    targetCalories: toNumberOrNull(input.targetCalories),
    notes: (input.notes || '').trim(),
    isActive: Boolean(input.isActive),
  };
  const isNew = !input.id;
  const plan = isNew ? await nutritionPlansRepo.insert(base) : await nutritionPlansRepo.update(input.id, base);
  if (plan.isActive) await deactivateOtherPlans(plan.studentId, plan.id);

  const existingMeals = await mealsRepo.findAll({ where: { planId: plan.id } });
  const existingItems = await mealItemsRepo.findAll({ where: { mealId: existingMeals.map((m) => m.id) } });
  const keptMeals = new Set();
  const keptItems = new Set();

  for (const [position, meal] of input.meals.entries()) {
    const mealData = { planId: plan.id, category: meal.category, time: meal.time || '', position };
    const savedMeal = existingMeals.some((m) => m.id === meal.id)
      ? await mealsRepo.update(meal.id, mealData)
      : await mealsRepo.insert(mealData);
    keptMeals.add(savedMeal.id);
    for (const [itemPos, item] of meal.items.entries()) {
      const itemData = {
        mealId: savedMeal.id,
        food: item.food.trim(),
        quantity: String(item.quantity).trim(),
        calories: toNumberOrNull(item.calories),
        protein: toNumberOrNull(item.protein),
        carbs: toNumberOrNull(item.carbs),
        fat: toNumberOrNull(item.fat),
        position: itemPos,
      };
      const saved = existingItems.some((i) => i.id === item.id)
        ? await mealItemsRepo.update(item.id, itemData)
        : await mealItemsRepo.insert(itemData);
      keptItems.add(saved.id);
    }
  }
  for (const i of existingItems) if (!keptItems.has(i.id)) await mealItemsRepo.remove(i.id);
  for (const m of existingMeals) if (!keptMeals.has(m.id)) await mealsRepo.remove(m.id);

  if (isNew) {
    const student = await studentsRepo.findById(plan.studentId);
    const user = student && (await usersRepo.findById(student.userId));
    await logActivity({
      trainerId: plan.trainerId,
      studentId: plan.studentId,
      type: 'nutrition_assigned',
      text: `${user?.name} için beslenme planı atandı: “${plan.name}”`,
    });
  }
  return getPlan(plan.id);
}

async function deactivateOtherPlans(studentId, keepId) {
  const others = await nutritionPlansRepo.findAll({ where: { studentId, isActive: true } });
  for (const p of others) if (p.id !== keepId) await nutritionPlansRepo.update(p.id, { isActive: false });
}

export async function activatePlan(planId) {
  const plan = await nutritionPlansRepo.update(planId, { isActive: true });
  await deactivateOtherPlans(plan.studentId, plan.id);
  return plan;
}

export async function deletePlan(planId) {
  const meals = await mealsRepo.findAll({ where: { planId } });
  const mealIds = meals.map((m) => m.id);
  await mealItemsRepo.removeWhere({ mealId: mealIds });
  await mealLogsRepo.removeWhere({ planId });
  await mealsRepo.removeWhere({ planId });
  await nutritionPlansRepo.remove(planId);
}

/** Active plan for a date, with completion state for each meal. */
export async function getDailyNutrition(studentId, date = todayISO()) {
  const plan = await getActivePlan(studentId);
  if (!plan) return { plan: null };
  const logs = await mealLogsRepo.findAll({ where: { studentId, date } });
  const doneIds = new Set(logs.map((l) => l.mealId));
  const meals = plan.meals.map((m) => ({ ...m, completed: doneIds.has(m.id) }));
  const completedMeals = meals.filter((m) => m.completed);
  const consumed = sumMacros(completedMeals.flatMap((m) => m.items));
  return {
    plan: { ...plan, meals },
    date,
    completedCount: completedMeals.length,
    total: meals.length,
    percent: percent(completedMeals.length, meals.length),
    consumed,
  };
}

export async function toggleMeal(studentId, mealId, date = todayISO()) {
  if (date > todayISO()) throw new Error('Gelecekteki öğünleri işaretleyemezsiniz.');
  const existing = await mealLogsRepo.findOne({ studentId, mealId, date });
  if (existing) {
    await mealLogsRepo.remove(existing.id);
    return false;
  }
  const meal = await mealsRepo.findById(mealId);
  if (!meal) throw new Error('Öğün bulunamadı.');
  await mealLogsRepo.insert({ studentId, mealId, planId: meal.planId, date, completedAt: new Date().toISOString() });
  return true;
}
