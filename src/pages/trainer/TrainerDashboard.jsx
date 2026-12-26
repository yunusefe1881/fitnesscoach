import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, CheckCircle2, MessageSquare, AlertTriangle, UserPlus, Activity, Dumbbell, Ruler, ClipboardList, Apple, ClipboardCheck, MessageSquareText } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useQuery } from '../../hooks/useQuery.js';
import { getTrainerDashboard } from '../../services/dashboardService.js';
import {
  Avatar,
  Button,
  Card,
  CardHeader,
  EmptyState,
  PageHeader,
  QueryBoundary,
  StatusBadge,
} from '../../components/ui/index.js';
import { StudentFormModal } from '../../components/features/students/StudentFormModal.jsx';
import { effortLabel } from '../../constants.js';
import { greeting, relativeTime } from '../../utils/date.js';

const ACTIVITY_ICONS = {
  workout_completed: { icon: Dumbbell, color: 'var(--accent)' },
  measurement_added: { icon: Ruler, color: 'var(--info)' },
  student_added: { icon: UserPlus, color: 'var(--orange)' },
  program_assigned: { icon: ClipboardList, color: 'var(--text-2)' },
  workout_feedback: { icon: MessageSquareText, color: 'var(--accent)' },
  checkin: { icon: ClipboardCheck, color: 'var(--info)' },
  nutrition_assigned: { icon: Apple, color: 'var(--text-2)' },
};

export default function TrainerDashboard() {
  const { user } = useAuth();
  const query = useQuery(() => getTrainerDashboard(user.id), [user.id]);
  const [adding, setAdding] = useState(false);

  return (
    <>
      <PageHeader
        title={`${greeting()}, ${user.name.split(' ')[0]}`}
        actions={
          <Button icon={UserPlus} onClick={() => setAdding(true)}>
            Öğrenci ekle
          </Button>
        }
      />
      <QueryBoundary query={query}>
        {(d) => (
          <>
            <dl className="facts">
              <div><dt>Öğrenci</dt><dd>{d.totalStudents}</dd></div>
              <div><dt>Aktif</dt><dd>{d.activeStudents}</dd></div>
              <div><dt>Bugün biten</dt><dd>{d.completedToday}</dd></div>
              <div><dt>Okunmamış</dt><dd>{d.unreadCount}</dd></div>
            </dl>

            <div className="grid grid-main-side">
              <Card flush>
                <CardHeader
                  title="İlgi bekleyenler"
                  subtitle={d.behind.length ? `Programının gerisinde kalan ${d.behind.length} öğrenci` : undefined}
                  icon={AlertTriangle}
                />
                <div className="card__body">
                  {d.behind.length ? (
                    d.behind.map(({ student, reason, completed, due }) => (
                      <div key={student.id} className="attention">
                        <Link to={`/trainer/students/${student.id}`} className="attention__who">
                          <Avatar name={student.name} src={student.avatar} size={44} />
                          <div className="grow">
                            <div className="list-item__title truncate">{student.name}</div>
                            <div className="text-sm text-warning">
                              {reason}
                              {due > 0 && ` (${completed}/${due} tamamlandı)`}
                            </div>
                          </div>
                        </Link>
                        <div className="attention__actions">
                          <Button to={`/trainer/messages?with=${student.userId}`} variant="secondary" size="sm" icon={MessageSquare}>
                            Mesaj
                          </Button>
                          {!student.activeProgramName && (
                            <Button to={`/trainer/students/${student.id}/programs/new`} size="sm" icon={ClipboardList}>
                              Program oluştur
                            </Button>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <EmptyState icon={CheckCircle2} compact title="Herkes yolunda" description="Bu hafta programının gerisinde kalan aktif öğrenci yok." />
                  )}
                </div>
              </Card>

              <Card flush>
                <CardHeader
                  title="Son mesajlar"
                  subtitle={d.unreadCount ? `${d.unreadCount} okunmamış` : 'Tümü okundu'}
                  icon={MessageSquare}
                  action={<Button to="/trainer/messages" variant="ghost" size="sm">Mesajları aç</Button>}
                />
                <div className="card__body">
                  {d.recentMessages.length ? (
                    <div className="list">
                      {d.recentMessages.map((m) => (
                        <Link key={m.id} to={`/trainer/messages?with=${m.senderId}`} className="list-item">
                          <Avatar name={m.sender?.name} src={m.sender?.avatar} size={34} />
                          <div className="grow">
                            <div className="row-between">
                              <span className="list-item__title truncate" style={{ fontWeight: m.readAt ? 500 : 700 }}>{m.sender?.name}</span>
                              <span className="text-xs subtle">{relativeTime(m.createdAt)}</span>
                            </div>
                            <div className="list-item__meta truncate" style={{ color: m.readAt ? undefined : 'var(--text-1)' }}>{m.content}</div>
                          </div>
                          {!m.readAt && <span className="nav-badge" style={{ minWidth: 10, height: 10, padding: 0 }}><span className="sr-only">Okunmadı</span></span>}
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <EmptyState icon={MessageSquare} compact title="Henüz mesaj yok" />
                  )}
                </div>
              </Card>
            </div>

            {d.reports.length > 0 && (
              <Card flush>
                <CardHeader title="Öğrencilerden gelenler" subtitle="Son 7 günün geri bildirimleri ve durum formları" icon={MessageSquareText} />
                <div className="card__body">
                  <div className="list">
                    {d.reports.map((r) => (
                      <Link key={r.id} to={`/trainer/students/${r.studentId}?tab=progress&view=${r.kind === 'checkin' ? 'wellbeing' : 'workouts'}`} className="list-item">
                        <Avatar name={r.student.name} src={r.student.avatar} size={40} />
                        <div className="grow">
                          <div className="row-between">
                            <span className="list-item__title truncate">{r.student.name}</span>
                            <span className="text-xs subtle">{relativeTime(r.updatedAt)}</span>
                          </div>
                          <div className="text-sm">
                            {r.kind === 'checkin' ? 'Haftalık durum' : `${r.dayName}: ${effortLabel(r.effort).toLocaleLowerCase('tr-TR')}`}
                            {r.warnings?.length > 0 && <span className="text-warning"> ({r.warnings.join(', ')})</span>}
                          </div>
                          {r.note && <div className="text-sm muted truncate">{r.note}</div>}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </Card>
            )}

            <div className="grid grid-main-side">
              <Card flush>
                <CardHeader
                  title="Son eklenen öğrenciler"
                  icon={Users}
                  action={<Button to="/trainer/students" variant="ghost" size="sm">Tümünü gör</Button>}
                />
                <div className="card__body">
                  {d.recentStudents.length ? (
                    <div className="list">
                      {d.recentStudents.map((s) => (
                        <Link key={s.id} to={`/trainer/students/${s.id}`} className="list-item">
                          <Avatar name={s.name} src={s.avatar} size={40} />
                          <div className="grow">
                            <div className="list-item__title truncate">{s.name}</div>
                            <div className="list-item__meta truncate">{s.goal || 'Hedef belirlenmemiş'}</div>
                          </div>
                          <StatusBadge status={s.status} />
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      icon={Users}
                      compact
                      title="Henüz öğrenci yok"
                      description="Program oluşturmaya başlamak için ilk öğrencinizi ekleyin."
                      action={<Button size="sm" icon={UserPlus} onClick={() => setAdding(true)}>Öğrenci ekle</Button>}
                    />
                  )}
                </div>
              </Card>

              <Card flush>
                <CardHeader title="Son etkinlikler" icon={Activity} />
                <div className="card__body">
                  {d.activities.length ? (
                    d.activities.map((a) => {
                      const meta = ACTIVITY_ICONS[a.type] || { icon: Activity, color: 'var(--text-2)' };
                      const Icon = meta.icon;
                      return (
                        <div key={a.id} className="activity-item">
                          <span className="activity-item__icon" style={{ color: meta.color }}>
                            <Icon size={16} />
                          </span>
                          <div className="grow">
                            <div className="text-sm">{a.text}</div>
                            <div className="text-xs subtle">{relativeTime(a.createdAt)}</div>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <EmptyState icon={Activity} compact title="Henüz etkinlik yok" />
                  )}
                </div>
              </Card>
            </div>
          </>
        )}
      </QueryBoundary>
      <StudentFormModal open={adding} onClose={() => setAdding(false)} />
    </>
  );
}
