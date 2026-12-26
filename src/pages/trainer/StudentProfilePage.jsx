import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Check,
  LayoutDashboard,
  Dumbbell,
  Apple,
  LineChart,
  StickyNote,
  MessageSquare,
  Pencil,
  Trash2,
  Mail,
  Phone,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useQuery } from '../../hooks/useQuery.js';
import { deleteStudent, getStudent, setStudentStatus } from '../../services/studentService.js';
import { STUDENT_STATUSES } from '../../constants.js';
import {
  Avatar,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Menu,
  QueryBoundary,
  StatusBadge,
  Tabs,
} from '../../components/ui/index.js';
import { StudentFormModal } from '../../components/features/students/StudentFormModal.jsx';
import { ProgressSection } from '../../components/features/progress/ProgressSection.jsx';
import { NotesPanel } from '../../components/features/notes/NotesPanel.jsx';
import { StudentOverviewTab } from './profile/StudentOverviewTab.jsx';
import { StudentWorkoutsTab } from './profile/StudentWorkoutsTab.jsx';
import { StudentNutritionTab } from './profile/StudentNutritionTab.jsx';
import { formatDate } from '../../utils/date.js';
import { formatWeight } from '../../utils/format.js';

const TABS = [
  { value: 'overview', label: 'Genel', icon: LayoutDashboard },
  { value: 'workouts', label: 'Antrenman', icon: Dumbbell },
  { value: 'nutrition', label: 'Beslenme', icon: Apple },
  { value: 'progress', label: 'Gelişim', icon: LineChart },
  { value: 'notes', label: 'Notlar', icon: StickyNote },
];

export default function StudentProfilePage() {
  const { studentId } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') || 'overview';
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const query = useQuery(() => getStudent(studentId), [studentId]);

  return (
    <QueryBoundary query={query}>
      {(student) => {
        if (!student || student.trainerId !== user.id) {
          return (
            <Card>
              <EmptyState
                icon={Users}
                title="Öğrenci bulunamadı"
                description="Bu öğrenci mevcut değil veya size atanmamış."
                action={<Button to="/trainer/students">Öğrencilere dön</Button>}
              />
            </Card>
          );
        }
        return (
          <>
            <div className="stack-sm">
              <Link to="/trainer/students" className="back-link" style={{ alignSelf: 'flex-start' }}>
                <ArrowLeft size={18} /> Tüm öğrenciler
              </Link>
              <div className="profile-head">
                <Avatar name={student.name} src={student.avatar} size={64} />
                <div className="grow">
                  <div className="row wrap" style={{ gap: 10 }}>
                    <h1>{student.name}</h1>
                    <StatusBadge status={student.status} />
                  </div>
                  <p className="muted">{student.goal ? `Hedef: ${student.goal}` : 'Hedef belirlenmemiş'}</p>
                </div>
                <div className="page-header__actions">
                  <Button to={`/trainer/messages?with=${student.userId}`} icon={MessageSquare}>Mesaj</Button>
                  <Button variant="secondary" icon={Pencil} onClick={() => setEditing(true)}>Düzenle</Button>
                  <Menu
                    items={[
                      { heading: 'Durum' },
                      ...STUDENT_STATUSES.map((s) => ({
                        label: s.label,
                        icon: s.value === student.status ? Check : undefined,
                        checked: s.value === student.status,
                        onClick: async () => {
                          if (s.value === student.status) return;
                          await setStudentStatus(student.id, s.value);
                          toast.success(`Durum güncellendi: ${s.label}.`);
                        },
                      })),
                      { label: 'Öğrenciyi sil', icon: Trash2, danger: true, onClick: () => setDeleting(true) },
                    ]}
                  />
                </div>
              </div>
              <div className="profile-head__contact">
                <a href={`mailto:${student.email}`}><Mail size={16} /> {student.email}</a>
                {student.phone && <a href={`tel:${student.phone.replace(/\s/g, '')}`}><Phone size={16} /> {student.phone}</a>}
                <span className="row" style={{ gap: 6 }}><CalendarDays size={16} /> Kayıt: {formatDate(student.joinedAt)}</span>
              </div>
            </div>

            <dl className="facts">
              <div><dt>Yaş</dt><dd>{student.age ?? '—'}</dd></div>
              <div><dt>Boy</dt><dd>{student.height ? `${student.height} cm` : '—'}</dd></div>
              <div><dt>Kilo</dt><dd>{formatWeight(student.currentWeight)}</dd></div>
            </dl>

            <Tabs tabs={TABS} value={tab} onChange={(t) => setParams({ tab: t }, { replace: true })} />

            {tab === 'overview' && <StudentOverviewTab student={student} onNavigate={(t) => setParams({ tab: t })} />}
            {tab === 'workouts' && <StudentWorkoutsTab student={student} />}
            {tab === 'nutrition' && <StudentNutritionTab student={student} />}
            {tab === 'progress' && <ProgressSection studentId={student.id} initialView={params.get('view') || undefined} />}
            {tab === 'notes' && (
              <Card>
                <div className="card__body">
                  <NotesPanel trainerId={user.id} studentId={student.id} />
                </div>
              </Card>
            )}

            <StudentFormModal open={editing} onClose={() => setEditing(false)} student={student} />
            <ConfirmDialog
              open={deleting}
              title={`${student.name} silinsin mi?`}
              message="Öğrenci hesabı; tüm programlar, beslenme planları, ölçümler, notlar ve mesajlarla birlikte kalıcı olarak silinir."
              confirmLabel="Öğrenciyi sil"
              onClose={() => setDeleting(false)}
              onConfirm={async () => {
                await deleteStudent(student.id);
                toast.success(`${student.name} silindi.`);
                navigate('/trainer/students');
              }}
            />
          </>
        );
      }}
    </QueryBoundary>
  );
}
