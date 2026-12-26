import { Check } from 'lucide-react';
import { mealCategoryLabel } from '../../../constants.js';
import { formatNumber } from '../../../utils/format.js';

const fmt = (v, unit = 'g') => (v == null ? '—' : `${formatNumber(v)} ${unit}`);

export function MacroSummary({ totals, target }) {
  return (
    <div className="macro-row">
      <div className="macro">
        <span className="macro__label">Kalori</span>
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
        <span className="macro__label">Karbonhidrat</span>
        <span className="macro__value">{fmt(totals.carbs)}</span>
      </div>
      <div className="macro">
        <span className="macro__label">Yağ</span>
        <span className="macro__value">{fmt(totals.fat)}</span>
      </div>
    </div>
  );
}

export function MealCard({ meal, onToggle, collapsed = false }) {
  const Head = onToggle ? 'button' : 'div';
  const headProps = onToggle ? { type: 'button', onClick: () => onToggle(meal.id), 'aria-pressed': Boolean(meal.completed) } : {};
  return (
    <div className={`meal-card ${meal.completed ? 'done' : ''}`}>
      <Head className="meal-card__head" {...headProps}>
        {onToggle && (
          <span className={`check-btn ${meal.completed ? 'checked' : ''}`} aria-hidden>
            <Check size={18} strokeWidth={3} />
          </span>
        )}
        <span className="grow">
          <span style={{ display: 'block', fontWeight: 650 }}>{mealCategoryLabel(meal.category)}</span>
          <span className="text-sm muted">
            {meal.time && `${meal.time}, `}
            {meal.items.length} besin
          </span>
        </span>
        <span className="nums" style={{ fontWeight: 650 }}>{Math.round(meal.totals.calories)} kcal</span>
      </Head>
      {!collapsed && (
        <div className="meal-card__items">
          {meal.items.map((item) => (
            <div key={item.id} className="meal-item">
              <span>
                {item.food} <span className="muted">{item.quantity}</span>
              </span>
              <span className="subtle nums">{item.calories != null ? `${item.calories} kcal` : ''}</span>
            </div>
          ))}
          <div className="meal-item muted nums">
            <span>Protein {fmt(meal.totals.protein)}</span>
            <span>Karbonhidrat {fmt(meal.totals.carbs)}</span>
            <span>Yağ {fmt(meal.totals.fat)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
