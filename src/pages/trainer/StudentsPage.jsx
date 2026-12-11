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
import { formatWeight, pluralize } from '../../utils/format.js';

function StudentCard({ student }) {
  return (
    <Link to={`/trainer/students/${student.id}`}>
      <Card interactive className="student-card" as="article">
        <div className="row">
          <Avatar name={student.name} src={student.avatar} size={48} />
          <div className="grow">
            <div className="truncate" style={{ fontWeight: 650, fontSize: 15 }}>{student.name}</div>
            <div className="text-sm subtle truncate">{student.goal || 'No goal set'}</div>
          </div>
          <StatusBadge status={student.status} />
        </div>
        <div className="student-card__stats">
          <div className="kv">
            <span className="kv__label">Age</span>
            <span className="kv__value">{student.age ?? '—'}</span>
          </div>
          <div className="kv">
            <span className="kv__label">Height</span>
            <span className="kv__value">{student.height ? `${student.height} cm` : '—'}</span>
          </div>
          <div className="kv">
            <span className="kv__label">Weight</span>
            <span className="kv__value">{formatWeight(student.currentWeight)}</span>
          </div>
        </div>
        <div className="stack-sm text-sm muted" style={{ marginTop: 'auto' }}>
          <span className="row" style={{ gap: 8 }}>
            <Dumbbell size={14} />
            <span className="truncate">{student.activeProgramName || 'No active program'}</span>
          </span>
          <span className="row" style={{ gap: 8 }}>
            <CalendarDays size={14} /> Joined {formatDate(student.joinedAt)}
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
              <th>Student</th>
              <th>Age</th>
              <th>Height</th>
              <th>Current weight</th>
              <th>Program</th>
              <th>Registered</th>
              <th>Status</th>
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
        title="Students"
        description="Manage your students, their programs and progress."
        actions={<Button icon={UserPlus} onClick={() => setAdding(true)}>Add student</Button>}
      />

      <div className="toolbar">
        <div className="input-icon">
          <Search size={16} />
          <input className="input" placeholder="Search by name, email or goal…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search students" />
        </div>
        <select className="select" style={{ width: 160 }} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="all">All statuses</option>
          {STUDENT_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
        <select className="select" style={{ width: 150 }} value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          <option value="name">Name A–Z</option>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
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
                <EmptyState icon={Search} title="No matching students" description="Try a different search term or filter." action={<Button variant="secondary" onClick={() => { setSearch(''); setStatus('all'); }}>Clear filters</Button>} />
              ) : (
                <EmptyState icon={Users} title="No students yet" description="Add your first student to start creating programs and tracking progress." action={<Button icon={UserPlus} onClick={() => setAdding(true)}>Add student</Button>} />
              )}
            </Card>
          ) : (
            <>
              <span className="text-sm subtle">{pluralize(students.length, 'student')}</span>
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
