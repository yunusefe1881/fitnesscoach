import { Check, Clock } from 'lucide-react';
import { mealCategoryLabel } from '../../../constants.js';

const fmt = (v, unit = 'g') => (v == null ? '—' : `${Math.round(v * 10) / 10}${unit}`);

export function MacroSummary({ totals, target }) {
  return (
    <div className="macro-row">
      <div className="macro">
        <span className="macro__label">Calories</span>
        <span className="macro__value">
          {Math.round(totals.calories)}
          {target ? <span className="subtle" style={{ fontWeight: 500 }}> / {target}</span> : null} kcal
        </span>
      </div>
      <div className="macro">
        <span className="macro__label">Protein</span>
        <span className="macro__value">{fmt(totals.protein)}</span>
      </div>
      <div className="macro">
        <span className="macro__label">Carbs</span>
        <span className="macro__value">{fmt(totals.carbs)}</span>
      </div>
      <div className="macro">
        <span className="macro__label">Fat</span>
        <span className="macro__value">{fmt(totals.fat)}</span>
      </div>
    </div>
  );
}

export function MealCard({ meal, onToggle, disabled, collapsed = false }) {
  return (
    <div className={`meal-card ${meal.completed ? 'done' : ''}`}>
      <div className="meal-card__head">
        {onToggle && (
          <button
            type="button"
            className={`check-btn ${meal.completed ? 'checked' : ''}`}
            onClick={() => onToggle(meal.id)}
            disabled={disabled}
            aria-pressed={Boolean(meal.completed)}
            aria-label={`Mark ${mealCategoryLabel(meal.category)} as ${meal.completed ? 'not eaten' : 'eaten'}`}
          >
            <Check size={16} strokeWidth={3} />
          </button>
        )}
        <div className="grow">
          <div style={{ fontWeight: 600 }}>{mealCategoryLabel(meal.category)}</div>
          <div className="text-xs subtle row" style={{ gap: 4 }}>
            {meal.time && (
              <>
                <Clock size={12} /> {meal.time} ·
              </>
            )}
            {meal.items.length} items
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="nums" style={{ fontWeight: 650 }}>{Math.round(meal.totals.calories)} kcal</div>
          <div className="text-xs subtle nums">
            P {fmt(meal.totals.protein)} · C {fmt(meal.totals.carbs)} · F {fmt(meal.totals.fat)}
          </div>
        </div>
      </div>
      {!collapsed && (
        <div className="meal-card__items">
          {meal.items.map((item) => (
            <div key={item.id} className="meal-item">
              <span>
                {item.food} <span className="subtle">· {item.quantity}</span>
              </span>
              <span className="subtle nums">{item.calories != null ? `${item.calories} kcal` : ''}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
