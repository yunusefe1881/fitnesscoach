import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Apple, Scale, MessageSquare, CalendarRange, ClipboardCheck, TrendingUp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useQuery } from '../../hooks/useQuery.js';
import { getStudentDashboard } from '../../services/dashboardService.js';
import { getMeasurements } from '../../services/measurementService.js';
import { Avatar, Button, Card, CardBody, CardHeader, Delta, EmptyState, PageHeader, QueryBoundary } from '../../components/ui/index.js';
import { WorkoutDay } from '../../components/features/workouts/WorkoutDay.jsx';
import { WeekStrip } from '../../components/features/workouts/WeekStrip.jsx';
import { DailyNutrition } from '../../components/features/nutrition/DailyNutrition.jsx';
import { CheckinModal } from '../../components/features/checkins/CheckinModal.jsx';
import { HabitsCard } from '../../components/features/habits/HabitsCard.jsx';
import { WeightChart } from '../../components/charts/ProgressCharts.jsx';
import { formatDate, greeting, relativeTime } from '../../utils/date.js';
import { formatWeight } from '../../utils/format.js';

async function load(userId) {
  const dashboard = await getStudentDashboard(userId);
  if (!dashboard) return null;
  return { ...dashboard, measurementRows: await getMeasurements(dashboard.student.id) };
}

/** Today first: the workout, then the week and food, then progress. */
export default function StudentDashboard() {
  const { user } = useAuth();
  const [checkinOpen, setCheckinOpen] = useState(false);
  const query = useQuery(() => load(user.id), [user.id]);

  return (
    <QueryBoundary query={query}>
      {(d) =>
        !d ? (
          <EmptyState title="Öğrenci profili bulunamadı" description="Hesabınız henüz bir eğitmene bağlı değil." />
        ) : (
          <>
            <PageHeader title={`${greeting()}, ${user.name.split(' ')[0]}`} />

            <div className="grid grid-main-side">
              <Card className="today-card">
                <WorkoutDay workout={d.workout} studentId={d.student.id} interactive />
              </Card>

              <div className="stack" style={{ gap: 20 }}>
                <Card>
                  <CardHeader
                    title="Bu hafta"
                    subtitle={d.week.days.length ? `${d.week.completed}/${d.week.scheduled} antrenman tamamlandı` : undefined}
                    icon={CalendarRange}
                    action={<Button to="/student/workouts" variant="ghost" size="sm">Tüm hafta</Button>}
                  />
                  <CardBody>
                    {d.week.days.length ? <WeekStrip days={d.week.days} /> : <p className="muted">Henüz program atanmadı.</p>}
                  </CardBody>
                </Card>

                {!d.checkin && (
                  <Card className="prompt">
                    <ClipboardCheck size={24} aria-hidden />
                    <div className="grow">
                      <h3>Bu haftanız nasıl geçti?</h3>
                      <p className="text-sm muted">Eğitmeninize dört kısa yanıt gönderin.</p>
                    </div>
                    <Button size="sm" onClick={() => setCheckinOpen(true)}>Doldur</Button>
                  </Card>
                )}
                <CheckinModal open={checkinOpen} onClose={() => setCheckinOpen(false)} studentId={d.student.id} checkin={d.checkin} />

                <HabitsCard habits={d.habits} studentId={d.student.id} interactive />

                <Card>
                  <CardHeader
                    title="Bugünkü beslenme"
                    icon={Apple}
                    action={<Button to="/student/nutrition" variant="ghost" size="sm">Ayrıntılar</Button>}
                  />
                  <CardBody>
                    <DailyNutrition nutrition={d.nutrition} studentId={d.student.id} interactive compact />
                  </CardBody>
                </Card>
              </div>
            </div>

            <div className="grid grid-2" style={{ alignItems: 'start' }}>
              <Card>
                <CardHeader
                  title="Kilo değişimi"
                  subtitle={d.measurements.latest ? `Son ölçüm: ${formatDate(d.measurements.latest.date)}` : 'Henüz ölçüm yok'}
                  icon={TrendingUp}
                  action={<Button to="/student/progress" variant="ghost" size="sm">Gelişimi gör</Button>}
                />
                <CardBody>
                  {d.measurementRows.length >= 2 ? (
                    <div className="stack">
                      <div className="row wrap">
                        <strong style={{ fontSize: 28 }}>{formatWeight(d.measurements.changes.weight?.last ?? d.student.currentWeight)}</strong>
                        <span className="muted row" style={{ gap: 6 }}>
                          ilk ölçümden beri <Delta value={d.measurements.changes.weight?.total} unit="kg" />
                        </span>
                      </div>
                      <WeightChart data={d.measurementRows.slice(-8)} height={180} />
                    </div>
                  ) : (
                    <EmptyState
                      icon={Scale}
                      compact
                      title="Gelişiminizi takip edin"
                      description="Değişimi görmek için düzenli olarak ölçüm kaydedin."
                      action={<Button to="/student/progress">Ölçüm kaydet</Button>}
                    />
                  )}
                </CardBody>
              </Card>

              <Card flush>
                <CardHeader
                  title="Eğitmeninizden mesajlar"
                  subtitle={d.unreadCount ? `${d.unreadCount} okunmamış` : undefined}
                  icon={MessageSquare}
                  action={<Button to="/student/messages" variant="ghost" size="sm">Yanıtla</Button>}
                />
                <div className="card__body">
                  {d.recentMessages.length ? (
                    <div className="list">
                      {d.recentMessages.map((m) => (
                        <Link key={m.id} to="/student/messages" className="list-item" style={{ alignItems: 'flex-start' }}>
                          <Avatar name={m.sender?.name} src={m.sender?.avatar} size={36} />
                          <div className="grow">
                            <div className="row-between">
                              <span style={{ fontWeight: m.readAt ? 550 : 700 }}>{m.sender?.name}</span>
                              <span className="text-xs subtle">{relativeTime(m.createdAt)}</span>
                            </div>
                            <p className="text-sm muted" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{m.content}</p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <EmptyState icon={MessageSquare} compact title="Henüz mesaj yok" />
                  )}
                </div>
              </Card>
            </div>
          </>
        )
      }
    </QueryBoundary>
  );
}
