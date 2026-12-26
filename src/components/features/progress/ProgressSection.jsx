import { useState } from 'react';
import { Scale, Ruler, TrendingUp, CalendarCheck, Plus, History, LineChart } from 'lucide-react';
import { useQuery } from '../../../hooks/useQuery.js';
import { useToast } from '../../../context/ToastContext.jsx';
import { deleteMeasurement, getMeasurements, getMeasurementSummary } from '../../../services/measurementService.js';
import { getWeeklyCompletionHistory, getWorkoutHistory, getCompletedSessionCount } from '../../../services/workoutService.js';
import { Button, Card, CardBody, CardHeader, ConfirmDialog, Delta, EmptyState, QueryBoundary, StatCard } from '../../ui/index.js';
import { MeasurementsChart, WeeklyCompletionChart, WeightChart } from '../../charts/ProgressCharts.jsx';
import { MeasurementFormModal } from '../measurements/MeasurementFormModal.jsx';
import { MeasurementTable } from '../measurements/MeasurementTable.jsx';
import { WorkoutHistory } from '../workouts/WorkoutHistory.jsx';
import { formatDate } from '../../../utils/date.js';
import { formatNumber, formatWeight } from '../../../utils/format.js';

async function loadProgress(studentId) {
  const [measurements, summary, weekly, history, sessions] = await Promise.all([
    getMeasurements(studentId),
    getMeasurementSummary(studentId),
    getWeeklyCompletionHistory(studentId, 8),
    getWorkoutHistory(studentId, 15),
    getCompletedSessionCount(studentId),
  ]);
  return { measurements, summary, weekly, history, sessions };
}

/** Full progress view for one student — shared by trainer and student pages. */
export function ProgressSection({ studentId, loggedByStudent = false }) {
  const toast = useToast();
  const query = useQuery(() => loadProgress(studentId), [studentId]);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const openAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };

  return (
    <QueryBoundary query={query}>
      {({ measurements, summary, weekly, history, sessions }) => {
        const weight = summary.changes.weight;
        const waist = summary.changes.waist;
        const avgRate = weekly.filter((w) => w.scheduled).length
          ? Math.round(weekly.filter((w) => w.scheduled).reduce((s, w) => s + w.rate, 0) / weekly.filter((w) => w.scheduled).length)
          : 0;
        const hasCircumferences = measurements.some((m) => m.waist != null || m.chest != null || m.arm != null);

        return (
          <div className="stack" style={{ gap: 20 }}>
            <div className="grid grid-4">
              <StatCard
                label="Mevcut kilo"
                icon={Scale}
                value={formatWeight(weight?.last)}
                meta={summary.latest ? `Son kayıt: ${formatDate(summary.latest.date)}` : 'Henüz veri yok'}
              />
              <StatCard
                label="Toplam kilo değişimi"
                icon={TrendingUp}
                tone="orange"
                value={<Delta value={weight?.total} unit="kg" />}
                meta={weight ? `Başlangıç: ${formatDate(summary.first.date)}` : '—'}
              />
              <StatCard
                label="Bel değişimi"
                icon={Ruler}
                tone="info"
                value={<Delta value={waist?.total} unit="cm" />}
                meta={waist ? `${formatNumber(waist.first)} → ${formatNumber(waist.last)} cm` : 'Henüz takip edilmiyor'}
              />
              <StatCard label="Tamamlanan antrenman" icon={CalendarCheck} value={sessions} meta={`Haftalık ort. tamamlama: %${avgRate} (8 hafta)`} />
            </div>

            <div className="grid grid-2">
              <Card>
                <CardHeader title="Vücut ağırlığı" subtitle="kg, tüm ölçümler" icon={Scale} action={<Button size="sm" icon={Plus} onClick={openAdd}>Kaydet</Button>} />
                <CardBody>
                  {measurements.length >= 2 ? (
                    <WeightChart data={measurements} />
                  ) : (
                    <EmptyState icon={LineChart} compact title="Yeterli veri yok" description="Değişimi görmek için en az iki ölçüm kaydedin." />
                  )}
                </CardBody>
              </Card>
              <Card>
                <CardHeader title="Haftalık antrenman tamamlama" subtitle="Planlanan antrenmanların yüzdesi, son 8 hafta" icon={CalendarCheck} />
                <CardBody>
                  {weekly.some((w) => w.scheduled) ? (
                    <WeeklyCompletionChart data={weekly} />
                  ) : (
                    <EmptyState icon={CalendarCheck} compact title="Planlanmış antrenman yok" description="Bir program atandığında tamamlama oranları burada görünür." />
                  )}
                </CardBody>
              </Card>
            </div>

            <Card>
              <CardHeader title="Vücut ölçüleri" subtitle="Çevre ölçüleri (cm) — gizlemek için ölçü adına tıklayın" icon={Ruler} />
              <CardBody>
                {hasCircumferences && measurements.length >= 2 ? (
                  <MeasurementsChart data={measurements} />
                ) : (
                  <EmptyState icon={Ruler} compact title="Henüz çevre ölçüsü yok" description="Zaman içindeki değişimi görmek için bel, göğüs, kol, bacak veya kalça ölçüsü ekleyin." />
                )}
              </CardBody>
            </Card>

            <Card>
              <CardHeader
                title="Ölçüm geçmişi"
                subtitle={`${measurements.length} ölçüm`}
                icon={History}
                action={<Button size="sm" variant="secondary" icon={Plus} onClick={openAdd}>Ekle</Button>}
              />
              <CardBody className="card__body--table">
                <MeasurementTable
                  rows={measurements}
                  onAdd={openAdd}
                  onEdit={(row) => {
                    setEditing(row);
                    setFormOpen(true);
                  }}
                  onDelete={setDeleting}
                />
              </CardBody>
            </Card>

            <Card>
              <CardHeader title="Antrenman geçmişi" subtitle="Önceki antrenmanlardaki egzersiz, set, tekrar ve ağırlıklar" icon={History} />
              <CardBody>
                <WorkoutHistory history={history} />
              </CardBody>
            </Card>

            <MeasurementFormModal
              open={formOpen}
              onClose={() => setFormOpen(false)}
              studentId={studentId}
              measurement={editing}
              loggedByStudent={loggedByStudent}
            />
            <ConfirmDialog
              open={Boolean(deleting)}
              title="Ölçüm silinsin mi?"
              message={deleting ? `${formatDate(deleting.date)} tarihli ölçüm kalıcı olarak silinecek.` : ''}
              onClose={() => setDeleting(null)}
              onConfirm={async () => {
                await deleteMeasurement(deleting.id);
                toast.success('Ölçüm silindi.');
              }}
            />
          </div>
        );
      }}
    </QueryBoundary>
  );
}
