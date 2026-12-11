import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  CheckCircle2,
  MessageSquare,
  AlertTriangle,
  UserPlus,
  Activity,
  Dumbbell,
  Ruler,
  ClipboardList,
  Apple,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useQuery } from '../../hooks/useQuery.js';
import { getTrainerDashboard } from '../../services/dashboardService.js';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  PageHeader,
  QueryBoundary,
  StatCard,
  StatusBadge,
} from '../../components/ui/index.js';
import { StudentFormModal } from '../../components/features/students/StudentFormModal.jsx';
import { formatDate, relativeTime } from '../../utils/date.js';
import { formatWeight } from '../../utils/format.js';

const ACTIVITY_ICONS = {
  workout_completed: { icon: Dumbbell, color: 'var(--accent)' },
  measurement_added: { icon: Ruler, color: 'var(--info)' },
  student_added: { icon: UserPlus, color: 'var(--orange)' },
  program_assigned: { icon: ClipboardList, color: 'var(--text-2)' },
  nutrition_assigned: { icon: Apple, color: 'var(--text-2)' },
};

export default function TrainerDashboard() {
  const { user } = useAuth();
  const query = useQuery(() => getTrainerDashboard(user.id), [user.id]);
  const [adding, setAdding] = useState(false);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <>
      <PageHeader
        title={`${greeting}, ${user.name.split(' ')[0]}`}
        description="Here is what is happening with your students today."
        actions={
          <Button icon={UserPlus} onClick={() => setAdding(true)}>
            Add student
          </Button>
        }
      />
      <QueryBoundary query={query}>
        {(d) => (
          <>
            <div className="grid grid-4">
              <StatCard label="Total students" value={d.totalStudents} icon={Users} meta={`${d.totalStudents - d.activeStudents} paused or inactive`} />
              <StatCard label="Active students" value={d.activeStudents} icon={UserCheck} tone="info" meta={`${d.totalStudents ? Math.round((d.activeStudents / d.totalStudents) * 100) : 0}% of roster`} />
              <StatCard label="Workouts completed today" value={d.completedToday} icon={CheckCircle2} meta="Full sessions finished" />
              <StatCard label="Unread messages" value={d.unreadCount} icon={MessageSquare} tone="orange" meta={d.unreadCount ? 'Waiting for your reply' : 'All caught up'} />
            </div>

            <div className="grid grid-main-side">
              <Card flush>
                <CardHeader
                  title="Needs attention"
                  subtitle="Active students behind on this week's program"
                  icon={AlertTriangle}
                  action={<Badge tone={d.behind.length ? 'warning' : 'success'}>{d.behind.length}</Badge>}
                />
                <div className="card__body">
                  {d.behind.length ? (
                    <div className="list">
                      {d.behind.map(({ student, reason, completed, due }) => (
                        <Link key={student.id} to={`/trainer/students/${student.id}`} className="list-item">
                          <Avatar name={student.name} src={student.avatar} size={38} />
                          <div className="grow">
                            <div className="list-item__title truncate">{student.name}</div>
                            <div className="list-item__meta">{reason}</div>
                          </div>
                          {due > 0 && (
                            <span className="text-sm nums muted" title="Completed / due so far this week">
                              {completed}/{due}
                            </span>
                          )}
                          <ChevronRight size={16} className="subtle" />
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <EmptyState icon={CheckCircle2} compact title="Everyone is on track" description="No active student is behind on their program this week." />
                  )}
                </div>
              </Card>

              <Card flush>
                <CardHeader
                  title="Latest messages"
                  subtitle={d.unreadCount ? `${d.unreadCount} unread` : 'All read'}
                  icon={MessageSquare}
                  action={<Link to="/trainer/messages"><Button variant="ghost" size="sm">Open inbox</Button></Link>}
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
                          {!m.readAt && <span className="nav-link__badge" style={{ minWidth: 8, height: 8, padding: 0 }} aria-label="Unread" />}
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <EmptyState icon={MessageSquare} compact title="No messages yet" />
                  )}
                </div>
              </Card>
            </div>

            <div className="grid grid-main-side">
              <Card flush>
                <CardHeader
                  title="Recently added students"
                  icon={Users}
                  action={<Link to="/trainer/students"><Button variant="ghost" size="sm">View all</Button></Link>}
                />
                <div className="card__body">
                  {d.recentStudents.length ? (
                    <div className="table-wrap">
                      <table className="table table--clickable">
                        <thead>
                          <tr>
                            <th>Student</th>
                            <th>Goal</th>
                            <th>Weight</th>
                            <th>Joined</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {d.recentStudents.map((s) => (
                            <tr key={s.id}>
                              <td>
                                <Link to={`/trainer/students/${s.id}`} className="row" style={{ gap: 10 }}>
                                  <Avatar name={s.name} src={s.avatar} size={30} />
                                  <span style={{ fontWeight: 600 }}>{s.name}</span>
                                </Link>
                              </td>
                              <td className="muted">{s.goal || '—'}</td>
                              <td>{formatWeight(s.currentWeight)}</td>
                              <td className="muted">{formatDate(s.joinedAt)}</td>
                              <td>
                                <StatusBadge status={s.status} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <EmptyState
                      icon={Users}
                      compact
                      title="No students yet"
                      description="Add your first student to start building programs."
                      action={<Button size="sm" icon={UserPlus} onClick={() => setAdding(true)}>Add student</Button>}
                    />
                  )}
                </div>
              </Card>

              <Card flush>
                <CardHeader title="Recent activity" icon={Activity} />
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
                    <EmptyState icon={Activity} compact title="No activity yet" />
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
