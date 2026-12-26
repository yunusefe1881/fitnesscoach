import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, UserPlus, Users, LayoutGrid, List, Dumbbell, CalendarDays } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useQuery } from '../../hooks/useQuery.js';
import { listStudents } from '../../services/studentService.js';
import { STUDENT_STATUSES } from '../../constants.js';
import { Avatar, Button, Card, EmptyState, PageHeader, QueryBoundary, Segmented, StatusBadge } from '../../components/ui/index.js';
import { StudentFormModal } from '../../components/features/students/StudentFormModal.jsx';
import { formatDate } from '../../utils/date.js';
import { formatWeight } from '../../utils/format.js';

function StudentCard({ student }) {
  return (
    <Link to={`/trainer/students/${student.id}`}>
      <Card interactive className="student-card" as="article">
        <div className="row">
          <Avatar name={student.name} src={student.avatar} size={48} />
          <div className="grow">
            <div className="truncate" style={{ fontWeight: 650, fontSize: 15 }}>{student.name}</div>
            <div className="text-sm subtle truncate">{student.goal || 'Hedef belirlenmemiş'}</div>
          </div>
          <StatusBadge status={student.status} />
        </div>
        <div className="student-card__stats">
          <div className="kv">
            <span className="kv__label">Yaş</span>
            <span className="kv__value">{student.age ?? '—'}</span>
          </div>
          <div className="kv">
            <span className="kv__label">Boy</span>
            <span className="kv__value">{student.height ? `${student.height} cm` : '—'}</span>
          </div>
          <div className="kv">
            <span className="kv__label">Kilo</span>
            <span className="kv__value">{formatWeight(student.currentWeight)}</span>
          </div>
        </div>
        <div className="stack-sm text-sm muted" style={{ marginTop: 'auto' }}>
          <span className="row" style={{ gap: 8 }}>
            <Dumbbell size={14} />
            <span className="truncate">{student.activeProgramName || 'Aktif program yok'}</span>
          </span>
          <span className="row" style={{ gap: 8 }}>
            <CalendarDays size={14} /> Katılım: {formatDate(student.joinedAt)}
          </span>
        </div>
      </Card>
    </Link>
  );
}

function StudentTable({ students }) {
  const navigate = useNavigate();
  return (
    <Card>
      <div className="table-wrap">
        <table className="table table--clickable">
          <thead>
            <tr>
              <th>Öğrenci</th>
              <th>Yaş</th>
              <th>Boy</th>
              <th>Mevcut kilo</th>
              <th>Program</th>
              <th>Kayıt tarihi</th>
              <th>Durum</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.id} onClick={() => navigate(`/trainer/students/${s.id}`)}>
                <td>
                  <div className="row" style={{ gap: 10 }}>
                    <Avatar name={s.name} src={s.avatar} size={32} />
                    <div>
                      <div style={{ fontWeight: 600 }}>{s.name}</div>
                      <div className="text-xs subtle">{s.email}</div>
                    </div>
                  </div>
                </td>
                <td>{s.age ?? '—'}</td>
                <td>{s.height ? `${s.height} cm` : '—'}</td>
                <td>{formatWeight(s.currentWeight)}</td>
                <td className="muted">{s.activeProgramName || '—'}</td>
                <td className="muted">{formatDate(s.joinedAt)}</td>
                <td>
                  <StatusBadge status={s.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export default function StudentsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('name');
  const [view, setView] = useState('grid');
  const [adding, setAdding] = useState(false);
  const query = useQuery(() => listStudents(user.id, { search, status, sort }), [user.id, search, status, sort]);

  return (
    <>
      <PageHeader
        title="Öğrenciler"
        description="Öğrencilerinizi, programlarını ve gelişimlerini yönetin."
        actions={<Button icon={UserPlus} onClick={() => setAdding(true)}>Öğrenci ekle</Button>}
      />

      <div className="toolbar">
        <div className="input-icon">
          <Search size={16} />
          <input className="input" placeholder="Ad, e-posta veya hedefe göre ara…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Öğrencilerde ara" />
        </div>
        <select className="select" style={{ width: 160 }} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Duruma göre filtrele">
          <option value="all">Tüm durumlar</option>
          {STUDENT_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
        <select className="select" style={{ width: 150 }} value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sırala">
          <option value="name">Ada göre (A–Z)</option>
          <option value="newest">Önce en yeni</option>
          <option value="oldest">Önce en eski</option>
        </select>
        <Segmented
          value={view}
          onChange={setView}
          options={[
            { value: 'grid', label: '', icon: LayoutGrid },
            { value: 'table', label: '', icon: List },
          ]}
        />
      </div>

      <QueryBoundary query={query}>
        {(students) =>
          students.length === 0 ? (
            <Card>
              {search || status !== 'all' ? (
                <EmptyState icon={Search} title="Eşleşen öğrenci yok" description="Farklı bir arama terimi veya filtre deneyin." action={<Button variant="secondary" onClick={() => { setSearch(''); setStatus('all'); }}>Filtreleri temizle</Button>} />
              ) : (
                <EmptyState icon={Users} title="Henüz öğrenci yok" description="Program oluşturmaya ve gelişimi takip etmeye başlamak için ilk öğrencinizi ekleyin." action={<Button icon={UserPlus} onClick={() => setAdding(true)}>Öğrenci ekle</Button>} />
              )}
            </Card>
          ) : (
            <>
              <span className="text-sm subtle">{students.length} öğrenci</span>
              {view === 'grid' ? (
                <div className="grid grid-3">
                  {students.map((s) => (
                    <StudentCard key={s.id} student={s} />
                  ))}
                </div>
              ) : (
                <StudentTable students={students} />
              )}
            </>
          )
        }
      </QueryBoundary>

      <StudentFormModal open={adding} onClose={() => setAdding(false)} onSaved={(s) => navigate(`/trainer/students/${s.id}`)} />
    </>
  );
}
