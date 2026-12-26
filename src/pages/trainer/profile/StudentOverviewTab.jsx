import { CalendarRange, Dumbbell, Apple, Scale } from 'lucide-react';
import { useQuery } from '../../../hooks/useQuery.js';
import { getActiveProgram, getWeekOverview, getWorkoutForDate } from '../../../services/workoutService.js';
import { getDailyNutrition } from '../../../services/nutritionService.js';
import { getMeasurementSummary } from '../../../services/measurementService.js';
import { MEASUREMENT_FIELDS } from '../../../constants.js';
import { Button, Card, CardBody, CardHeader, Delta, ProgressRing, QueryBoundary } from '../../../components/ui/index.js';
import { WeekStrip } from '../../../components/features/workouts/WeekStrip.jsx';
import { WorkoutDay } from '../../../components/features/workouts/WorkoutDay.jsx';
import { DailyNutrition } from '../../../components/features/nutrition/DailyNutrition.jsx';
import { formatDate, todayISO } from '../../../utils/date.js';
import { formatNumber } from '../../../utils/format.js';

async function load(studentId) {
  const program = await getActiveProgram(studentId);
  const [week, today, nutrition, summary] = await Promise.all([
    getWeekOverview(studentId, todayISO(), program),
    getWorkoutForDate(studentId, todayISO(), program),
    getDailyNutrition(studentId),
    getMeasurementSummary(studentId),
  ]);
  return { program, week, today, nutrition, summary };
}

export function StudentOverviewTab({ student, onNavigate }) {
  const query = useQuery(() => load(student.id), [student.id]);
  return (
    <QueryBoundary query={query}>
      {({ program, week, today, nutrition, summary }) => (
        <div className="stack" style={{ gap: 20 }}>
          <Card>
            <CardHeader
              title="Bu hafta"
              subtitle={program ? `${program.name} · ${week.completed}/${week.scheduled} antrenman tamamlandı` : 'Aktif program yok'}
              icon={CalendarRange}
              action={program && <ProgressRing value={week.percent} size={56} stroke={6} />}
            />
            <CardBody>
              {program ? (
                <WeekStrip days={week.days} />
              ) : (
                <Button size="sm" onClick={() => onNavigate('workouts')}>Program oluştur</Button>
              )}
            </CardBody>
          </Card>

          <div className="grid grid-2">
            <Card>
              <CardHeader title="Bugünkü antrenman" icon={Dumbbell} action={<Button size="sm" variant="ghost" onClick={() => onNavigate('workouts')}>Yönet</Button>} />
              <CardBody>
                <WorkoutDay workout={today} compact />
              </CardBody>
            </Card>
            <Card>
              <CardHeader title="Bugünkü beslenme" icon={Apple} action={<Button size="sm" variant="ghost" onClick={() => onNavigate('nutrition')}>Yönet</Button>} />
              <CardBody>
                <DailyNutrition nutrition={nutrition} compact />
              </CardBody>
            </Card>
          </div>

          <Card>
            <CardHeader
              title="Son ölçümler"
              subtitle={summary.latest ? `Kayıt: ${formatDate(summary.latest.date)} · ilk ölçümden bu yana değişim` : 'Henüz ölçüm yok'}
              icon={Scale}
              action={<Button size="sm" variant="ghost" onClick={() => onNavigate('progress')}>Gelişimi gör</Button>}
            />
            <CardBody>
              <div className="grid grid-3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))' }}>
                {MEASUREMENT_FIELDS.map(({ key, label, unit }) => {
                  const c = summary.changes[key];
                  return (
                    <div key={key} className="note">
                      <div className="kv__label">{label}</div>
                      <div className="kv__value">{c ? `${formatNumber(c.last)} ${unit}` : '—'}</div>
                      {c && <Delta value={c.total} unit={unit} />}
                    </div>
                  );
                })}
              </div>
            </CardBody>
          </Card>
        </div>
      )}
    </QueryBoundary>
  );
}
