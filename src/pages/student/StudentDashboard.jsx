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
  const greeting = hour < 12 ? 'Günaydın' : hour < 18 ? 'İyi günler' : 'İyi akşamlar';

  return (
    <QueryBoundary query={query}>
      {(d) =>
        !d ? (
          <EmptyState title="Öğrenci profili bulunamadı" description="Hesabınız henüz bir eğitmene bağlı değil." />
        ) : (
          <>
            <PageHeader
              title={`${greeting}, ${user.name.split(' ')[0]} 👋`}
              description={d.workout.day ? `Bugün ${d.workout.day.name} günü. Hadi başlayalım.` : 'Bugün dinlenme günü — iyi dinlenin.'}
              actions={<Link to="/student/workouts"><Button icon={Dumbbell}>Antrenmana başla</Button></Link>}
            />

            <div className="grid grid-4">
              <StatCard
                label="Haftalık antrenman"
                icon={CalendarRange}
                value={`${d.week.completed}/${d.week.scheduled}`}
                meta={`Bu haftanın planı: %${d.week.percent}`}
              />
              <StatCard
                label="Mevcut kilo"
                icon={Scale}
                tone="info"
                value={formatWeight(d.measurements.changes.weight?.last ?? d.student.currentWeight)}
                meta={
                  d.measurements.changes.weight?.sincePrevious != null ? (
                    <span className="row" style={{ gap: 6 }}>
                      <Delta value={d.measurements.changes.weight.sincePrevious} unit="kg" /> son ölçümden beri
                    </span>
                  ) : (
                    'İlk ölçümünüzü kaydedin'
                  )
                }
              />
              <StatCard
                label="Bugünkü öğünler"
                icon={Apple}
                tone="orange"
                value={d.nutrition.plan ? `${d.nutrition.completedCount}/${d.nutrition.total}` : '—'}
                meta={d.nutrition.plan ? `${Math.round(d.nutrition.consumed.calories)} kcal alındı` : 'Henüz plan yok'}
              />
              <StatCard label="Okunmamış mesaj" icon={MessageSquare} tone="warning" value={d.unreadCount} meta={d.unreadCount ? 'Eğitmeninizden' : 'Tüm mesajlar okundu'} />
            </div>

            <div className="grid grid-main-side">
              <Card>
                <CardHeader
                  title="Bugünkü antrenman"
                  subtitle={formatDate(new Date(), { weekday: 'long', day: 'numeric', month: 'long' })}
                  icon={Dumbbell}
                  action={<Link to="/student/workouts"><Button variant="ghost" size="sm">Aç</Button></Link>}
                />
                <CardBody>
                  <WorkoutDay workout={d.workout} studentId={d.student.id} interactive />
                </CardBody>
              </Card>

              <div className="stack" style={{ gap: 20 }}>
                <Card>
                  <CardHeader title="Bu hafta" icon={CalendarRange} action={<ProgressRing value={d.week.percent} size={52} stroke={6} />} />
                  <CardBody>
                    {d.week.days.length ? <WeekStrip days={d.week.days} /> : <p className="muted text-sm">Henüz program atanmadı.</p>}
                  </CardBody>
                </Card>

                <Card flush>
                  <CardHeader
                    title="Eğitmeninizden mesajlar"
                    icon={MessageSquare}
                    action={<Link to="/student/messages"><Button variant="ghost" size="sm">Yanıtla</Button></Link>}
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
                      <EmptyState icon={MessageSquare} compact title="Henüz mesaj yok" />
                    )}
                  </div>
                </Card>
              </div>
            </div>

            <div className="grid grid-2">
              <Card>
                <CardHeader
                  title="Bugünkü beslenme"
                  icon={Apple}
                  action={<Link to="/student/nutrition"><Button variant="ghost" size="sm">Ayrıntılar</Button></Link>}
                />
                <CardBody>
                  <DailyNutrition nutrition={d.nutrition} studentId={d.student.id} interactive compact />
                </CardBody>
              </Card>
              <Card>
                <CardHeader
                  title="Son gelişmeler"
                  subtitle={d.measurements.latest ? `Son ölçüm: ${formatDate(d.measurements.latest.date)}` : 'Henüz ölçüm yok'}
                  icon={TrendingUp}
                  action={<Link to="/student/progress"><Button variant="ghost" size="sm" icon={ArrowRight}>Tümü</Button></Link>}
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
                      title="Gelişiminizi takip edin"
                      description="Değişimi görmek için düzenli olarak ölçüm kaydedin."
                      action={<Link to="/student/progress"><Button size="sm">Ölçüm kaydet</Button></Link>}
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
