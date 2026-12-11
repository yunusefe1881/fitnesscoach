import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2, Save, Apple, UtensilsCrossed } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getPlan, savePlan, sumMacros, validatePlan } from '../../services/nutritionService.js';
import { getStudent } from '../../services/studentService.js';
import { MEAL_CATEGORIES } from '../../constants.js';
import { Button, Card, EmptyState, Field, Loader, PageHeader, SelectInput, TextArea, TextInput } from '../../components/ui/index.js';
import { MacroSummary } from '../../components/features/nutrition/MealCard.jsx';
import { generateId } from '../../utils/id.js';

/** Common foods: picking one from the suggestions pre-fills its macros. */
const FOOD_LIBRARY = {
  Oatmeal: ['80 g', 303, 10.5, 54, 5.5],
  'Greek yogurt': ['150 g', 146, 15, 6, 7],
  'Whole eggs': ['2 large', 143, 12.6, 0.7, 9.5],
  'Egg whites': ['150 g', 78, 16, 1, 0.3],
  Banana: ['1 medium', 105, 1.3, 27, 0.4],
  Apple: ['1 medium', 95, 0.5, 25, 0.3],
  Almonds: ['30 g', 174, 6, 6, 15],
  'Grilled chicken breast': ['150 g', 248, 46, 0, 5.4],
  'Lean beef': ['150 g', 280, 39, 0, 13],
  'Salmon fillet': ['150 g', 312, 31, 0, 20],
  Tuna: ['120 g', 139, 30, 0, 1.2],
  Tofu: ['150 g', 216, 23, 5, 13],
  'Brown rice (cooked)': ['150 g', 167, 3.9, 35, 1.3],
  'White rice (cooked)': ['150 g', 195, 4, 43, 0.4],
  'Sweet potato': ['200 g', 172, 3.2, 40, 0.2],
  'Whole-wheat pasta (cooked)': ['150 g', 222, 9, 45, 1.6],
  'Whole-grain bread': ['2 slices', 160, 8, 28, 2],
  'Mixed salad': ['1 bowl', 60, 2, 10, 1],
  'Steamed broccoli': ['150 g', 51, 4.2, 10, 0.6],
  Avocado: ['1/2 fruit', 120, 1.5, 6, 11],
  'Olive oil': ['1 tbsp', 119, 0, 0, 13.5],
  'Whey protein': ['1 scoop', 120, 24, 3, 1.5],
  'Semi-skimmed milk': ['250 ml', 122, 8, 12, 4.8],
  'Cottage cheese': ['150 g', 147, 17, 5, 6.5],
  'Rice cakes': ['2 pieces', 70, 1.4, 15, 0.5],
  'Peanut butter': ['1 tbsp', 94, 4, 3, 8],
  Blueberries: ['50 g', 29, 0.4, 7, 0.2],
};

const newItem = () => ({ key: generateId('tmp'), food: '', quantity: '', calories: '', protein: '', carbs: '', fat: '' });

function newMeal(used) {
  const category = MEAL_CATEGORIES.find((c) => !used.includes(c.key)) || MEAL_CATEGORIES[0];
  return { key: generateId('tmp'), category: category.key, time: category.defaultTime, items: [newItem()] };
}

function toFormState(plan) {
  return {
    id: plan.id,
    name: plan.name,
    targetCalories: plan.targetCalories ?? '',
    notes: plan.notes || '',
    isActive: plan.isActive,
    meals: plan.meals.map((m) => ({
      ...m,
      key: m.id,
      items: m.items.map((i) => ({ ...i, key: i.id, calories: i.calories ?? '', protein: i.protein ?? '', carbs: i.carbs ?? '', fat: i.fat ?? '' })),
    })),
  };
}

function FoodRow({ item, onChange, onRemove, canRemove }) {
  const set = (field) => (e) => {
    const value = e.target.value;
    const next = { ...item, [field]: value };
    const preset = field === 'food' && FOOD_LIBRARY[value];
    if (preset && !item.calories && !item.quantity) {
      [next.quantity, next.calories, next.protein, next.carbs, next.fat] = preset;
    }
    onChange(next);
  };
  return (
    <div className="food-row">
      <TextInput label="Food" inputClassName="input-sm" list="food-library" value={item.food} onChange={set('food')} placeholder="e.g. Chicken breast" />
      <TextInput label="Quantity" inputClassName="input-sm" value={item.quantity} onChange={set('quantity')} placeholder="150 g" />
      <TextInput label="kcal" inputClassName="input-sm" type="number" min="0" value={item.calories} onChange={set('calories')} />
      <TextInput label="Protein g" inputClassName="input-sm" type="number" min="0" step="0.1" value={item.protein} onChange={set('protein')} />
      <TextInput label="Carbs g" inputClassName="input-sm" type="number" min="0" step="0.1" value={item.carbs} onChange={set('carbs')} />
      <TextInput label="Fat g" inputClassName="input-sm" type="number" min="0" step="0.1" value={item.fat} onChange={set('fat')} />
      <div className="food-row__remove">
        <Button variant="ghost" size="sm" iconOnly icon={Trash2} onClick={onRemove} disabled={!canRemove} aria-label="Remove food" />
      </div>
    </div>
  );
}

export default function NutritionBuilderPage() {
  const { studentId, planId } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [form, setForm] = useState(null);
  const [nameError, setNameError] = useState('');
  const [saving, setSaving] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    (async () => {
      const s = await getStudent(studentId);
      if (!s || s.trainerId !== user.id) return setNotFound(true);
      setStudent(s);
      if (planId) {
        const p = await getPlan(planId);
        if (!p || p.studentId !== studentId) return setNotFound(true);
        setForm(toFormState(p));
      } else {
        setForm({
          name: '',
          targetCalories: '',
          notes: '',
          isActive: true,
          meals: ['breakfast', 'lunch', 'dinner'].map((key) => {
            const c = MEAL_CATEGORIES.find((x) => x.key === key);
            return { key: generateId('tmp'), category: key, time: c.defaultTime, items: [newItem()] };
          }),
        });
      }
    })();
  }, [studentId, planId, user.id]);

  if (notFound) return <EmptyState icon={Apple} title="Nutrition plan not found" description="It may have been deleted." />;
  if (!form || !student) return <Loader />;

  const backTo = `/trainer/students/${studentId}?tab=nutrition`;
  const updateMeal = (key, fn) => setForm((f) => ({ ...f, meals: f.meals.map((m) => (m.key === key ? fn(m) : m)) }));
  const planTotals = sumMacros(form.meals.flatMap((m) => m.items));

  const handleSave = async (e) => {
    e.preventDefault();
    setNameError(form.name.trim() ? '' : 'Plan name is required');
    const payload = { ...form, studentId, trainerId: user.id };
    try {
      validatePlan(payload);
    } catch (err) {
      toast.error(err);
      return;
    }
    setSaving(true);
    try {
      await savePlan(payload);
      toast.success(planId ? 'Nutrition plan updated.' : 'Nutrition plan created and assigned.');
      navigate(backTo);
    } catch (err) {
      toast.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="stack" style={{ gap: 20 }} noValidate>
      <PageHeader
        backTo={backTo}
        backLabel={student.name}
        title={planId ? 'Edit nutrition plan' : 'New nutrition plan'}
        description={`Daily meal plan for ${student.name}`}
        actions={
          <>
            <Button variant="secondary" onClick={() => navigate(backTo)}>Cancel</Button>
            <Button type="submit" icon={Save} loading={saving}>Save plan</Button>
          </>
        }
      />

      <div className="grid grid-main-side">
        <Card>
          <div className="card__body form-grid">
            <TextInput label="Plan name" required value={form.name} error={nameError} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Lean Bulk — 2,800 kcal" />
            <TextInput label="Daily calorie target" type="number" min="0" value={form.targetCalories} onChange={(e) => setForm({ ...form, targetCalories: e.target.value })} placeholder="optional" />
            <TextArea className="span-2" label="Guidelines" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Hydration, substitutions, supplements…" />
            <label className="row span-2" style={{ gap: 10 }}>
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} style={{ width: 18, height: 18, accentColor: 'var(--accent)' }} />
              <span className="text-sm">Set as the active plan (replaces the current one)</span>
            </label>
          </div>
        </Card>
        <Card>
          <div className="card__body stack">
            <h3>Plan totals</h3>
            <MacroSummary totals={planTotals} target={form.targetCalories || null} />
            {form.targetCalories ? (
              <p className="text-sm muted">
                {Math.round(planTotals.calories - Number(form.targetCalories))} kcal {planTotals.calories >= Number(form.targetCalories) ? 'above' : 'below'} target
              </p>
            ) : null}
          </div>
        </Card>
      </div>

      <datalist id="food-library">
        {Object.keys(FOOD_LIBRARY).map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>

      {form.meals.map((meal) => {
        const totals = sumMacros(meal.items);
        return (
          <div key={meal.key} className="builder-day">
            <div className="builder-day__head">
              <SelectInput
                label="Meal"
                value={meal.category}
                onChange={(e) => updateMeal(meal.key, (m) => ({ ...m, category: e.target.value }))}
                options={MEAL_CATEGORIES.map((c) => ({ value: c.key, label: c.label }))}
                className="grow"
              />
              <Field label="Time" className="grow">
                {(id) => <input id={id} type="time" className="input" value={meal.time} onChange={(e) => updateMeal(meal.key, (m) => ({ ...m, time: e.target.value }))} />}
              </Field>
              <div className="text-sm muted nums" style={{ paddingBottom: 10 }}>
                {Math.round(totals.calories)} kcal · P {totals.protein} · C {totals.carbs} · F {totals.fat}
              </div>
              <Button
                variant="danger"
                icon={Trash2}
                disabled={form.meals.length === 1}
                onClick={() => setForm((f) => ({ ...f, meals: f.meals.filter((m) => m.key !== meal.key) }))}
              >
                Remove meal
              </Button>
            </div>
            <div className="builder-day__body">
              {meal.items.map((item) => (
                <FoodRow
                  key={item.key}
                  item={item}
                  canRemove={meal.items.length > 1}
                  onChange={(next) => updateMeal(meal.key, (m) => ({ ...m, items: m.items.map((i) => (i.key === item.key ? next : i)) }))}
                  onRemove={() => updateMeal(meal.key, (m) => ({ ...m, items: m.items.filter((i) => i.key !== item.key) }))}
                />
              ))}
              <div>
                <Button variant="secondary" size="sm" icon={Plus} onClick={() => updateMeal(meal.key, (m) => ({ ...m, items: [...m.items, newItem()] }))}>
                  Add food
                </Button>
              </div>
            </div>
          </div>
        );
      })}

      <div className="row-between wrap">
        <Button variant="secondary" icon={UtensilsCrossed} onClick={() => setForm((f) => ({ ...f, meals: [...f.meals, newMeal(f.meals.map((m) => m.category))] }))}>
          Add meal
        </Button>
        <Button type="submit" icon={Save} loading={saving}>Save plan</Button>
      </div>
    </form>
  );
}
