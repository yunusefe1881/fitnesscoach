import { useState } from 'react';
import { Scale, Ruler, CalendarCheck, Plus, History, LineChart } from 'lucide-react';
import { useQuery } from '../../../hooks/useQuery.js';
import { useToast } from '../../../context/ToastContext.jsx';
import { deleteMeasurement, getMeasurements, getMeasurementSummary } from '../../../services/measurementService.js';
import { getWeeklyCompletionHistory, getWorkoutHistory, getCompletedSessionCount } from '../../../services/workoutService.js';
import { Button, Card, CardBody, CardHeader, ConfirmDialog, Delta, EmptyState, QueryBoundary, Segmented } from '../../ui/index.js';
import { MeasurementsChart, WeeklyCompletionChart, WeightChart } from '../../charts/ProgressCharts.jsx';
import { getExerciseProgress } from '../../../services/performanceService.js';
import { getCheckins } from '../../../services/checkinService.js';
import { getHabits } from '../../../services/habitService.js';
import { CheckinHistory } from '../checkins/CheckinHistory.jsx';
import { HabitsCard } from '../habits/HabitsCard.jsx';
import { ExerciseProgress } from '../workouts/ExerciseProgress.jsx';
import { MeasurementFormModal } from '../measurements/MeasurementFormModal.jsx';
import { MeasurementTable } from '../measurements/MeasurementTable.jsx';
import { WorkoutHistory } from '../workouts/WorkoutHistory.jsx';
import { formatDate } from '../../../utils/date.js';
import { formatWeight } from '../../../utils/format.js';

async function loadProgress(studentId) {
  const [measurements, summary, weekly, history, sessions, exercises, checkins, habits] = await Promise.all([
    getMeasurements(studentId),
    getMeasurementSummary(studentId),
    getWeeklyCompletionHistory(studentId, 8),
    getWorkoutHistory(studentId, 15),
    getCompletedSessionCount(studentId),
    getExerciseProgress(studentId),
    getCheckins(studentId),
    getHabits(studentId),
  ]);
  return { measurements, summary, weekly, history, sessions, exercises, checkins, habits };
}

/** Full progress view for one student — shared by trainer and student pages. */
export function ProgressSection({ studentId, loggedByStudent = false, initialView = 'summary' }) {
  const toast = useToast();
  const query = useQuery(() => loadProgress(studentId), [studentId]);
  const [view, setView] = useState(initialView);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const openAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };

  return (
    <QueryBoundary query={query}>
      {({ measurements, summary, weekly, history, sessions, exercises, checkins, habits }) => {
        const weight = summary.changes.weight;
        const waist = summary.changes.waist;
        const avgRate = weekly.filter((w) => w.scheduled).length
          ? Math.round(weekly.filter((w) => w.scheduled).reduce((s, w) => s + w.rate, 0) / weekly.filter((w) => w.scheduled).length)
          : 0;
        const hasCircumferences = measurements.some((m) => m.waist != null || m.chest != null || m.arm != null);

        return (
          <div className="stack" style={{ gap: 20 }}>
            <div className="row-between wrap">
              <Segmented
                value={view}
                onChange={setView}
                options={[
                  { value: 'summary', label: 'Özet' },
                  { value: 'measurements', label: 'Ölçüler' },
                  { value: 'workouts', label: 'Antrenman' },
                  { value: 'wellbeing', label: 'Durum' },
                ]}
              />
              {(view === 'summary' || view === 'measurements') && <Button icon={Plus} onClick={openAdd} className="progress-add">Ölçüm ekle</Button>}
            </div>

            {view === 'summary' && (
              <>
                <dl className="facts">
                  <div>
                    <dt>Kilo</dt>
                    <dd>{formatWeight(weight?.last)}</dd>
                  </div>
                  <div>
                    <dt>Kilo farkı</dt>
                    <dd><Delta value={weight?.total} unit="kg" /></dd>
                  </div>
                  <div>
                    <dt>Bel farkı</dt>
                    <dd><Delta value={waist?.total} unit="cm" /></dd>
                  </div>
                  <div>
                    <dt>Antrenman</dt>
                    <dd>{sessions}</dd>
                  </div>
                </dl>
                {summary.first && <p className="text-sm muted">Farklar ilk ölçüme göre ({formatDate(summary.first.date)}).</p>}
                <div className="grid grid-2">
                  <Card>
                    <CardHeader title="Vücut ağırlığı" subtitle="kg, tüm ölçümler" icon={Scale} />
                    <CardBody>
                      {measurements.length >= 2 ? (
                        <WeightChart data={measurements} />
                      ) : (
                        <EmptyState icon={LineChart} compact title="Yeterli veri yok" description="Değişimi görmek için en az iki ölçüm kaydedin." />
                      )}
                    </CardBody>
                  </Card>
                  <Card>
                    <CardHeader title="Haftalık antrenman tamamlama" subtitle={`Son 8 haftanın ortalaması %${avgRate}`} icon={CalendarCheck} />
                    <CardBody>
                      {weekly.some((w) => w.scheduled) ? (
                        <WeeklyCompletionChart data={weekly} />
                      ) : (
                        <EmptyState icon={CalendarCheck} compact title="Planlanmış antrenman yok" description="Bir program atandığında tamamlama oranları burada görünür." />
                      )}
                    </CardBody>
                  </Card>
                </div>
              </>
            )}

            {view === 'measurements' && (
              <>
                <Card>
                  <CardHeader title="Vücut ölçüleri" subtitle="Çevre ölçüleri, cm. Bir ölçüyü gizlemek için adına dokunun." icon={Ruler} />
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
              </>
            )}

            {view === 'workouts' && (
              <>
                <ExerciseProgress progress={exercises} />
                <Card>
                  <CardHeader title="Antrenman geçmişi" subtitle="Önceki antrenmanlardaki egzersiz, set, tekrar ve ağırlıklar" icon={History} />
                  <CardBody>
                    <WorkoutHistory history={history} />
                  </CardBody>
                </Card>
              </>
            )}

            {view === 'wellbeing' && (
              <div className="grid grid-2" style={{ alignItems: 'start' }}>
                <CheckinHistory checkins={checkins} studentId={studentId} canSend={loggedByStudent} />
                <HabitsCard habits={habits} studentId={studentId} interactive={loggedByStudent} />
              </div>
            )}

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
