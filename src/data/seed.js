/**
 * Realistic demo data, generated relative to "today" so the dashboards always
 * look current. Runs once on first load (or when the user resets demo data).
 */
import * as repos from './repositories.js';
import { startOfWeekISO, addDays, toISODate, todayISO, weekdayIndex } from '../utils/date.js';
import { formatWeight } from '../utils/format.js';
import { generateId } from '../utils/id.js';

const DEMO_PASSWORD = 'demo123';

// Deterministic PRNG so the demo looks the same on every reset.
function createRandom(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (value, step = 0.1) => Math.round(value / step) * step;

// ---------------------------------------------------------------------------
// Program templates. `offset` = days after today's weekday, so the demo
// student always has a workout scheduled today.
// ---------------------------------------------------------------------------
const ex = (name, sets, reps, weight, rest, description = '') => ({ name, sets, reps, weight, rest, description });

const PROGRAM_TEMPLATES = {
  fullBody: {
    name: 'Tüm Vücut Yağ Yakımı',
    description: 'Bileşik hareketlere ve kondisyona odaklanan, haftada üç tüm vücut antrenmanı.',
    days: [
      {
        offset: 0,
        name: 'Tüm Vücut A',
        exercises: [
          ex('Goblet Squat', 3, '12', 20, 90, 'Göğsünü dik tut, kalçalarının arasına otur.'),
          ex('Dumbbell Press', 3, '12', 16, 90, 'İnişi kontrol et, 2 saniyede indir.'),
          ex('Seated Cable Row', 3, '12', 35, 75, 'Her tekrarın sonunda kürek kemiklerini sık.'),
          ex('Glute Bridge', 3, '15', 30, 60, 'En üst noktada 1 saniye bekle.'),
          ex('Floor Plank', 3, '45 sn', 0, 45, 'Karın bölgeni sık, omurganı nötr tut.'),
        ],
      },
      {
        offset: 2,
        name: 'Tüm Vücut B',
        exercises: [
          ex('Romanian Deadlift', 3, '10', 40, 90, 'Kalçadan katlan, dizlerin hafif bükülü olsun.'),
          ex('Push Up', 3, '12', 0, 60, 'Tam hareket açıklığı için gerekirse ellerini yükselt.'),
          ex('Lat Pulldown', 3, '12', 35, 75, 'Dirseklerini kaburgalarına doğru çek.'),
          ex('Alternated Reverse Lunge', 3, '10 / bacak', 10, 75, 'Her iki elde birer dambıl.'),
          ex('Dead Bug', 3, '12', 0, 45, 'Belin yere yapışık kalsın.'),
        ],
      },
      {
        offset: 4,
        name: 'Kondisyon',
        exercises: [
          ex('Assault Bike', 1, '20 dk', 0, 60, 'Sabit tempoda devam et.'),
          ex('Burpees', 4, '15', 0, 60, 'Tempoyu koru, yere yumuşak in.'),
          ex('Alternated Lunge', 3, '12 / bacak', 10, 60),
          ex('Alternating Wave', 4, '30 sn', 0, 45, 'Dönüşümlü dalgalar.'),
        ],
      },
    ],
  },
  upperLower: {
    name: 'Üst / Alt Vücut Hipertrofi',
    description: 'Kademeli yük artışlı dört günlük program. Tüm setlerde tekrar aralığının üst sınırına ulaşınca 2,5 kg ekle.',
    days: [
      {
        offset: 0,
        name: 'Üst Vücut A',
        exercises: [
          ex('Bench Press', 4, '8', 60, 120, 'Kürek kemiklerini geri çek, ayakların yere sağlam bassın.'),
          ex('Barbell Row', 4, '8', 50, 120),
          ex('Overhead Press', 3, '10', 35, 90),
          ex('Lat Pulldown', 3, '12', 45, 75),
          ex('Dumbbell Curl', 3, '12', 12, 60),
          ex('Triceps Pushdown', 3, '12', 20, 60),
        ],
      },
      {
        offset: 1,
        name: 'Alt Vücut A',
        exercises: [
          ex('Barbell Back Squat', 4, '8', 80, 150, 'Paralele veya daha aşağıya in.'),
          ex('Romanian Deadlift', 3, '10', 60, 120),
          ex('Dumbbell Lunge', 3, '12 / bacak', 16, 90),
          ex('Leg Curl', 3, '12', 35, 60),
          ex('Standing Calf Raise', 4, '15', 40, 45),
        ],
      },
      {
        offset: 3,
        name: 'Üst Vücut B',
        exercises: [
          ex('Incline Bench Press', 4, '10', 45, 90),
          ex('Chin Up', 4, '8', 0, 120, 'Gerekirse direnç bandı desteği kullan.'),
          ex('Seated Cable Row', 3, '12', 50, 75),
          ex('Lateral Raise', 3, '15', 8, 45),
          ex('Face Pulls', 3, '15', 15, 45),
        ],
      },
      {
        offset: 4,
        name: 'Alt Vücut B',
        exercises: [
          ex('Barbell Deadlift', 4, '5', 100, 180, 'Her tekrarda yeniden pozisyon al, omurganı nötr tut.'),
          ex('Leg Press', 3, '12', 140, 90),
          ex('Bulgarian Split Squat', 3, '10 / bacak', 14, 90),
          ex('Hip Thrust', 3, '12', 70, 75),
          ex('Decline Leg Raises', 3, '12', 0, 60),
        ],
      },
    ],
  },
  strength: {
    name: 'İtiş / Çekiş / Bacak Güç',
    description: 'Ana hareketlerde düşük tekrarlı, güç odaklı itiş / çekiş / bacak programı.',
    days: [
      {
        offset: 0,
        name: 'İtiş',
        exercises: [
          ex('Bench Press', 5, '5', 45, 150),
          ex('Overhead Press', 4, '6', 30, 120),
          ex('Assisted Triceps Dips', 3, '8', 0, 90),
          ex('Lateral Raise', 3, '15', 6, 45),
        ],
      },
      {
        offset: 1,
        name: 'Çekiş',
        exercises: [
          ex('Barbell Deadlift', 5, '3', 90, 180),
          ex('Chin Up', 4, '6', 0, 120),
          ex('Barbell Row', 3, '8', 40, 90),
          ex('Dumbbell Hammer Curl', 3, '12', 10, 60),
        ],
      },
      {
        offset: 3,
        name: 'Bacak',
        exercises: [
          ex('Barbell Back Squat', 5, '5', 70, 180),
          ex('Barbell Front Squat', 3, '6', 50, 120),
          ex('Hip Thrust', 3, '10', 80, 90),
          ex('Leg Curl', 3, '10', 30, 90),
        ],
      },
    ],
  },
};

const NUTRITION_TEMPLATE = [
  {
    category: 'breakfast',
    time: '07:30',
    items: [
      ['Yulaf ezmesi', '80 g', 303, 10.5, 54, 5.5],
      ['Süzme yoğurt', '150 g', 146, 15, 6, 7],
      ['Yaban mersini', '50 g', 29, 0.4, 7, 0.2],
    ],
  },
  {
    category: 'snack',
    time: '10:30',
    items: [
      ['Elma', '1 orta boy', 95, 0.5, 25, 0.3],
      ['Badem', '30 g', 174, 6, 6, 15],
    ],
  },
  {
    category: 'lunch',
    time: '13:00',
    items: [
      ['Izgara tavuk göğsü', '150 g', 248, 46, 0, 5.4],
      ['Esmer pirinç (pişmiş)', '150 g', 167, 3.9, 35, 1.3],
      ['Karışık salata', '1 kase', 60, 2, 10, 1],
      ['Zeytinyağı', '1 yemek kaşığı', 119, 0, 0, 13.5],
    ],
  },
  {
    category: 'preWorkout',
    time: '16:30',
    items: [
      ['Muz', '1 orta boy', 105, 1.3, 27, 0.4],
      ['Pirinç patlağı', '2 adet', 70, 1.4, 15, 0.5],
    ],
  },
  {
    category: 'postWorkout',
    time: '19:00',
    items: [
      ['Whey protein', '1 ölçek', 120, 24, 3, 1.5],
      ['Yarım yağlı süt', '250 ml', 122, 8, 12, 4.8],
    ],
  },
  {
    category: 'dinner',
    time: '20:30',
    items: [
      ['Somon fileto', '150 g', 312, 31, 0, 20],
      ['Tatlı patates', '200 g', 172, 3.2, 40, 0.2],
      ['Buharda brokoli', '150 g', 51, 4.2, 10, 0.6],
    ],
  },
];

const STUDENTS = [
  {
    name: 'Emma Carter', email: 'emma@fitcoach.app', age: 28, height: 168, gender: 'female', goal: 'Yağ yakma',
    phone: '+44 7700 900111', status: 'active', joinedDaysAgo: 84, startWeight: 72.4, currentWeight: 66.8,
    program: 'fullBody', weightScale: 0.7, adherence: 0.9, today: 'none', plan: 'Yağ Yakımı — 1.900 kcal', calories: 1900,
  },
  {
    name: 'Daniel Reed', email: 'daniel@fitcoach.app', age: 34, height: 182, gender: 'male', goal: 'Kas kazanma',
    phone: '+44 7700 900222', status: 'active', joinedDaysAgo: 70, startWeight: 78.2, currentWeight: 81.9,
    program: 'upperLower', weightScale: 1.1, adherence: 0.88, today: 'full', plan: 'Temiz Hacim — 3.000 kcal', calories: 3000,
  },
  {
    name: 'Sofia Martinez', email: 'sofia@fitcoach.app', age: 25, height: 163, gender: 'female', goal: 'Güç',
    phone: '+44 7700 900333', status: 'active', joinedDaysAgo: 56, startWeight: 57.5, currentWeight: 58.6,
    program: 'strength', weightScale: 0.8, adherence: 0.8, today: 'full', plan: 'Performans — 2.300 kcal', calories: 2300,
  },
  {
    name: 'James Wilson', email: 'james@fitcoach.app', age: 41, height: 178, gender: 'male', goal: 'Kilo verme',
    phone: '+44 7700 900444', status: 'paused', joinedDaysAgo: 63, startWeight: 96.0, currentWeight: 91.3,
    program: 'upperLower', weightScale: 0.85, adherence: 0.45, today: 'none', plan: 'Kilo Verme — 2.200 kcal', calories: 2200,
  },
  {
    name: 'Mia Chen', email: 'mia@fitcoach.app', age: 30, height: 160, gender: 'female', goal: 'Sıkılaşma',
    phone: '+44 7700 900555', status: 'active', joinedDaysAgo: 42, startWeight: 61.2, currentWeight: 58.9,
    program: 'fullBody', weightScale: 0.55, adherence: 0.82, today: 'partial', plan: 'Vücut Kompozisyonu — 1.800 kcal', calories: 1800,
  },
  {
    name: 'Liam Turner', email: 'liam@fitcoach.app', age: 22, height: 185, gender: 'male', goal: 'Genel fitness',
    phone: '+44 7700 900666', status: 'active', joinedDaysAgo: 2, startWeight: 80.5, currentWeight: 80.5,
    program: null, weightScale: 1, adherence: 0, today: 'none', plan: null, calories: null,
  },
];

const NOTES = {
  'Emma Carter': ['Eski sol diz sakatlığı (2021) — derin sıçramalı lunge yaptırma.', 'Çok motive, haftalık görüşmeler iyi sonuç veriyor.'],
  'Daniel Reed': ['Sonraki blokta bench press 65 kg’a çıkarılabilir.'],
  'Sofia Martinez': ['Mart ayında yerel bir powerlifting yarışmasına katılıyor. Zirve bloğu şubatta başlayacak.'],
  'James Wilson': ['İş seyahati nedeniyle 3 hafta ara verdi. Dönüşünde görüş.', 'Bel bölgesi sertleşiyor — ısınmada ek mobilite çalışması.'],
  'Mia Chen': ['Sabah antrenmanlarını tercih ediyor. Akşam yemeği için vejetaryen alternatif istedi.'],
};

const CONVERSATIONS = {
  'Emma Carter': [
    ['student', 'Merhaba Alex! Dün Tüm Vücut B’yi bitirdim, Romanian Deadlift çok daha iyi hissettirdi.', 26],
    ['trainer', 'Harika iş Emma! Bir hafta daha aynı ağırlıkla devam et, sonra artırırız.', 25],
    ['student', 'Tamamdır. Ölçümlerimi pazar mı pazartesi mi gireyim?', 3],
    ['trainer', 'Pazar sabahı, kahvaltıdan önce — her hafta aynı koşullarda.', 2.5],
    ['student', 'Kısa bir soru: akşam yemeğinde somon yerine ton balığı yiyebilir miyim?', 0.6, 'unread'],
  ],
  'Daniel Reed': [
    ['trainer', 'Daniel, squat ağırlıkların güzel artıyor. Toparlanman nasıl?', 30],
    ['student', 'Toparlanmam iyi, ~8 saat uyuyorum. Yine de Alt Vücut A’dan sonra bacaklarım ağrıdı.', 29],
    ['trainer', 'Bu hacimde beklenen bir şey. Proteini yüksek tut ve plana sadık kal.', 28],
  ],
  'Sofia Martinez': [
    ['student', 'Kilitleme aşamam için yardımcı hareketler ekleyebilir miyiz?', 50],
    ['trainer', 'Evet — haftaya İtiş gününe board press ekleyeceğim.', 48],
  ],
  'James Wilson': [
    ['trainer', 'Umarım seyahatin iyi geçiyordur James. Fırsat buldukça yürüyüş yap!', 120],
    ['student', 'Teşekkürler! Haftaya dönüyorum, yeniden başlamaya hazırım.', 96],
  ],
  'Mia Chen': [
    ['student', 'Günaydın! Bugünkü antrenmana başladım ama erken bırakmam gerekti, akşam tamamlayacağım.', 1.2, 'unread'],
    ['student', 'Bir de öğle yemeğindeki tavuk yerine vejetaryen bir seçenek var mı?', 1, 'unread'],
  ],
  'Liam Turner': [['trainer', 'Aramıza hoş geldin Liam! Programın 48 saat içinde hazır olacak.', 40]],
};

export function seedDatabase() {
  const random = createRandom(42);
  const today = new Date();
  const todayStr = todayISO();
  const todayIdx = weekdayIndex(today);
  const hoursAgo = (h) => new Date(Date.now() - h * 3600 * 1000).toISOString();
  const atDate = (dateStr, hour, minute = 0) => {
    const d = new Date(dateStr + 'T00:00:00');
    d.setHours(hour, minute, 0, 0);
    return d.toISOString();
  };

  const tables = Object.fromEntries(Object.keys(repos.TABLES).map((k) => [k, []]));
  const stamp = (row, created = new Date().toISOString()) => ({ createdAt: created, updatedAt: created, ...row });

  // ---- Trainer --------------------------------------------------------------
  const trainer = stamp({
    id: 'usr_trainer01',
    role: 'trainer',
    name: 'Alex Morgan',
    email: 'trainer@fitcoach.app',
    password: DEMO_PASSWORD,
    avatar: null,
    title: 'Baş Antrenör · NSCA-CPT',
  }, addDays(today, -400).toISOString());
  tables.users.push(trainer);

  STUDENTS.forEach((spec, studentIndex) => {
    const joinedAt = toISODate(addDays(today, -spec.joinedDaysAgo));
    const userId = generateId('usr');
    const studentId = generateId('stu');
    tables.users.push(stamp({
      id: userId, role: 'student', name: spec.name, email: spec.email, password: DEMO_PASSWORD, avatar: null,
    }, atDate(joinedAt, 10)));
    tables.students.push(stamp({
      id: studentId, userId, trainerId: trainer.id, age: spec.age, height: spec.height, gender: spec.gender,
      goal: spec.goal, phone: spec.phone, status: spec.status, joinedAt, startWeight: spec.startWeight,
    }, atDate(joinedAt, 10)));

    tables.activities.push(stamp({
      id: generateId('act'), trainerId: trainer.id, studentId, type: 'student_added',
      text: `${spec.name} yeni öğrenci olarak katıldı`,
    }, atDate(joinedAt, 10)));

    // ---- Measurements: weekly, trending from start to current weight -------
    const weeks = Math.floor(spec.joinedDaysAgo / 7);
    for (let w = 0; w <= weeks; w += 1) {
      const progress = weeks === 0 ? 1 : w / weeks;
      const date = w === weeks && weeks > 0 ? toISODate(addDays(today, -1 - (studentIndex % 3))) : toISODate(addDays(joinedAt, w * 7));
      const noise = w === 0 || w === weeks ? 0 : (random() - 0.5) * 0.8;
      const weight = round(spec.startWeight + (spec.currentWeight - spec.startWeight) * progress + noise);
      const delta = weight - spec.startWeight;
      const female = spec.gender === 'female';
      tables.measurements.push(stamp({
        id: generateId('mea'), studentId, date, weight,
        waist: round((female ? 78 : 92) + delta * 0.9 + (random() - 0.5) * 0.6),
        chest: round((female ? 92 : 104) + delta * 0.35),
        arm: round((female ? 29 : 35) + delta * 0.12 + (random() - 0.5) * 0.3),
        leg: round((female ? 56 : 59) + delta * 0.3),
        hip: round((female ? 102 : 101) + delta * 0.6),
        note: w === 0 ? 'İlk değerlendirme' : '',
      }, atDate(date, 8, 15)));
    }

    // ---- Workout program + history --------------------------------------
    if (spec.program) {
      const template = PROGRAM_TEMPLATES[spec.program];
      const programId = generateId('wpr');
      tables.workoutPrograms.push(stamp({
        id: programId, studentId, trainerId: trainer.id, name: template.name, description: template.description,
        isActive: true, startDate: joinedAt,
      }, atDate(joinedAt, 12)));

      const days = template.days.map((day, dayIndex) => {
        const dayId = generateId('wdy');
        const weekday = (todayIdx + day.offset) % 7;
        tables.workoutDays.push(stamp({ id: dayId, programId, weekday, name: day.name, position: dayIndex }));
        const exercises = day.exercises.map((e, position) => {
          const row = stamp({
            id: generateId('exe'), dayId, programId, name: e.name, sets: e.sets, reps: e.reps,
            weight: e.weight ? round(e.weight * spec.weightScale, 2.5) : 0, restSeconds: e.rest,
            description: e.description, position,
          });
          tables.exercises.push(row);
          return row;
        });
        return { dayId, weekday, name: day.name, exercises };
      });

      // Walk every past date since joining.
      for (let back = spec.joinedDaysAgo - 1; back >= 0; back -= 1) {
        const dateStr = toISODate(addDays(today, -back));
        const day = days.find((d) => d.weekday === weekdayIndex(dateStr));
        if (!day) continue;

        let completedCount = 0;
        if (back === 0) {
          completedCount = spec.today === 'full' ? day.exercises.length : spec.today === 'partial' ? 2 : 0;
        } else {
          // Paused student: no workouts in the last 3 weeks.
          const paused = spec.status === 'paused' && back < 21;
          const roll = random();
          if (!paused && roll < spec.adherence) completedCount = day.exercises.length;
          else if (!paused && roll < spec.adherence + 0.08) completedCount = Math.ceil(day.exercises.length / 2);
        }

        // Demo students started lighter and built up to the current weight.
        const weightAt = (weight) => (weight ? Math.max(2.5, round(weight * (1 - (0.25 * back) / spec.joinedDaysAgo), 2.5)) : 0);
        const baseHour = 17 + Math.floor(random() * 3);
        day.exercises.slice(0, completedCount).forEach((e, i) => {
          tables.exerciseLogs.push(stamp({
            id: generateId('elg'), studentId, exerciseId: e.id, dayId: day.dayId, programId, date: dateStr,
            name: e.name, sets: e.sets, reps: e.reps, weight: weightAt(e.weight), completedAt: atDate(dateStr, baseHour, i * 8),
          }, atDate(dateStr, baseHour, i * 8)));
        });

        if (completedCount && completedCount === day.exercises.length) {
          const completedAt = back === 0 ? hoursAgo(2 + studentIndex) : atDate(dateStr, baseHour + 1, 5);
          tables.workoutSessions.push(stamp({
            id: generateId('wss'), studentId, programId, dayId: day.dayId, dayName: day.name, date: dateStr,
            exerciseCount: day.exercises.length, completedAt,
          }, completedAt));
          if (back <= 4) {
            tables.activities.push(stamp({
              id: generateId('act'), trainerId: trainer.id, studentId, type: 'workout_completed',
              text: `${spec.name}, “${day.name}” antrenmanını tamamladı`,
            }, completedAt));
          }
        }
      }
    }

    // ---- Nutrition plan + meal logs ---------------------------------------
    if (spec.plan) {
      const planId = generateId('npl');
      tables.nutritionPlans.push(stamp({
        id: planId, studentId, trainerId: trainer.id, name: spec.plan, targetCalories: spec.calories,
        notes: 'Günde en az 2,5 L su iç. Gerekirse aynı gruptaki besinleri birbiriyle değiştir.', isActive: true,
      }, atDate(joinedAt, 13)));
      const meals = NUTRITION_TEMPLATE.map((meal, position) => {
        const mealId = generateId('mel');
        tables.meals.push(stamp({ id: mealId, planId, category: meal.category, time: meal.time, position }));
        meal.items.forEach(([food, quantity, calories, protein, carbs, fat], itemPos) => {
          tables.mealItems.push(stamp({
            id: generateId('mit'), mealId, food, quantity, calories, protein, carbs, fat, position: itemPos,
          }));
        });
        return { mealId, time: meal.time };
      });
      for (let back = Math.min(spec.joinedDaysAgo - 1, 13); back >= 0; back -= 1) {
        const dateStr = toISODate(addDays(today, -back));
        meals.forEach((meal, i) => {
          const done = back === 0 ? i < (studentIndex === 0 ? 1 : 3) : random() < spec.adherence;
          if (!done || (spec.status === 'paused' && back < 21)) return;
          const [h, m] = meal.time.split(':').map(Number);
          tables.mealLogs.push(stamp({
            id: generateId('mlg'), studentId, mealId: meal.mealId, planId, date: dateStr, completedAt: atDate(dateStr, h, m + 10),
          }, atDate(dateStr, h, m + 10)));
        });
      }
    }

    // ---- Habits + weekly check-in (first demo student) ----------------------
    if (studentIndex === 0) {
      [['Su', 'bardak', 10, 1], ['Adım', 'adım', 8000, 1000]].forEach(([label, unit, target, step], h) => {
        const habitId = generateId('hab');
        tables.habits.push(stamp({ id: habitId, studentId, label, unit, target, step, isActive: true }, atDate(joinedAt, 14, h)));
        for (let back = 6; back >= 1; back -= 1) {
          tables.habitLogs.push(stamp({
            id: generateId('hlg'), habitId, studentId, date: toISODate(addDays(today, -back)), value: back === 5 ? target * 0.5 : target, target,
          }));
        }
      });
      const weekStart = startOfWeekISO(addDays(today, -7));
      tables.checkins.push(stamp({
        id: generateId('chk'), studentId, weekStart, sleep: 2, energy: 3, stress: 4, soreness: 2, note: 'İş yoğundu, iki gece geç yattım.',
      }, atDate(toISODate(addDays(weekStart, 6)), 20)));
    }

    // ---- Private notes ------------------------------------------------------
    (NOTES[spec.name] || []).forEach((content, i) => {
      tables.notes.push(stamp({
        id: generateId('not'), trainerId: trainer.id, studentId, content, pinned: i === 0,
      }, hoursAgo(24 * (10 + i * 5))));
    });

    // ---- Messages ---------------------------------------------------------
    (CONVERSATIONS[spec.name] || []).forEach(([from, content, hours, state]) => {
      const createdAt = hoursAgo(hours);
      const fromTrainer = from === 'trainer';
      tables.messages.push(stamp({
        id: generateId('msg'),
        senderId: fromTrainer ? trainer.id : userId,
        receiverId: fromTrainer ? userId : trainer.id,
        content,
        readAt: state === 'unread' ? null : createdAt,
      }, createdAt));
    });
  });

  // Recent measurement activities
  tables.measurements
    .filter((m) => m.date >= toISODate(addDays(today, -3)))
    .forEach((m) => {
      const student = tables.students.find((s) => s.id === m.studentId);
      const user = tables.users.find((u) => u.id === student.userId);
      tables.activities.push(stamp({
        id: generateId('act'), trainerId: trainer.id, studentId: student.id, type: 'measurement_added',
        text: `${user.name} yeni ölçüm kaydetti (${formatWeight(m.weight)})`,
      }, m.createdAt));
    });

  Object.entries(repos.TABLES).forEach(([key]) => {
    const repoName = {
      users: 'usersRepo', students: 'studentsRepo', workoutPrograms: 'programsRepo', workoutDays: 'workoutDaysRepo',
      exercises: 'exercisesRepo', exerciseLogs: 'exerciseLogsRepo', workoutSessions: 'workoutSessionsRepo',
      nutritionPlans: 'nutritionPlansRepo', meals: 'mealsRepo', mealItems: 'mealItemsRepo', mealLogs: 'mealLogsRepo',
      measurements: 'measurementsRepo', notes: 'notesRepo', messages: 'messagesRepo', activities: 'activitiesRepo',
      setLogs: 'setLogsRepo', workoutFeedback: 'workoutFeedbackRepo', programTemplates: 'programTemplatesRepo',
      checkins: 'checkinsRepo', habits: 'habitsRepo', habitLogs: 'habitLogsRepo',
    }[key];
    repos[repoName].replaceAll(tables[key]);
  });

  return { seededAt: new Date().toISOString(), today: todayStr };
}
