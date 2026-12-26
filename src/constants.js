export const ROLES = { trainer: 'trainer', student: 'student' };
export const ROLE_LABELS = { trainer: 'Eğitmen', student: 'Öğrenci' };

export const STUDENT_STATUSES = [
  { value: 'active', label: 'Aktif', tone: 'success' },
  { value: 'paused', label: 'Ara verdi', tone: 'warning' },
  { value: 'inactive', label: 'Pasif', tone: 'neutral' },
];

export const GENDERS = [
  { value: 'female', label: 'Kadın' },
  { value: 'male', label: 'Erkek' },
  { value: 'other', label: 'Diğer' },
];

export const GOALS = ['Yağ yakma', 'Kilo verme', 'Kas kazanma', 'Güç', 'Sıkılaşma', 'Dayanıklılık', 'Genel fitness'];

/** Meal categories, in the order they appear during the day. */
export const MEAL_CATEGORIES = [
  { key: 'breakfast', label: 'Kahvaltı', defaultTime: '07:30' },
  { key: 'snack', label: 'Ara öğün', defaultTime: '10:30' },
  { key: 'lunch', label: 'Öğle yemeği', defaultTime: '13:00' },
  { key: 'preWorkout', label: 'Antrenman öncesi', defaultTime: '16:30' },
  { key: 'postWorkout', label: 'Antrenman sonrası', defaultTime: '19:00' },
  { key: 'dinner', label: 'Akşam yemeği', defaultTime: '20:30' },
];

export const mealCategoryLabel = (key) => MEAL_CATEGORIES.find((c) => c.key === key)?.label || key;

/** Body measurement fields (all centimetres except weight). */
export const MEASUREMENT_FIELDS = [
  { key: 'weight', label: 'Kilo', unit: 'kg' },
  { key: 'waist', label: 'Bel', unit: 'cm' },
  { key: 'chest', label: 'Göğüs', unit: 'cm' },
  { key: 'arm', label: 'Kol', unit: 'cm' },
  { key: 'leg', label: 'Bacak', unit: 'cm' },
  { key: 'hip', label: 'Kalça', unit: 'cm' },
];

export const CIRCUMFERENCE_FIELDS = MEASUREMENT_FIELDS.filter((f) => f.key !== 'weight');
