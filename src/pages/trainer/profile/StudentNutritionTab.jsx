import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Power, Apple, Utensils } from 'lucide-react';
import { useToast } from '../../../context/ToastContext.jsx';
import { useQuery } from '../../../hooks/useQuery.js';
import { activatePlan, deletePlan, getDailyNutrition, getPlans } from '../../../services/nutritionService.js';
import { Badge, Button, Card, CardBody, CardHeader, ConfirmDialog, EmptyState, QueryBoundary } from '../../../components/ui/index.js';
import { DailyNutrition } from '../../../components/features/nutrition/DailyNutrition.jsx';
import { MacroSummary } from '../../../components/features/nutrition/MealCard.jsx';
import { formatDate } from '../../../utils/date.js';

export function StudentNutritionTab({ student }) {
  const toast = useToast();
  const query = useQuery(async () => {
    const [plans, today] = await Promise.all([getPlans(student.id), getDailyNutrition(student.id)]);
    return { plans, today };
  }, [student.id]);
  const [deleting, setDeleting] = useState(null);
  const base = `/trainer/students/${student.id}/nutrition`;

  return (
    <QueryBoundary query={query}>
      {({ plans, today }) => (
        <div className="stack" style={{ gap: 20 }}>
          <Card flush>
            <CardHeader
              title="Nutrition plans"
              subtitle="Only one plan can be active at a time"
              icon={Apple}
              action={<Link to={`${base}/new`}><Button size="sm" icon={Plus}>New plan</Button></Link>}
            />
            <div className="card__body">
              {plans.length ? (
                <div className="list">
                  {plans.map((p) => (
                    <div key={p.id} className="list-item wrap">
                      <div className="grow">
                        <div className="row" style={{ gap: 8 }}>
                          <span className="list-item__title">{p.name}</span>
                          {p.isActive ? <Badge tone="success">Active</Badge> : <Badge>Inactive</Badge>}
                        </div>
                        <div className="list-item__meta">
                          {p.meals.length} meals · {Math.round(p.totals.calories)} kcal planned
                          {p.targetCalories ? ` (target ${p.targetCalories})` : ''} · updated {formatDate(p.updatedAt)}
                        </div>
                      </div>
                      <div className="row" style={{ gap: 4 }}>
                        {!p.isActive && (
                          <Button
                            size="sm"
                            variant="secondary"
                            icon={Power}
                            onClick={async () => {
                              await activatePlan(p.id);
                              toast.success(`“${p.name}” is now active.`);
                            }}
                          >
                            Activate
                          </Button>
                        )}
                        <Link to={`${base}/${p.id}`}><Button size="sm" variant="ghost" iconOnly icon={Pencil} aria-label="Edit" /></Link>
                        <Button size="sm" variant="ghost" iconOnly icon={Trash2} aria-label="Delete" onClick={() => setDeleting(p)} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={Apple}
                  compact
                  title="No nutrition plan yet"
                  description="Create a meal plan with foods, quantities and macros."
                  action={<Link to={`${base}/new`}><Button size="sm" icon={Plus}>Create plan</Button></Link>}
                />
              )}
            </div>
          </Card>

          {today.plan && (
            <div className="grid grid-main-side">
              <Card>
                <CardHeader title="Today's meals" subtitle="What the student has marked as eaten today" icon={Utensils} />
                <CardBody>
                  <DailyNutrition nutrition={today} />
                </CardBody>
              </Card>
              <Card>
                <CardHeader title="Daily plan totals" icon={Apple} />
                <CardBody>
                  <MacroSummary totals={today.plan.totals} target={today.plan.targetCalories} />
                  {today.plan.notes && <p className="muted text-sm" style={{ marginTop: 16 }}>{today.plan.notes}</p>}
                </CardBody>
              </Card>
            </div>
          )}

          <ConfirmDialog
            open={Boolean(deleting)}
            title="Delete nutrition plan?"
            message={deleting ? `“${deleting.name}” and its meal logs will be permanently deleted.` : ''}
            onClose={() => setDeleting(null)}
            onConfirm={async () => {
              await deletePlan(deleting.id);
              toast.success('Nutrition plan deleted.');
            }}
          />
        </div>
      )}
    </QueryBoundary>
  );
}
