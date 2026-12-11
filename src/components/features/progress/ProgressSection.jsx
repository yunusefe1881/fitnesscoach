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
import { formatWeight } from '../../../utils/format.js';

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
                label="Current weight"
                icon={Scale}
                value={formatWeight(weight?.last)}
                meta={summary.latest ? `Last logged ${formatDate(summary.latest.date)}` : 'No data yet'}
              />
              <StatCard
                label="Total weight change"
                icon={TrendingUp}
                tone="orange"
                value={<Delta value={weight?.total} unit="kg" />}
                meta={weight ? `Since ${formatDate(summary.first.date)}` : '—'}
              />
              <StatCard
                label="Waist change"
                icon={Ruler}
                tone="info"
                value={<Delta value={waist?.total} unit="cm" />}
                meta={waist ? `${waist.first} → ${waist.last} cm` : 'Not tracked yet'}
              />
              <StatCard label="Workouts completed" icon={CalendarCheck} value={sessions} meta={`Avg. ${avgRate}% weekly completion (8 wks)`} />
            </div>

            <div className="grid grid-2">
              <Card>
                <CardHeader title="Body weight" subtitle="kg, all check-ins" icon={Scale} action={<Button size="sm" icon={Plus} onClick={openAdd}>Log</Button>} />
                <CardBody>
                  {measurements.length >= 2 ? (
                    <WeightChart data={measurements} />
                  ) : (
                    <EmptyState icon={LineChart} compact title="Not enough data" description="Log at least two measurements to see the trend." />
                  )}
                </CardBody>
              </Card>
              <Card>
                <CardHeader title="Weekly workout completion" subtitle="% of scheduled workouts, last 8 weeks" icon={CalendarCheck} />
                <CardBody>
                  {weekly.some((w) => w.scheduled) ? (
                    <WeeklyCompletionChart data={weekly} />
                  ) : (
                    <EmptyState icon={CalendarCheck} compact title="No scheduled workouts" description="Completion rates appear once a program is assigned." />
                  )}
                </CardBody>
              </Card>
            </div>

            <Card>
              <CardHeader title="Body measurements" subtitle="Circumferences in cm — click a legend item to hide it" icon={Ruler} />
              <CardBody>
                {hasCircumferences && measurements.length >= 2 ? (
                  <MeasurementsChart data={measurements} />
                ) : (
                  <EmptyState icon={Ruler} compact title="No circumference data yet" description="Add waist, chest, arm, leg or hip measurements to see changes over time." />
                )}
              </CardBody>
            </Card>

            <Card>
              <CardHeader
                title="Measurement history"
                subtitle={`${measurements.length} check-ins`}
                icon={History}
                action={<Button size="sm" variant="secondary" icon={Plus} onClick={openAdd}>Add</Button>}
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
              <CardHeader title="Workout history" subtitle="Exercises, sets, reps and weights from previous sessions" icon={History} />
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
              title="Delete measurement?"
              message={deleting ? `The check-in from ${formatDate(deleting.date)} will be permanently removed.` : ''}
              onClose={() => setDeleting(null)}
              onConfirm={async () => {
                await deleteMeasurement(deleting.id);
                toast.success('Measurement deleted.');
              }}
            />
          </div>
        );
      }}
    </QueryBoundary>
  );
}
