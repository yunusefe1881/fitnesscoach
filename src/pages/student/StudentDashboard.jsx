import { Link } from 'react-router-dom';
import { Dumbbell, Apple, Scale, MessageSquare, CalendarRange, TrendingUp, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useQuery } from '../../hooks/useQuery.js';
import { getStudentDashboard } from '../../services/dashboardService.js';
import { getMeasurements } from '../../services/measurementService.js';
import { MEASUREMENT_FIELDS } from '../../constants.js';
import {
  Avatar,
  Button,
  Card,
  CardBody,
  CardHeader,
  Delta,
  EmptyState,
  PageHeader,
  ProgressRing,
  QueryBoundary,
  StatCard,
} from '../../components/ui/index.js';
import { WorkoutDay } from '../../components/features/workouts/WorkoutDay.jsx';
import { WeekStrip } from '../../components/features/workouts/WeekStrip.jsx';
import { DailyNutrition } from '../../components/features/nutrition/DailyNutrition.jsx';
import { WeightChart } from '../../components/charts/ProgressCharts.jsx';
import { formatDate, relativeTime } from '../../utils/date.js';
import { formatWeight } from '../../utils/format.js';

async function load(userId) {
  const dashboard = await getStudentDashboard(userId);
  if (!dashboard) return null;
  return { ...dashboard, measurementRows: await getMeasurements(dashboard.student.id) };
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const query = useQuery(() => load(user.id), [user.id]);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <QueryBoundary query={query}>
      {(d) =>
        !d ? (
          <EmptyState title="Student profile not found" description="Your account is not linked to a trainer yet." />
        ) : (
          <>
            <PageHeader
              title={`${greeting}, ${user.name.split(' ')[0]} 👋`}
              description={d.workout.day ? `Today is ${d.workout.day.name} day. Let's get it done.` : 'Rest day today — recover well.'}
              actions={<Link to="/student/workouts"><Button icon={Dumbbell}>Start workout</Button></Link>}
            />

            <div className="grid grid-4">
              <StatCard
                label="Weekly workouts"
                icon={CalendarRange}
                value={`${d.week.completed}/${d.week.scheduled}`}
                meta={`${d.week.percent}% of this week's plan`}
              />
              <StatCard
                label="Current weight"
                icon={Scale}
                tone="info"
                value={formatWeight(d.measurements.changes.weight?.last ?? d.student.currentWeight)}
                meta={
                  d.measurements.changes.weight?.sincePrevious != null ? (
                    <span className="row" style={{ gap: 6 }}>
                      <Delta value={d.measurements.changes.weight.sincePrevious} unit="kg" /> since last check-in
                    </span>
                  ) : (
                    'Log your first measurement'
                  )
                }
              />
              <StatCard
                label="Meals today"
                icon={Apple}
                tone="orange"
                value={d.nutrition.plan ? `${d.nutrition.completedCount}/${d.nutrition.total}` : '—'}
                meta={d.nutrition.plan ? `${Math.round(d.nutrition.consumed.calories)} kcal eaten` : 'No plan yet'}
              />
              <StatCard label="Unread messages" icon={MessageSquare} tone="warning" value={d.unreadCount} meta={d.unreadCount ? 'From your trainer' : 'All caught up'} />
            </div>

            <div className="grid grid-main-side">
              <Card>
                <CardHeader
                  title="Today's workout"
                  subtitle={formatDate(new Date(), { weekday: 'long', day: 'numeric', month: 'long' })}
                  icon={Dumbbell}
                  action={<Link to="/student/workouts"><Button variant="ghost" size="sm">Open</Button></Link>}
                />
                <CardBody>
                  <WorkoutDay workout={d.workout} studentId={d.student.id} interactive />
                </CardBody>
              </Card>

              <div className="stack" style={{ gap: 20 }}>
                <Card>
                  <CardHeader title="This week" icon={CalendarRange} action={<ProgressRing value={d.week.percent} size={52} stroke={6} />} />
                  <CardBody>
                    {d.week.days.length ? <WeekStrip days={d.week.days} /> : <p className="muted text-sm">No program assigned yet.</p>}
                  </CardBody>
                </Card>

                <Card flush>
                  <CardHeader
                    title="Messages from your trainer"
                    icon={MessageSquare}
                    action={<Link to="/student/messages"><Button variant="ghost" size="sm">Reply</Button></Link>}
                  />
                  <div className="card__body">
                    {d.recentMessages.length ? (
                      <div className="list">
                        {d.recentMessages.map((m) => (
                          <Link key={m.id} to="/student/messages" className="list-item" style={{ alignItems: 'flex-start' }}>
                            <Avatar name={m.sender?.name} src={m.sender?.avatar} size={32} />
                            <div className="grow">
                              <div className="row-between">
                                <span style={{ fontWeight: m.readAt ? 500 : 700 }} className="text-sm">{m.sender?.name}</span>
                                <span className="text-xs subtle">{relativeTime(m.createdAt)}</span>
                              </div>
                              <p className="text-sm muted" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{m.content}</p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <EmptyState icon={MessageSquare} compact title="No messages yet" />
                    )}
                  </div>
                </Card>
              </div>
            </div>

            <div className="grid grid-2">
              <Card>
                <CardHeader
                  title="Today's nutrition"
                  icon={Apple}
                  action={<Link to="/student/nutrition"><Button variant="ghost" size="sm">Details</Button></Link>}
                />
                <CardBody>
                  <DailyNutrition nutrition={d.nutrition} studentId={d.student.id} interactive compact />
                </CardBody>
              </Card>
              <Card>
                <CardHeader
                  title="Recent progress"
                  subtitle={d.measurements.latest ? `Last check-in ${formatDate(d.measurements.latest.date)}` : 'No check-ins yet'}
                  icon={TrendingUp}
                  action={<Link to="/student/progress"><Button variant="ghost" size="sm" icon={ArrowRight}>All</Button></Link>}
                />
                <CardBody>
                  {d.measurementRows.length >= 2 ? (
                    <div className="stack">
                      <WeightChart data={d.measurementRows.slice(-8)} height={170} />
                      <div className="grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
                        {MEASUREMENT_FIELDS.filter((f) => ['weight', 'waist', 'hip'].includes(f.key)).map(({ key, label, unit }) => (
                          <div key={key} className="note" style={{ padding: 10 }}>
                            <div className="kv__label">{label}</div>
                            <Delta value={d.measurements.changes[key]?.total} unit={unit} />
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <EmptyState
                      icon={Scale}
                      compact
                      title="Track your progress"
                      description="Log measurements regularly to see your trend."
                      action={<Link to="/student/progress"><Button size="sm">Log measurements</Button></Link>}
                    />
                  )}
                </CardBody>
              </Card>
            </div>
          </>
        )
      }
    </QueryBoundary>
  );
}
