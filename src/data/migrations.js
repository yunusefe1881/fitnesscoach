/**
 * Data migrations for browsers that already hold records from an older version.
 *
 * Schema v1 -> v2: the app moved from English to Turkish.
 * Schema v2 -> v3: exercise names are English again, spelled as in exerciseLibrary.js.
 *
 * Browsers that already hold v1 data contain English demo content. It is
 * translated in place (exact matches only), so records the user created or
 * edited are kept instead of being wiped by a re-seed.
 */
import { localStorageDriver } from './storage/localStorageDriver.js';
import { formatWeight } from '../utils/format.js';

export const EN_TO_TR = {
  // Goals
  'Fat loss': 'Yağ yakma',
  'Weight loss': 'Kilo verme',
  'Muscle gain': 'Kas kazanma',
  Strength: 'Güç',
  Toning: 'Sıkılaşma',
  Endurance: 'Dayanıklılık',
  'General fitness': 'Genel fitness',

  // Trainer titles
  'Head Coach · NSCA-CPT': 'Baş Antrenör · NSCA-CPT',
  'Personal Trainer': 'Kişisel Antrenör',

  // Programs and days
  'Full Body Fat Loss': 'Tüm Vücut Yağ Yakımı',
  'Three full-body sessions per week focused on compound lifts and conditioning.':
    'Bileşik hareketlere ve kondisyona odaklanan, haftada üç tüm vücut antrenmanı.',
  'Upper / Lower Hypertrophy': 'Üst / Alt Vücut Hipertrofi',
  'Four-day split with progressive overload. Add 2.5 kg when all sets hit the top of the rep range.':
    'Kademeli yük artışlı dört günlük program. Tüm setlerde tekrar aralığının üst sınırına ulaşınca 2,5 kg ekle.',
  'Push / Pull / Legs Strength': 'İtiş / Çekiş / Bacak Güç',
  'Strength-focused PPL with low reps on main lifts.': 'Ana hareketlerde düşük tekrarlı, güç odaklı itiş / çekiş / bacak programı.',
  'Full Body A': 'Tüm Vücut A',
  'Full Body B': 'Tüm Vücut B',
  Conditioning: 'Kondisyon',
  'Upper Body A': 'Üst Vücut A',
  'Upper Body B': 'Üst Vücut B',
  'Lower Body A': 'Alt Vücut A',
  'Lower Body B': 'Alt Vücut B',
  Push: 'İtiş',
  Pull: 'Çekiş',
  Legs: 'Bacak',

  // Repetitions
  '45 sec': '45 sn',
  '30 sec': '30 sn',
  '20 min': '20 dk',
  '10 / leg': '10 / bacak',
  '12 / leg': '12 / bacak',

  // Coaching cues
  'Keep chest up, sit between the hips.': 'Göğsünü dik tut, kalçalarının arasına otur.',
  'Control the eccentric, 2 seconds down.': 'İnişi kontrol et, 2 saniyede indir.',
  'Squeeze shoulder blades at the end of each rep.': 'Her tekrarın sonunda kürek kemiklerini sık.',
  'Pause 1 second at the top.': 'En üst noktada 1 saniye bekle.',
  'Brace the core, neutral spine.': 'Karın bölgeni sık, omurganı nötr tut.',
  'Hinge at the hips, soft knees.': 'Kalçadan katlan, dizlerin hafif bükülü olsun.',
  'Elevate hands if needed to keep full range.': 'Tam hareket açıklığı için gerekirse ellerini yükselt.',
  'Pull elbows down towards the ribs.': 'Dirseklerini kaburgalarına doğru çek.',
  'Dumbbell in each hand.': 'Her iki elde birer dambıl.',
  'Lower back stays glued to the floor.': 'Belin yere yapışık kalsın.',
  'Steady pace, ~24 strokes/min.': 'Sabit tempo, dakikada ~24 çekiş.',
  'Explosive hip drive.': 'Kalçadan patlayıcı itiş.',
  'Alternating waves.': 'Dönüşümlü dalgalar.',
  'Retract scapula, feet planted.': 'Kürek kemiklerini geri çek, ayakların yere sağlam bassın.',
  'Depth to parallel or below.': 'Paralele veya daha aşağıya in.',
  'Use band assistance if needed.': 'Gerekirse direnç bandı desteği kullan.',
  'Reset each rep, neutral spine.': 'Her tekrarda yeniden pozisyon al, omurganı nötr tut.',

  // Nutrition plans
  'Fat Loss — 1,900 kcal': 'Yağ Yakımı — 1.900 kcal',
  'Lean Bulk — 3,000 kcal': 'Temiz Hacim — 3.000 kcal',
  'Performance — 2,300 kcal': 'Performans — 2.300 kcal',
  'Weight Loss — 2,200 kcal': 'Kilo Verme — 2.200 kcal',
  'Recomposition — 1,800 kcal': 'Vücut Kompozisyonu — 1.800 kcal',
  'Drink at least 2.5 L of water per day. Swap foods within the same group if needed.':
    'Günde en az 2,5 L su iç. Gerekirse aynı gruptaki besinleri birbiriyle değiştir.',

  // Foods
  Oatmeal: 'Yulaf ezmesi',
  'Greek yogurt': 'Süzme yoğurt',
  'Whole eggs': 'Tam yumurta',
  'Egg whites': 'Yumurta beyazı',
  Banana: 'Muz',
  Apple: 'Elma',
  Almonds: 'Badem',
  'Grilled chicken breast': 'Izgara tavuk göğsü',
  'Lean beef': 'Yağsız dana eti',
  'Salmon fillet': 'Somon fileto',
  Tuna: 'Ton balığı',
  'Brown rice (cooked)': 'Esmer pirinç (pişmiş)',
  'White rice (cooked)': 'Beyaz pirinç (pişmiş)',
  'Sweet potato': 'Tatlı patates',
  'Whole-wheat pasta (cooked)': 'Tam buğday makarna (pişmiş)',
  'Whole-grain bread': 'Tam tahıllı ekmek',
  'Mixed salad': 'Karışık salata',
  'Steamed broccoli': 'Buharda brokoli',
  Avocado: 'Avokado',
  'Olive oil': 'Zeytinyağı',
  'Whey protein': 'Whey protein',
  'Semi-skimmed milk': 'Yarım yağlı süt',
  'Cottage cheese': 'Lor peyniri',
  'Rice cakes': 'Pirinç patlağı',
  'Peanut butter': 'Fıstık ezmesi',
  Blueberries: 'Yaban mersini',

  // Quantities
  '2 large': '2 büyük boy',
  '1 medium': '1 orta boy',
  '2 slices': '2 dilim',
  '1 bowl': '1 kase',
  '1/2 fruit': '1/2 adet',
  '1 tbsp': '1 yemek kaşığı',
  '1 scoop': '1 ölçek',
  '2 pieces': '2 adet',

  // Measurement notes
  'Initial assessment': 'İlk değerlendirme',
  'Initial weight': 'Başlangıç kilosu',

  // Trainer notes
  'Old left knee injury (2021) — avoid deep jumping lunges.': 'Eski sol diz sakatlığı (2021) — derin sıçramalı lunge yaptırma.',
  'Very motivated, responds well to weekly check-ins.': 'Çok motive, haftalık görüşmeler iyi sonuç veriyor.',
  'Ready to progress bench to 65 kg next block.': 'Sonraki blokta bench press 65 kg’a çıkarılabilir.',
  'Competing in a local powerlifting meet in March. Peak block from February.':
    'Mart ayında yerel bir powerlifting yarışmasına katılıyor. Zirve bloğu şubatta başlayacak.',
  'Paused for 3 weeks due to work travel. Check in on return.': 'İş seyahati nedeniyle 3 hafta ara verdi. Dönüşünde görüş.',
  'Lower back gets tight — extra mobility warm-up.': 'Bel bölgesi sertleşiyor — ısınmada ek mobilite çalışması.',
  'Prefers morning sessions. Vegetarian alternatives requested for dinner.':
    'Sabah antrenmanlarını tercih ediyor. Akşam yemeği için vejetaryen alternatif istedi.',

  // Messages
  'Hi Alex! Finished Full Body B yesterday, the RDLs felt much better.':
    'Merhaba Alex! Dün Tüm Vücut B’yi bitirdim, Romanian Deadlift çok daha iyi hissettirdi.',
  'Great work Emma! Keep the same weight for one more week, then we bump it up.':
    'Harika iş Emma! Bir hafta daha aynı ağırlıkla devam et, sonra artırırız.',
  'Sounds good. Should I log my measurements on Sunday or Monday?': 'Tamamdır. Ölçümlerimi pazar mı pazartesi mi gireyim?',
  'Sunday morning, before breakfast — same conditions every week.': 'Pazar sabahı, kahvaltıdan önce — her hafta aynı koşullarda.',
  'Quick question: can I swap the salmon for tuna at dinner?': 'Kısa bir soru: akşam yemeğinde somon yerine ton balığı yiyebilir miyim?',
  'Daniel, your squat numbers are climbing nicely. How is recovery?': 'Daniel, squat ağırlıkların güzel artıyor. Toparlanman nasıl?',
  'Recovery is good, sleeping ~8h. Legs were sore after Lower A though.':
    'Toparlanmam iyi, ~8 saat uyuyorum. Yine de Alt Vücut A’dan sonra bacaklarım ağrıdı.',
  "That's expected with the volume. Keep protein high and stay on plan.":
    'Bu hacimde beklenen bir şey. Proteini yüksek tut ve plana sadık kal.',
  'Can we add some accessory work for my lockout?': 'Kilitleme aşamam için yardımcı hareketler ekleyebilir miyiz?',
  "Yes — I'll add board presses to Push day next week.": 'Evet — haftaya İtiş gününe board press ekleyeceğim.',
  'Hope the trip is going well James. Try to get some walks in!': 'Umarım seyahatin iyi geçiyordur James. Fırsat buldukça yürüyüş yap!',
  'Thanks! Back next week, ready to restart.': 'Teşekkürler! Haftaya dönüyorum, yeniden başlamaya hazırım.',
  "Morning! I started today's session but had to stop early, will finish tonight.":
    'Günaydın! Bugünkü antrenmana başladım ama erken bırakmam gerekti, akşam tamamlayacağım.',
  'Also, any vegetarian swap for the chicken at lunch?': 'Bir de öğle yemeğindeki tavuk yerine vejetaryen bir seçenek var mı?',
  "Welcome aboard Liam! I'll have your program ready within 48 hours.": 'Aramıza hoş geldin Liam! Programın 48 saat içinde hazır olacak.',
};

/** Columns that may hold English demo text. Names, emails and passwords are never touched. */
const TEXT_COLUMNS = {
  users: ['title'],
  students: ['goal'],
  workout_programs: ['name', 'description'],
  workout_days: ['name'],
  exercises: ['name', 'reps', 'description'],
  exercise_logs: ['name', 'reps'],
  workout_sessions: ['dayName'],
  nutrition_plans: ['name', 'notes'],
  meal_items: ['food', 'quantity'],
  measurements: ['note'],
  trainer_notes: ['content'],
  messages: ['content'],
};

const translate = (text) => (Object.hasOwn(EN_TO_TR, text) ? EN_TO_TR[text] : text);

/** Activity texts were generated from templates, so they need patterns. */
export function translateActivity(text) {
  return text
    .replace(/^(.+) joined as a new student$/, '$1 yeni öğrenci olarak katıldı')
    .replace(/^(.+) completed “(.+)”$/, (_, who, day) => `${who}, “${translate(day)}” antrenmanını tamamladı`)
    .replace(/^A student logged new measurements/, 'Bir öğrenci logged new measurements')
    .replace(/^(.+) logged new measurements \((.+) kg\)$/, (_, who, kg) => `${who} yeni ölçüm kaydetti (${formatWeight(kg)})`)
    .replace(/^New workout program “(.+)” assigned to (.+)$/, (_, name, who) => `${who} için yeni antrenman programı atandı: “${translate(name)}”`)
    .replace(/^Nutrition plan “(.+)” assigned to (.+)$/, (_, name, who) => `${who} için beslenme planı atandı: “${translate(name)}”`);
}

export function migrateToTurkish() {
  Object.entries(TEXT_COLUMNS).forEach(([table, columns]) => {
    const rows = localStorageDriver.readTable(table).map((row) => {
      const next = { ...row };
      columns.forEach((column) => {
        if (typeof next[column] === 'string') next[column] = translate(next[column]);
      });
      return next;
    });
    localStorageDriver.writeTable(table, rows);
  });
  localStorageDriver.writeTable(
    'activities',
    localStorageDriver.readTable('activities').map((row) => ({ ...row, text: translateActivity(row.text || '') })),
  );
}

/**
 * Old demo exercise names -> library spelling. Only the same movement is
 * renamed; old demo exercises that are not in the library keep their English name.
 */
const EXERCISE_RENAMES = {
  // Turkish names written by schema v2
  'Halterle Squat': 'Barbell Back Squat',
  'Önden Squat': 'Barbell Front Squat',
  'Bacak Presi': 'Leg Press',
  'Romen Deadlift': 'Romanian Deadlift',
  'Kalça İtişi': 'Hip Thrust',
  'Yürüyen Lunge': 'Walking Lunges',
  'Geriye Lunge': 'Alternated Reverse Lunge',
  'Bulgar Split Squat': 'Bulgarian Split Squat',
  'Bacak Açma': 'Leg Extension',
  'Yatarak Bacak Bükme': 'Leg Curl',
  'Ayakta Baldır Kaldırma': 'Standing Calf Raise',
  'Kalça Köprüsü': 'Glute Bridge',
  'Halterle Bench Press': 'Bench Press',
  'Eğimli Dambıl Presi': 'Incline Dumbbell Press',
  'Dambıl Bench Press': 'Dumbbell Press',
  Şınav: 'Push Up',
  'Omuz Presi': 'Overhead Press',
  'Yana Açış': 'Lateral Raise',
  'Yüze Çekiş': 'Face Pulls',
  Barfiks: 'Pull Up',
  'Lat Çekişi': 'Lat Pulldown',
  'Halterle Row': 'Barbell Row',
  'Oturarak Kablo Row': 'Seated Cable Row',
  'Çekiç Curl': 'Dumbbell Hammer Curl',
  'Triceps İtişi': 'Triceps Pushdown',
  'Asılı Bacak Kaldırma': 'Hanging Leg Raise',
  'Kürek Makinesi': 'Rowing Machine',
  'Koşu Bandı İnterval': 'Treadmill Intervals',
  'Halat Dalgası': 'Alternating Wave',
  'Kutuya Çıkış': 'Box Step-up',

  // English names from schema v1 that the library spells differently
  'Back Squat': 'Barbell Back Squat',
  'Front Squat': 'Barbell Front Squat',
  Deadlift: 'Barbell Deadlift',
  'Reverse Lunge': 'Alternated Reverse Lunge',
  'Lying Leg Curl': 'Leg Curl',
  'Barbell Bench Press': 'Bench Press',
  'Dumbbell Bench Press': 'Dumbbell Press',
  'Push-ups': 'Push Up',
  'Pull-ups': 'Pull Up',
  'Face Pull': 'Face Pulls',
  'Biceps Curl': 'Dumbbell Curl',
  'Hammer Curl': 'Dumbbell Hammer Curl',
  'Battle Ropes': 'Alternating Wave',
  Plank: 'Floor Plank',
};

export function migrateExerciseNames() {
  ['exercises', 'exercise_logs'].forEach((table) => {
    localStorageDriver.writeTable(
      table,
      localStorageDriver.readTable(table).map((row) => (Object.hasOwn(EXERCISE_RENAMES, row.name) ? { ...row, name: EXERCISE_RENAMES[row.name] } : row)),
    );
  });
}
