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
              title="Beslenme planları"
              subtitle="Aynı anda yalnızca bir plan aktif olabilir"
              icon={Apple}
              action={<Link to={`${base}/new`}><Button size="sm" icon={Plus}>Yeni plan</Button></Link>}
            />
            <div className="card__body">
              {plans.length ? (
                <div className="list">
                  {plans.map((p) => (
                    <div key={p.id} className="list-item wrap">
                      <div className="grow">
                        <div className="row" style={{ gap: 8 }}>
                          <span className="list-item__title">{p.name}</span>
                          {p.isActive ? <Badge tone="success">Aktif</Badge> : <Badge>Pasif</Badge>}
                        </div>
                        <div className="list-item__meta">
                          {p.meals.length} öğün · {Math.round(p.totals.calories)} kcal planlandı
                          {p.targetCalories ? ` (hedef ${p.targetCalories})` : ''} · güncelleme: {formatDate(p.updatedAt)}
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
                              toast.success(`“${p.name}” artık aktif.`);
                            }}
                          >
                            Etkinleştir
                          </Button>
                        )}
                        <Link to={`${base}/${p.id}`}><Button size="sm" variant="ghost" iconOnly icon={Pencil} aria-label="Düzenle" /></Link>
                        <Button size="sm" variant="ghost" iconOnly icon={Trash2} aria-label="Sil" onClick={() => setDeleting(p)} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={Apple}
                  compact
                  title="Henüz beslenme planı yok"
                  description="Besin, miktar ve makrolarla bir beslenme planı oluşturun."
                  action={<Link to={`${base}/new`}><Button size="sm" icon={Plus}>Plan oluştur</Button></Link>}
                />
              )}
            </div>
          </Card>

          {today.plan && (
            <div className="grid grid-main-side">
              <Card>
                <CardHeader title="Bugünkü öğünler" subtitle="Öğrencinin bugün yedi olarak işaretledikleri" icon={Utensils} />
                <CardBody>
                  <DailyNutrition nutrition={today} />
                </CardBody>
              </Card>
              <Card>
                <CardHeader title="Günlük plan toplamları" icon={Apple} />
                <CardBody>
                  <MacroSummary totals={today.plan.totals} target={today.plan.targetCalories} />
                  {today.plan.notes && <p className="muted text-sm" style={{ marginTop: 16 }}>{today.plan.notes}</p>}
                </CardBody>
              </Card>
            </div>
          )}

          <ConfirmDialog
            open={Boolean(deleting)}
            title="Beslenme planı silinsin mi?"
            message={deleting ? `“${deleting.name}” ve öğün kayıtları kalıcı olarak silinecek.` : ''}
            onClose={() => setDeleting(null)}
            onConfirm={async () => {
              await deletePlan(deleting.id);
              toast.success('Beslenme planı silindi.');
            }}
          />
        </div>
      )}
    </QueryBoundary>
  );
}
