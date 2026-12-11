import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Power, ClipboardList, CalendarRange, Copy } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext.jsx';
import { useToast } from '../../../context/ToastContext.jsx';
import { useQuery } from '../../../hooks/useQuery.js';
import { activateProgram, deleteProgram, getPrograms, getWeekOverview, getWorkoutForDate, saveProgram } from '../../../services/workoutService.js';
import { Badge, Button, Card, CardBody, CardHeader, ConfirmDialog, EmptyState, QueryBoundary } from '../../../components/ui/index.js';
import { ProgramView } from '../../../components/features/workouts/ProgramView.jsx';
import { WeekStrip } from '../../../components/features/workouts/WeekStrip.jsx';
import { WorkoutDay } from '../../../components/features/workouts/WorkoutDay.jsx';
import { formatDate, todayISO } from '../../../utils/date.js';

function WeekTracker({ studentId, program }) {
  const [date, setDate] = useState(todayISO());
  const query = useQuery(async () => {
    const [week, workout] = await Promise.all([getWeekOverview(studentId, todayISO(), program), getWorkoutForDate(studentId, date, program)]);
    return { week, workout };
  }, [studentId, program, date]);
  return (
    <Card>
      <CardHeader title="Completion this week" subtitle="Select a day to see which exercises were completed" icon={CalendarRange} />
      <CardBody>
        <QueryBoundary query={query}>
          {({ week, workout }) => (
            <div className="stack">
              <WeekStrip days={week.days} selectedDate={date} onSelect={setDate} />
              <WorkoutDay workout={workout} />
            </div>
          )}
        </QueryBoundary>
      </CardBody>
    </Card>
  );
}

export function StudentWorkoutsTab({ student }) {
  const { user } = useAuth();
  const toast = useToast();
  const query = useQuery(() => getPrograms(student.id), [student.id]);
  const [deleting, setDeleting] = useState(null);
  const base = `/trainer/students/${student.id}/programs`;

  const duplicate = async (program) => {
    try {
      await saveProgram({
        ...program,
        id: undefined,
        name: `${program.name} (copy)`,
        isActive: false,
        trainerId: user.id,
        days: program.days.map((d) => ({ ...d, id: undefined, exercises: d.exercises.map((e) => ({ ...e, id: undefined })) })),
      });
      toast.success('Program duplicated.');
    } catch (err) {
      toast.error(err);
    }
  };

  return (
    <QueryBoundary query={query}>
      {(programs) => {
        const active = programs.find((p) => p.isActive);
        return (
          <div className="stack" style={{ gap: 20 }}>
            <Card flush>
              <CardHeader
                title="Workout programs"
                subtitle="Only one program can be active at a time"
                icon={ClipboardList}
                action={<Link to={`${base}/new`}><Button size="sm" icon={Plus}>New program</Button></Link>}
              />
              <div className="card__body">
                {programs.length ? (
                  <div className="list">
                    {programs.map((p) => (
                      <div key={p.id} className="list-item wrap">
                        <div className="grow">
                          <div className="row" style={{ gap: 8 }}>
                            <span className="list-item__title">{p.name}</span>
                            {p.isActive ? <Badge tone="success">Active</Badge> : <Badge>Inactive</Badge>}
                          </div>
                          <div className="list-item__meta">
                            {p.days.length} days/week · {p.days.reduce((s, d) => s + d.exercises.length, 0)} exercises · updated {formatDate(p.updatedAt)}
                          </div>
                        </div>
                        <div className="row" style={{ gap: 4 }}>
                          {!p.isActive && (
                            <Button
                              size="sm"
                              variant="secondary"
                              icon={Power}
                              onClick={async () => {
                                await activateProgram(p.id);
                                toast.success(`“${p.name}” is now active.`);
                              }}
                            >
                              Activate
                            </Button>
                          )}
                          <Link to={`${base}/${p.id}`}><Button size="sm" variant="ghost" iconOnly icon={Pencil} aria-label="Edit" title="Edit" /></Link>
                          <Button size="sm" variant="ghost" iconOnly icon={Copy} aria-label="Duplicate" title="Duplicate" onClick={() => duplicate(p)} />
                          <Button size="sm" variant="ghost" iconOnly icon={Trash2} aria-label="Delete" title="Delete" onClick={() => setDeleting(p)} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    icon={ClipboardList}
                    compact
                    title="No programs yet"
                    description={`Build a personalised workout program for ${student.name.split(' ')[0]}.`}
                    action={<Link to={`${base}/new`}><Button size="sm" icon={Plus}>Create program</Button></Link>}
                  />
                )}
              </div>
            </Card>

            {active && <WeekTracker studentId={student.id} program={active} />}

            {active && (
              <Card>
                <CardHeader title={active.name} subtitle="Active program details" icon={ClipboardList} action={<Link to={`${base}/${active.id}`}><Button size="sm" variant="secondary" icon={Pencil}>Edit</Button></Link>} />
                <CardBody>
                  <ProgramView program={active} />
                </CardBody>
              </Card>
            )}

            <ConfirmDialog
              open={Boolean(deleting)}
              title="Delete program?"
              message={deleting ? `“${deleting.name}” will be deleted. Completed workout history is kept.` : ''}
              onClose={() => setDeleting(null)}
              onConfirm={async () => {
                await deleteProgram(deleting.id);
                toast.success('Program deleted.');
              }}
            />
          </div>
        );
      }}
    </QueryBoundary>
  );
}
