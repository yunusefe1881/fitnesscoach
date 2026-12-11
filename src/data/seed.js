/**
 * Realistic demo data, generated relative to "today" so the dashboards always
 * look current. Runs once on first load (or when the user resets demo data).
 */
import * as repos from './repositories.js';
import { addDays, toISODate, todayISO, weekdayIndex } from '../utils/date.js';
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
    name: 'Full Body Fat Loss',
    description: 'Three full-body sessions per week focused on compound lifts and conditioning.',
    days: [
      {
        offset: 0,
        name: 'Full Body A',
        exercises: [
          ex('Goblet Squat', 3, '12', 20, 90, 'Keep chest up, sit between the hips.'),
          ex('Dumbbell Bench Press', 3, '12', 16, 90, 'Control the eccentric, 2 seconds down.'),
          ex('Seated Cable Row', 3, '12', 35, 75, 'Squeeze shoulder blades at the end of each rep.'),
          ex('Glute Bridge', 3, '15', 30, 60, 'Pause 1 second at the top.'),
          ex('Plank', 3, '45 sec', 0, 45, 'Brace the core, neutral spine.'),
        ],
      },
      {
        offset: 2,
        name: 'Full Body B',
        exercises: [
          ex('Romanian Deadlift', 3, '10', 40, 90, 'Hinge at the hips, soft knees.'),
          ex('Push-ups', 3, '12', 0, 60, 'Elevate hands if needed to keep full range.'),
          ex('Lat Pulldown', 3, '12', 35, 75, 'Pull elbows down towards the ribs.'),
          ex('Reverse Lunge', 3, '10 / leg', 10, 75, 'Dumbbell in each hand.'),
          ex('Dead Bug', 3, '12', 0, 45, 'Lower back stays glued to the floor.'),
        ],
      },
      {
        offset: 4,
        name: 'Conditioning',
        exercises: [
          ex('Rowing Machine', 1, '20 min', 0, 60, 'Steady pace, ~24 strokes/min.'),
          ex('Kettlebell Swing', 4, '15', 16, 60, 'Explosive hip drive.'),
          ex('Box Step-up', 3, '12 / leg', 10, 60),
          ex('Battle Ropes', 4, '30 sec', 0, 45, 'Alternating waves.'),
        ],
      },
    ],
  },
  upperLower: {
    name: 'Upper / Lower Hypertrophy',
    description: 'Four-day split with progressive overload. Add 2.5 kg when all sets hit the top of the rep range.',
    days: [
      {
        offset: 0,
        name: 'Upper Body A',
        exercises: [
          ex('Barbell Bench Press', 4, '8', 60, 120, 'Retract scapula, feet planted.'),
          ex('Barbell Row', 4, '8', 50, 120),
          ex('Overhead Press', 3, '10', 35, 90),
          ex('Lat Pulldown', 3, '12', 45, 75),
          ex('Biceps Curl', 3, '12', 12, 60),
          ex('Triceps Pushdown', 3, '12', 20, 60),
        ],
      },
      {
        offset: 1,
        name: 'Lower Body A',
        exercises: [
          ex('Back Squat', 4, '8', 80, 150, 'Depth to parallel or below.'),
          ex('Romanian Deadlift', 3, '10', 60, 120),
          ex('Walking Lunges', 3, '12 / leg', 16, 90),
          ex('Lying Leg Curl', 3, '12', 35, 60),
          ex('Standing Calf Raise', 4, '15', 40, 45),
        ],
      },
      {
        offset: 3,
        name: 'Upper Body B',
        exercises: [
          ex('Incline Dumbbell Press', 4, '10', 22, 90),
          ex('Pull-ups', 4, '8', 0, 120, 'Use band assistance if needed.'),
          ex('Seated Cable Row', 3, '12', 50, 75),
          ex('Lateral Raise', 3, '15', 8, 45),
          ex('Face Pull', 3, '15', 15, 45),
        ],
      },
      {
        offset: 4,
        name: 'Lower Body B',
        exercises: [
          ex('Deadlift', 4, '5', 100, 180, 'Reset each rep, neutral spine.'),
          ex('Leg Press', 3, '12', 140, 90),
          ex('Bulgarian Split Squat', 3, '10 / leg', 14, 90),
          ex('Hip Thrust', 3, '12', 70, 75),
          ex('Hanging Leg Raise', 3, '12', 0, 60),
        ],
      },
    ],
  },
  strength: {
    name: 'Push / Pull / Legs Strength',
    description: 'Strength-focused PPL with low reps on main lifts.',
    days: [
      {
        offset: 0,
        name: 'Push',
        exercises: [
          ex('Barbell Bench Press', 5, '5', 45, 150),
          ex('Overhead Press', 4, '6', 30, 120),
          ex('Dips', 3, '8', 0, 90),
          ex('Lateral Raise', 3, '15', 6, 45),
        ],
      },
      {
        offset: 1,
        name: 'Pull',
        exercises: [
          ex('Deadlift', 5, '3', 90, 180),
          ex('Pull-ups', 4, '6', 0, 120),
          ex('Barbell Row', 3, '8', 40, 90),
          ex('Hammer Curl', 3, '12', 10, 60),
        ],
      },
      {
        offset: 3,
        name: 'Legs',
        exercises: [
          ex('Back Squat', 5, '5', 70, 180),
          ex('Front Squat', 3, '6', 50, 120),
          ex('Hip Thrust', 3, '10', 80, 90),
          ex('Nordic Curl', 3, '6', 0, 90),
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
      ['Oatmeal', '80 g', 303, 10.5, 54, 5.5],
      ['Greek yogurt', '150 g', 146, 15, 6, 7],
      ['Blueberries', '50 g', 29, 0.4, 7, 0.2],
    ],
  },
  {
    category: 'snack',
    time: '10:30',
    items: [
      ['Apple', '1 medium', 95, 0.5, 25, 0.3],
      ['Almonds', '30 g', 174, 6, 6, 15],
    ],
  },
  {
    category: 'lunch',
    time: '13:00',
    items: [
      ['Grilled chicken breast', '150 g', 248, 46, 0, 5.4],
      ['Brown rice (cooked)', '150 g', 167, 3.9, 35, 1.3],
      ['Mixed salad', '1 bowl', 60, 2, 10, 1],
      ['Olive oil', '1 tbsp', 119, 0, 0, 13.5],
    ],
  },
  {
    category: 'preWorkout',
    time: '16:30',
    items: [
      ['Banana', '1 medium', 105, 1.3, 27, 0.4],
      ['Rice cakes', '2 pieces', 70, 1.4, 15, 0.5],
    ],
  },
  {
    category: 'postWorkout',
    time: '19:00',
    items: [
      ['Whey protein', '1 scoop', 120, 24, 3, 1.5],
      ['Semi-skimmed milk', '250 ml', 122, 8, 12, 4.8],
    ],
  },
  {
    category: 'dinner',
    time: '20:30',
    items: [
      ['Salmon fillet', '150 g', 312, 31, 0, 20],
      ['Sweet potato', '200 g', 172, 3.2, 40, 0.2],
      ['Steamed broccoli', '150 g', 51, 4.2, 10, 0.6],
    ],
  },
];

const STUDENTS = [
  {
    name: 'Emma Carter', email: 'emma@fitcoach.app', age: 28, height: 168, gender: 'female', goal: 'Fat loss',
    phone: '+44 7700 900111', status: 'active', joinedDaysAgo: 84, startWeight: 72.4, currentWeight: 66.8,
    program: 'fullBody', weightScale: 0.7, adherence: 0.9, today: 'none', plan: 'Fat Loss — 1,900 kcal', calories: 1900,
  },
  {
    name: 'Daniel Reed', email: 'daniel@fitcoach.app', age: 34, height: 182, gender: 'male', goal: 'Muscle gain',
    phone: '+44 7700 900222', status: 'active', joinedDaysAgo: 70, startWeight: 78.2, currentWeight: 81.9,
    program: 'upperLower', weightScale: 1.1, adherence: 0.88, today: 'full', plan: 'Lean Bulk — 3,000 kcal', calories: 3000,
  },
  {
    name: 'Sofia Martinez', email: 'sofia@fitcoach.app', age: 25, height: 163, gender: 'female', goal: 'Strength',
    phone: '+44 7700 900333', status: 'active', joinedDaysAgo: 56, startWeight: 57.5, currentWeight: 58.6,
    program: 'strength', weightScale: 0.8, adherence: 0.8, today: 'full', plan: 'Performance — 2,300 kcal', calories: 2300,
  },
  {
    name: 'James Wilson', email: 'james@fitcoach.app', age: 41, height: 178, gender: 'male', goal: 'Weight loss',
    phone: '+44 7700 900444', status: 'paused', joinedDaysAgo: 63, startWeight: 96.0, currentWeight: 91.3,
    program: 'upperLower', weightScale: 0.85, adherence: 0.45, today: 'none', plan: 'Weight Loss — 2,200 kcal', calories: 2200,
  },
  {
    name: 'Mia Chen', email: 'mia@fitcoach.app', age: 30, height: 160, gender: 'female', goal: 'Toning',
    phone: '+44 7700 900555', status: 'active', joinedDaysAgo: 42, startWeight: 61.2, currentWeight: 58.9,
    program: 'fullBody', weightScale: 0.55, adherence: 0.82, today: 'partial', plan: 'Recomposition — 1,800 kcal', calories: 1800,
  },
  {
    name: 'Liam Turner', email: 'liam@fitcoach.app', age: 22, height: 185, gender: 'male', goal: 'General fitness',
    phone: '+44 7700 900666', status: 'active', joinedDaysAgo: 2, startWeight: 80.5, currentWeight: 80.5,
    program: null, weightScale: 1, adherence: 0, today: 'none', plan: null, calories: null,
  },
];

const NOTES = {
  'Emma Carter': ['Old left knee injury (2021) — avoid deep jumping lunges.', 'Very motivated, responds well to weekly check-ins.'],
  'Daniel Reed': ['Ready to progress bench to 65 kg next block.'],
  'Sofia Martinez': ['Competing in a local powerlifting meet in March. Peak block from February.'],
  'James Wilson': ['Paused for 3 weeks due to work travel. Check in on return.', 'Lower back gets tight — extra mobility warm-up.'],
  'Mia Chen': ['Prefers morning sessions. Vegetarian alternatives requested for dinner.'],
};

const CONVERSATIONS = {
  'Emma Carter': [
    ['student', 'Hi Alex! Finished Full Body B yesterday, the RDLs felt much better.', 26],
    ['trainer', 'Great work Emma! Keep the same weight for one more week, then we bump it up.', 25],
    ['student', 'Sounds good. Should I log my measurements on Sunday or Monday?', 3],
    ['trainer', 'Sunday morning, before breakfast — same conditions every week.', 2.5],
    ['student', 'Quick question: can I swap the salmon for tuna at dinner?', 0.6, 'unread'],
  ],
  'Daniel Reed': [
    ['trainer', 'Daniel, your squat numbers are climbing nicely. How is recovery?', 30],
    ['student', 'Recovery is good, sleeping ~8h. Legs were sore after Lower A though.', 29],
    ['trainer', "That's expected with the volume. Keep protein high and stay on plan.", 28],
  ],
  'Sofia Martinez': [
    ['student', 'Can we add some accessory work for my lockout?', 50],
    ['trainer', "Yes — I'll add board presses to Push day next week.", 48],
  ],
  'James Wilson': [
    ['trainer', 'Hope the trip is going well James. Try to get some walks in!', 120],
    ['student', 'Thanks! Back next week, ready to restart.', 96],
  ],
  'Mia Chen': [
    ['student', "Morning! I started today's session but had to stop early, will finish tonight.", 1.2, 'unread'],
    ['student', 'Also, any vegetarian swap for the chicken at lunch?', 1, 'unread'],
  ],
  'Liam Turner': [['trainer', "Welcome aboard Liam! I'll have your program ready within 48 hours.", 40]],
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
    title: 'Head Coach · NSCA-CPT',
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
      text: `${spec.name} joined as a new student`,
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
        note: w === 0 ? 'Initial assessment' : '',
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

        const baseHour = 17 + Math.floor(random() * 3);
        day.exercises.slice(0, completedCount).forEach((e, i) => {
          tables.exerciseLogs.push(stamp({
            id: generateId('elg'), studentId, exerciseId: e.id, dayId: day.dayId, programId, date: dateStr,
            name: e.name, sets: e.sets, reps: e.reps, weight: e.weight, completedAt: atDate(dateStr, baseHour, i * 8),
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
              text: `${spec.name} completed “${day.name}”`,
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
        notes: 'Drink at least 2.5 L of water per day. Swap foods within the same group if needed.', isActive: true,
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
        text: `${user.name} logged new measurements (${m.weight} kg)`,
      }, m.createdAt));
    });

  Object.entries(repos.TABLES).forEach(([key]) => {
    const repoName = {
      users: 'usersRepo', students: 'studentsRepo', workoutPrograms: 'programsRepo', workoutDays: 'workoutDaysRepo',
      exercises: 'exercisesRepo', exerciseLogs: 'exerciseLogsRepo', workoutSessions: 'workoutSessionsRepo',
      nutritionPlans: 'nutritionPlansRepo', meals: 'mealsRepo', mealItems: 'mealItemsRepo', mealLogs: 'mealLogsRepo',
      measurements: 'measurementsRepo', notes: 'notesRepo', messages: 'messagesRepo', activities: 'activitiesRepo',
    }[key];
    repos[repoName].replaceAll(tables[key]);
  });

  return { seededAt: new Date().toISOString(), today: todayStr };
}
