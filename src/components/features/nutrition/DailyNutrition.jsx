import { useRef } from 'react';
import { Apple } from 'lucide-react';
import { useToast } from '../../../context/ToastContext.jsx';
import { toggleMeal } from '../../../services/nutritionService.js';
import { EmptyState, ProgressBar } from '../../ui/index.js';
import { MacroSummary, MealCard } from './MealCard.jsx';

/** Daily meal checklist. Interactive for students, read-only otherwise. */
export function DailyNutrition({ nutrition, studentId, interactive = false, compact = false }) {
  const toast = useToast();
  const saving = useRef(false);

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
    if (saving.current) return;
    saving.current = true;
    try {
      const done = await toggleMeal(studentId, mealId, nutrition.date);
      if (done && nutrition.completedCount + 1 === nutrition.total) toast.success('Günün tüm öğünleri tamamlandı — tebrikler!');
    } catch (err) {
      toast.error(err);
    } finally {
      saving.current = false;
    }
  };

  const { plan } = nutrition;
  return (
    <div className="stack">
      <div className="stack-sm">
        <div className="row-between">
          <span style={{ fontWeight: 650 }}>
            {nutrition.completedCount}/{nutrition.total} öğün
          </span>
          <span className="text-sm muted nums">
            {Math.round(nutrition.consumed.calories)}
            {plan.targetCalories ? ` / ${plan.targetCalories}` : ''} kcal
          </span>
        </div>
        <ProgressBar value={nutrition.percent} tone="orange" label="Tamamlanan öğünler" />
      </div>
      {!compact && (
        <div className="stack-sm">
          <span className="text-sm muted">Şu ana kadar yenen</span>
          <MacroSummary totals={nutrition.consumed} />
        </div>
      )}
      <div className="stack-sm">
        {plan.meals.map((meal) => (
          <MealCard
            key={meal.id}
            meal={meal}
            collapsed={compact}
            onToggle={interactive ? handleToggle : undefined}
          />
        ))}
      </div>
    </div>
  );
}
