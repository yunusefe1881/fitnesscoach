export const ROLES = { trainer: 'trainer', student: 'student' };

export const STUDENT_STATUSES = [
  { value: 'active', label: 'Active', tone: 'success' },
  { value: 'paused', label: 'Paused', tone: 'warning' },
  { value: 'inactive', label: 'Inactive', tone: 'neutral' },
];

export const GENDERS = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
  { value: 'other', label: 'Other' },
];

export const GOALS = ['Fat loss', 'Weight loss', 'Muscle gain', 'Strength', 'Toning', 'Endurance', 'General fitness'];

/** Meal categories, in the order they appear during the day. */
export const MEAL_CATEGORIES = [
  { key: 'breakfast', label: 'Breakfast', defaultTime: '07:30' },
  { key: 'snack', label: 'Snack', defaultTime: '10:30' },
  { key: 'lunch', label: 'Lunch', defaultTime: '13:00' },
  { key: 'preWorkout', label: 'Pre-workout', defaultTime: '16:30' },
  { key: 'postWorkout', label: 'Post-workout', defaultTime: '19:00' },
  { key: 'dinner', label: 'Dinner', defaultTime: '20:30' },
];

export const mealCategoryLabel = (key) => MEAL_CATEGORIES.find((c) => c.key === key)?.label || key;

/** Body measurement fields (all centimetres except weight). */
export const MEASUREMENT_FIELDS = [
  { key: 'weight', label: 'Weight', unit: 'kg' },
  { key: 'waist', label: 'Waist', unit: 'cm' },
  { key: 'chest', label: 'Chest', unit: 'cm' },
  { key: 'arm', label: 'Arm', unit: 'cm' },
  { key: 'leg', label: 'Leg', unit: 'cm' },
  { key: 'hip', label: 'Hip', unit: 'cm' },
];

export const CIRCUMFERENCE_FIELDS = MEASUREMENT_FIELDS.filter((f) => f.key !== 'weight');
