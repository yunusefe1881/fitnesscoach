/**
 * Exercise names and categories from the MACFit exercise library
 * (https://www.macfit.com/blog/egzersiz-kutuphanesi, read on 2026-12-27).
 * Each entry is [name, slug]; the slug links to the exercise's how-to page.
 */
const SOURCE_URL = 'https://www.macfit.com/blog/egzersiz-kutuphanesi';

const LIBRARY = {
  gogus: {
    label: 'Göğüs',
    items: [
      ['Bench Press', 'flat-bench-barbell-press'],
      ['Cable Crossover', 'cable-crossover'],
      ['Chest Press Circuit Series', 'chest-press-circuit-series'],
      ['Chest Press Machine', 'chest-press-machine'],
      ['Close Grip Push Up', 'close-grip-push-up'],
      ['Decline Push Up', 'decline-push-up'],
      ['Dumbbell Fly', 'dumbbell-fly'],
      ['Dumbbell Press', 'dumbbell-press'],
      ['Dumbbell Pullover', 'dumbell-pullover'],
      ['Fitness Ball Chest Fly', 'fitness-ball-chest-fly'],
      ['Fitness Ball Dumbbell Press', 'fitness-ball-dumbbell-press'],
      ['Flat Bench Dumbbell Fly', 'flat-bench-dumbbell-fly'],
      ['Incline Bench Press', 'incline-bench-press'],
      ['Incline Dumbbell Fly', 'incline-dumbbell-fly'],
      ['Push Up', 'push-up'],
    ],
  },
  sirt: {
    label: 'Sırt',
    items: [
      ['Assisted Chin Up', 'assisted-chin-up'],
      ['Assisted Narrow Chin Up', 'assisted-narrow-chin-up'],
      ['Assisted Pull Up', 'assisted-pull-up'],
      ['Back Extension', 'back-extension'],
      ['Barbell Row', 'barbell-row'],
      ['Bent Over Reverse Fly (Dumbbell)', 'bent-over-reverse-fly-dumbbell'],
      ['Bent Over Row (LM)', 'bent-over-row-lm'],
      ['Bent Over T Row, Ext Rotation And Press', 'bent-over-t-row-ext-rotation-and-press'],
      ['Bent Over Wide Row', 'bent-over-wide-row'],
      ['Bent Over Y Raise', 'bent-over-y-raise'],
      ['Cat and Cow', 'cat-and-cow'],
      ['Chin Up', 'chin-up'],
      ['Dumbbell Row', 'dumbbell-row'],
      ['Elastic Band Reverse Fly', 'elastic-band-reverse-fly'],
      ['Hyperextension', 'hyperextension-nasil-yapilir-nereyi-calistirir'],
      ['Lat Pulldown', 'lat-pulldown'],
      ['Latissimus Foam Roll', 'latissimus-roll-fr'],
      ['Latissimus Stretch Assisted', 'latissimus-stretch-assisted'],
      ['Seated Cable Row', 'seated-cable-row'],
      ['Straight Arm Pulldown', 'straight-arm-pulldown'],
    ],
  },
  omuz: {
    label: 'Omuz',
    items: [
      ['Arnold Press', 'arnold-press'],
      ['Barbell Push Press', 'barbell-push-press'],
      ['Barbell Shoulder Press', 'barbell-shoulder-press'],
      ['Bent Over Shoulder Extension', 'bent-over-shoulder-extension'],
      ['Cable Lateral Raises', 'cable-lateral-raises'],
      ['Dumbbell Front Raise', 'dumbbell-front-raise'],
      ['Dumbbell Shoulder Press', 'dumbbell-shoulder-press'],
      ['Dumbbell Shrug', 'dumbbell-shrug'],
      ['Face Pulls', 'face-pulls'],
      ['Lateral Raise', 'lateral-raise-eb'],
      ['Military Press', 'military-press'],
      ['Overhead Press', 'overhead-press'],
      ['Shrug', 'shrug'],
      ['Upright Row', 'upright-row'],
    ],
  },
  'on-kol': {
    label: 'Ön kol',
    items: [
      ['Barbell Curl', 'biceps-curl-barbell'],
      ['Biceps Curl Circuit Series', 'biceps-curl-circuit-series-2'],
      ['Cable Biceps Curl', 'cable-biceps-curl'],
      ['Cable Rope Biceps Curl', 'cable-rope-biceps-curl'],
      ['Dumbbell Curl', 'biceps-curl-dumbbell'],
      ['Dumbbell Hammer Curl', 'biceps-curl-hammer'],
      ['Elastic Band Biceps Stretch Curl', 'elastic-band-biceps-stretch-curl'],
      ['Elastic Band Curl', 'biceps-curl-eb'],
      ['EZ Barbell Curl', 'ez-barbell-curl'],
      ['EZ Barbell Preacher Curl', 'ez-barbell-preacher-curl'],
    ],
  },
  'arka-kol': {
    label: 'Arka kol',
    items: [
      ['Assisted Triceps Dips', 'assisted-triceps-dips-2'],
      ['Bent Over Dumbbell Kick Back', 'bent-over-dumbbell-kick-back'],
      ['Skull Crusher', 'skull-crusher'],
      ['Triceps Pushdown', 'triceps-pushdown'],
    ],
  },
  'bacak-ve-kalca': {
    label: 'Bacak ve kalça',
    items: [
      ['Adduction Leg Lying', 'adduction-leg-lying'],
      ['Alternated Courtesy Lunge', 'alternated-courtesy-lunge'],
      ['Alternated Instep With Rotation', 'alternated-instep-with-rotation-2'],
      ['Alternated Jumping Lunge (LM)', 'lunge-jumps-alternated-lm'],
      ['Alternated Lunge', 'alternated-lunge'],
      ['Alternated Reverse Lunge', 'alternated-reverse-lunge'],
      ['Barbell Back Squat', 'barbell-back-squat'],
      ['Barbell Deadlift', 'barbell-deadlift'],
      ['Barbell Front Squat', 'barbell-front-squat'],
      ['Bulgarian Split Squat', 'bulgarian-split-squat'],
      ['Dumbbell Deadlift', 'dumbbell-deadlift'],
      ['Dumbbell Lunge', 'lunge-front-dumbbell'],
      ['Dumbbell Sumo Squat', 'dumbbell-sumo-squat'],
      ['Fitness Ball Hip Thrust', 'fitness-ball-hip-thrust'],
      ['Fitness Ball Wall Squat', 'fitness-ball-wall-squat'],
      ['Foam Roller Calf Roll', 'foam-roller-calf-roll'],
      ['Foam Roller Glute Roll', 'foam-roller-glute-roll'],
      ['Foam Roller Quadriceps Roll', 'foam-roller-quadriceps-roll'],
      ['Glute Bridge', 'glute-bridge'],
      ['Goblet Squat', 'goblet-squat'],
      ['Hack Squat', 'hack-squat'],
      ['Hip Thrust', 'hip-thrust'],
      ['Leg Curl', 'leg-curl'],
      ['Leg Extension', 'leg-extension'],
      ['Leg Press', 'leg-press'],
      ['Lunge', 'lunge'],
      ['Romanian Deadlift', 'romanian-deadlift'],
      ['Standing Calf Raise', 'standing-calf-raise'],
      ['Sumo Deadlift', 'sumo-deadlift'],
    ],
  },
  karin: {
    label: 'Karın',
    items: [
      ['Ab Crunch Circuit Series', 'ab-crunch-circuit-series-2'],
      ['Bosu Crunch', 'bosu-crunch'],
      ['Bosu Crunch One Leg Up', 'bosu-crunch-one-leg-up'],
      ['Cable Crunch', 'cable-crunch'],
      ['Crunch', 'crunch'],
      ['Dead Bug', 'dead-bug'],
      ['Decline Crunch', 'decline-crunch'],
      ['Decline Leg Raises', 'decline-leg-raises'],
      ['Double Crunch', 'double-crunch'],
      ['Fitness Ball Crunch', 'fitness-ball-crunch'],
      ['Fitness Ball Reverse Crunch', 'fitness-ball-reverse-crunch'],
      ['Floor Leg Raises', 'floor-leg-raises'],
      ['Floor Plank', 'floor-plank'],
      ['Flutter Kicks', 'flutter-kicks'],
      ['Half Wipers', 'half-wipers'],
      ['Leg Raise', 'leg-raise-reverse-crunch'],
      ['Legs Up Crunch', 'legs-up-crunch'],
      ['Russian Twist', 'russian-twist'],
    ],
  },
  kardiyo: {
    label: 'Kardiyo',
    items: [
      ['Alternating Wave', 'alternating-wave'],
      ['Alternating Wave Lunge Jump', 'alternating-wave-lunge-jump'],
      ['AMT Climbing', 'amt-climbing'],
      ['AMT Long Strides', 'amt-long-strides'],
      ['AMT Short Strides', 'amt-short-strides'],
      ['Assault Bike', 'assault-bike'],
      ['Cross Trainer', 'cross-trainer'],
      ['Rope Lateral Shuffle with Alternating Wave', 'lateral-shuffle-with-alternating-wave'],
      ['Stationary Bike', 'dikey-bisiklet'],
    ],
  },
  'tum-vucut': {
    label: 'Tüm vücut',
    items: [
      ['Back Lunge and Rear Delt Fly (Cable)', 'back-lunge-and-rear-delt-fly-cable'],
      ['Back Lunge and Rear Delt Fly (Elastic Band)', 'back-lunge-and-rear-delt-fly-eb'],
      ['Burpees', 'burpees'],
    ],
  },
  esneklik_mobilite: {
    label: 'Esneklik ve mobilite',
    items: [
      ['Adductor Roll (Foam Roller)', 'adductor-roll-fr'],
      ['Alternated Instep With Rotation', 'alternated-instep-with-rotation'],
      ['Arm Swing Front-Back Standing', 'arm-swing-front-back-standing'],
    ],
  },
};

export const EXERCISE_CATEGORIES = Object.entries(LIBRARY).map(([value, { label, items }]) => ({ value, label, count: items.length }));

export const EXERCISE_LIBRARY = Object.entries(LIBRARY).flatMap(([category, { label, items }]) =>
  items.map(([name, slug]) => ({ name, category, categoryLabel: label, url: `${SOURCE_URL}/${category}/${slug}` })),
);

const HOW_TO = new Map(EXERCISE_LIBRARY.map((e) => [e.name.toLowerCase(), e.url]));

/** MACFit how-to page for an exercise, if its name is in the library. */
export function howToUrl(name = '') {
  return HOW_TO.get(name.trim().toLowerCase());
}
