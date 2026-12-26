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

/** Answers after a workout; the stored value is the position, starting at 1. */
export const EFFORT_OPTIONS = ['Çok kolay', 'Kolay', 'Orta', 'Zor', 'Çok zor'];
export const effortLabel = (value) => EFFORT_OPTIONS[value - 1] || '—';

/** Weekly check-in questions, answered from 1 to 5. */
const QUALITY = ['Çok kötü', 'Kötü', 'Orta', 'İyi', 'Çok iyi'];
export const CHECKIN_FIELDS = [
  { key: 'sleep', label: 'Uyku', question: 'Bu hafta nasıl uyudunuz?', options: QUALITY, highIsGood: true },
  { key: 'energy', label: 'Enerji', question: 'Enerjiniz nasıldı?', options: QUALITY, highIsGood: true },
  { key: 'stress', label: 'Stres', question: 'Ne kadar stresliydiniz?', options: ['Hiç', 'Az', 'Orta', 'Çok', 'Aşırı'], highIsGood: false },
  { key: 'soreness', label: 'Ağrı', question: 'Ağrı veya sakatlık hissettiniz mi?', options: ['Hiç', 'Az', 'Orta', 'Çok', 'Aşırı'], highIsGood: false },
];

export const HABIT_PRESETS = [
  { label: 'Su', unit: 'bardak', target: 10, step: 1 },
  { label: 'Adım', unit: 'adım', target: 8000, step: 1000 },
  { label: 'Uyku', unit: 'saat', target: 8, step: 0.5 },
];
