import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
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
  Target,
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
  PageHeader,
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
  { value: 'overview', label: 'Genel bakış', icon: LayoutDashboard },
  { value: 'workouts', label: 'Antrenmanlar', icon: Dumbbell },
  { value: 'nutrition', label: 'Beslenme', icon: Apple },
  { value: 'progress', label: 'Gelişim', icon: LineChart },
  { value: 'notes', label: 'Özel notlar', icon: StickyNote },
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
                action={<Link to="/trainer/students"><Button>Öğrencilere dön</Button></Link>}
              />
            </Card>
          );
        }
        return (
          <>
            <PageHeader backTo="/trainer/students" backLabel="Tüm öğrenciler" title="Öğrenci profili" />

            <Card className="profile-hero">
              <Avatar name={student.name} src={student.avatar} size={76} />
              <div className="stack-sm" style={{ minWidth: 0 }}>
                <div className="row wrap" style={{ gap: 10 }}>
                  <h2 style={{ fontSize: 22 }}>{student.name}</h2>
                  <StatusBadge status={student.status} />
                </div>
                <div className="row wrap text-sm muted" style={{ gap: 16 }}>
                  <span className="row" style={{ gap: 6 }}><Mail size={14} /> {student.email}</span>
                  {student.phone && <span className="row" style={{ gap: 6 }}><Phone size={14} /> {student.phone}</span>}
                  {student.goal && <span className="row" style={{ gap: 6 }}><Target size={14} /> {student.goal}</span>}
                </div>
                <div className="row wrap" style={{ gap: 8, marginTop: 4 }}>
                  <Link to={`/trainer/messages?with=${student.userId}`}>
                    <Button size="sm" variant="secondary" icon={MessageSquare}>Mesaj gönder</Button>
                  </Link>
                  <Button size="sm" variant="secondary" icon={Pencil} onClick={() => setEditing(true)}>Düzenle</Button>
                  <select
                    className="select input-sm"
                    style={{ width: 130, height: 32 }}
                    value={student.status}
                    aria-label="Durumu değiştir"
                    onChange={async (e) => {
                      await setStudentStatus(student.id, e.target.value);
                      toast.success(`Durum güncellendi: ${STUDENT_STATUSES.find((s) => s.value === e.target.value).label}.`);
                    }}
                  >
                    {STUDENT_STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                  <Button size="sm" variant="danger" icon={Trash2} onClick={() => setDeleting(true)}>Sil</Button>
                </div>
              </div>
              <div className="profile-hero__stats">
                <div className="kv"><span className="kv__label">Yaş</span><span className="kv__value">{student.age ?? '—'}</span></div>
                <div className="kv"><span className="kv__label">Boy</span><span className="kv__value">{student.height ? `${student.height} cm` : '—'}</span></div>
                <div className="kv"><span className="kv__label">Kilo</span><span className="kv__value">{formatWeight(student.currentWeight)}</span></div>
                <div className="kv"><span className="kv__label">Kayıt tarihi</span><span className="kv__value">{formatDate(student.joinedAt)}</span></div>
              </div>
            </Card>

            <Tabs tabs={TABS} value={tab} onChange={(t) => setParams({ tab: t }, { replace: true })} />

            {tab === 'overview' && <StudentOverviewTab student={student} onNavigate={(t) => setParams({ tab: t })} />}
            {tab === 'workouts' && <StudentWorkoutsTab student={student} />}
            {tab === 'nutrition' && <StudentNutritionTab student={student} />}
            {tab === 'progress' && <ProgressSection studentId={student.id} />}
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
