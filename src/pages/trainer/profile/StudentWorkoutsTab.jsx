import { useState } from 'react';
import { Plus, Pencil, Trash2, Power, ClipboardList, CalendarRange, Copy, LayoutTemplate } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext.jsx';
import { useToast } from '../../../context/ToastContext.jsx';
import { useQuery } from '../../../hooks/useQuery.js';
import { activateProgram, deleteProgram, getPrograms, getWeekOverview, getWorkoutForDate, saveProgram } from '../../../services/workoutService.js';
import { saveAsTemplate } from '../../../services/templateService.js';
import { Badge, Button, Card, CardBody, CardHeader, ConfirmDialog, EmptyState, Menu, QueryBoundary } from '../../../components/ui/index.js';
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
      <CardHeader title="Bu haftaki tamamlama" subtitle="Tamamlanan egzersizleri görmek için bir gün seçin" icon={CalendarRange} />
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
        name: `${program.name} (kopya)`,
        isActive: false,
        trainerId: user.id,
        days: program.days.map((d) => ({ ...d, id: undefined, exercises: d.exercises.map((e) => ({ ...e, id: undefined })) })),
      });
      toast.success('Program kopyalandı.');
    } catch (err) {
      toast.error(err);
    }
  };

  const storeTemplate = async (program) => {
    try {
      const { updated } = await saveAsTemplate(user.id, program);
      toast.success(updated ? `“${program.name}” şablonu güncellendi.` : `“${program.name}” şablon olarak kaydedildi. Yeni program eklerken kullanabilirsiniz.`);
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
                title="Antrenman programları"
                subtitle="Aynı anda yalnızca bir program aktif olabilir"
                icon={ClipboardList}
                action={<Button to={`${base}/new`} size="sm" icon={Plus}>Yeni program</Button>}
              />
              <div className="card__body">
                {programs.length ? (
                  <div className="list">
                    {programs.map((p) => (
                      <div key={p.id} className="list-item wrap">
                        <div className="grow">
                          <div className="row" style={{ gap: 8 }}>
                            <span className="list-item__title">{p.name}</span>
                            {p.isActive ? <Badge tone="success">Aktif</Badge> : <Badge>Pasif</Badge>}
                          </div>
                          <div className="list-item__meta">
                            Haftada {p.days.length} gün, {p.days.reduce((s, d) => s + d.exercises.length, 0)} egzersiz, güncelleme: {formatDate(p.updatedAt)}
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
                                toast.success(`“${p.name}” artık aktif.`);
                              }}
                            >
                              Etkinleştir
                            </Button>
                          )}
                          <Button to={`${base}/${p.id}`} size="sm" variant="secondary" icon={Pencil}>Düzenle</Button>
                          <Menu
                            items={[
                              { label: 'Şablon olarak kaydet', icon: LayoutTemplate, onClick: () => storeTemplate(p) },
                              { label: 'Kopyala', icon: Copy, onClick: () => duplicate(p) },
                              { label: 'Programı sil', icon: Trash2, danger: true, onClick: () => setDeleting(p) },
                            ]}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    icon={ClipboardList}
                    compact
                    title="Henüz program yok"
                    description={`${student.name.split(' ')[0]} için kişisel bir antrenman programı oluşturun.`}
                    action={<Button to={`${base}/new`} size="sm" icon={Plus}>Program oluştur</Button>}
                  />
                )}
              </div>
            </Card>

            {active && <WeekTracker studentId={student.id} program={active} />}

            {active && (
              <Card>
                <CardHeader title={active.name} subtitle="Aktif programın ayrıntıları" icon={ClipboardList} action={<Button to={`${base}/${active.id}`} size="sm" variant="secondary" icon={Pencil}>Düzenle</Button>} />
                <CardBody>
                  <ProgramView program={active} />
                </CardBody>
              </Card>
            )}

            <ConfirmDialog
              open={Boolean(deleting)}
              title="Program silinsin mi?"
              message={deleting ? `“${deleting.name}” silinecek. Tamamlanan antrenmanların geçmişi korunur.` : ''}
              onClose={() => setDeleting(null)}
              onConfirm={async () => {
                await deleteProgram(deleting.id);
                toast.success('Program silindi.');
              }}
            />
          </div>
        );
      }}
    </QueryBoundary>
  );
}
