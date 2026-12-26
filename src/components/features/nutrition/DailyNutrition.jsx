import { useState } from 'react';
import { Apple } from 'lucide-react';
import { useToast } from '../../../context/ToastContext.jsx';
import { toggleMeal } from '../../../services/nutritionService.js';
import { EmptyState, ProgressBar } from '../../ui/index.js';
import { MacroSummary, MealCard } from './MealCard.jsx';

/** Daily meal checklist. Interactive for students, read-only otherwise. */
export function DailyNutrition({ nutrition, studentId, interactive = false, compact = false }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  if (!nutrition?.plan) {
    return (
      <EmptyState
        icon={Apple}
        compact
        title="Henüz beslenme planı yok"
        description={interactive ? 'Eğitmeniniz henüz bir beslenme planı atamadı.' : 'Bu öğrenci için bir beslenme planı oluşturun.'}
      />
    );
  }

  const handleToggle = async (mealId) => {
    setBusy(true);
    try {
      const done = await toggleMeal(studentId, mealId, nutrition.date);
      if (done && nutrition.completedCount + 1 === nutrition.total) toast.success('Günün tüm öğünleri tamamlandı — tebrikler!');
    } catch (err) {
      toast.error(err);
    } finally {
      setBusy(false);
    }
  };

  const { plan } = nutrition;
  return (
    <div className="stack">
      <div className="stack-sm">
        <div className="row-between">
          <span className="text-sm muted">
            {nutrition.completedCount}/{nutrition.total} öğün · {plan.name}
          </span>
          <span className="text-sm nums" style={{ fontWeight: 600 }}>%{nutrition.percent}</span>
        </div>
        <ProgressBar value={nutrition.percent} size="sm" tone="orange" label="Tamamlanan öğünler" />
      </div>
      {!compact && (
        <div className="note">
          <div className="text-xs subtle" style={{ marginBottom: 6 }}>Gün içinde tüketilen</div>
          <MacroSummary totals={nutrition.consumed} target={plan.targetCalories} />
        </div>
      )}
      <div className="stack-sm">
        {plan.meals.map((meal) => (
          <MealCard
            key={meal.id}
            meal={meal}
            collapsed={compact}
            onToggle={interactive ? handleToggle : undefined}
            disabled={busy}
          />
        ))}
      </div>
    </div>
  );
}
