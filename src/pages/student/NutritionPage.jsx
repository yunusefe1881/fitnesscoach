import { useState } from 'react';
import { Apple, ChevronLeft, ChevronRight, Info } from 'lucide-react';
import { useQuery } from '../../hooks/useQuery.js';
import { useCurrentStudent } from '../../hooks/useCurrentStudent.js';
import { getDailyNutrition } from '../../services/nutritionService.js';
import { Button, Card, CardBody, CardHeader, PageHeader, ProgressRing, QueryBoundary } from '../../components/ui/index.js';
import { DailyNutrition } from '../../components/features/nutrition/DailyNutrition.jsx';
import { MacroSummary } from '../../components/features/nutrition/MealCard.jsx';
import { addDays, formatDate, toISODate, todayISO } from '../../utils/date.js';

function DailyView({ studentId }) {
  const [date, setDate] = useState(todayISO());
  const query = useQuery(() => getDailyNutrition(studentId, date), [studentId, date]);
  const isToday = date === todayISO();
  return (
    <QueryBoundary query={query}>
      {(nutrition) => (
        <div className="grid grid-main-side">
          <Card>
            <CardHeader
              title={isToday ? 'Bugün' : formatDate(date, { weekday: 'long', day: 'numeric', month: 'short' })}
              subtitle="Yediğiniz her öğünü işaretleyin"
              icon={Apple}
              action={
                <div className="row" style={{ gap: 4 }}>
                  <Button variant="ghost" size="sm" iconOnly icon={ChevronLeft} onClick={() => setDate(toISODate(addDays(date, -1)))} aria-label="Önceki gün" />
                  <Button variant="ghost" size="sm" onClick={() => setDate(todayISO())} disabled={isToday}>Bugün</Button>
                  <Button variant="ghost" size="sm" iconOnly icon={ChevronRight} onClick={() => setDate(toISODate(addDays(date, 1)))} disabled={isToday} aria-label="Sonraki gün" />
                </div>
              }
            />
            <CardBody>
              <DailyNutrition nutrition={nutrition} studentId={studentId} interactive />
            </CardBody>
          </Card>
          {nutrition.plan && (
            <div className="stack" style={{ gap: 20 }}>
              <Card>
                <CardBody className="stack">
                  <div className="row" style={{ gap: 16 }}>
                    <ProgressRing value={nutrition.percent} size={88} sublabel="öğün" />
                    <div>
                      <div className="kv__label">Alınan kalori</div>
                      <div className="kv__value" style={{ fontSize: 22 }}>{Math.round(nutrition.consumed.calories)}</div>
                      <div className="text-sm subtle">/ {nutrition.plan.targetCalories || Math.round(nutrition.plan.totals.calories)} kcal</div>
                    </div>
                  </div>
                  <hr className="divider" />
                  <div className="text-xs subtle">Planın toplam değerleri</div>
                  <MacroSummary totals={nutrition.plan.totals} />
                </CardBody>
              </Card>
              {nutrition.plan.notes && (
                <Card>
                  <CardHeader title="Eğitmenin önerileri" icon={Info} />
                  <CardBody>
                    <p className="muted text-sm" style={{ whiteSpace: 'pre-wrap' }}>{nutrition.plan.notes}</p>
                  </CardBody>
                </Card>
              )}
            </div>
          )}
        </div>
      )}
    </QueryBoundary>
  );
}

export default function NutritionPage() {
  const student = useCurrentStudent();
  return (
    <>
      <PageHeader title="Beslenme" description="Eğitmeninizin size özel hazırladığı beslenme planı." />
      <QueryBoundary query={student}>{(s) => s && <DailyView studentId={s.id} />}</QueryBoundary>
    </>
  );
}
