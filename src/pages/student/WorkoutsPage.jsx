import { useState } from 'react';
import { CalendarRange, ClipboardList, History, ChevronLeft, ChevronRight } from 'lucide-react';
import { useQuery } from '../../hooks/useQuery.js';
import { useCurrentStudent } from '../../hooks/useCurrentStudent.js';
import { getActiveProgram, getWeekOverview, getWorkoutForDate, getWorkoutHistory } from '../../services/workoutService.js';
import { Button, Card, CardBody, CardHeader, PageHeader, ProgressRing, QueryBoundary, Tabs } from '../../components/ui/index.js';
import { WeekStrip } from '../../components/features/workouts/WeekStrip.jsx';
import { WorkoutDay } from '../../components/features/workouts/WorkoutDay.jsx';
import { ProgramView } from '../../components/features/workouts/ProgramView.jsx';
import { WorkoutHistory } from '../../components/features/workouts/WorkoutHistory.jsx';
import { addDays, formatShortDate, toISODate, todayISO, weekDates } from '../../utils/date.js';

function WorkoutTracker({ studentId }) {
  const [date, setDate] = useState(todayISO());
  const [weekRef, setWeekRef] = useState(todayISO());
  const query = useQuery(async () => {
    const program = await getActiveProgram(studentId);
    const [week, workout] = await Promise.all([getWeekOverview(studentId, weekRef, program), getWorkoutForDate(studentId, date, program)]);
    return { program, week, workout };
  }, [studentId, date, weekRef]);

  const shiftWeek = (dir) => {
    const next = toISODate(addDays(weekRef, dir * 7));
    setWeekRef(next);
    const dates = weekDates(next);
    setDate(dates.includes(todayISO()) ? todayISO() : dates[0]);
  };
  const dates = weekDates(weekRef);
  const isCurrentWeek = dates.includes(todayISO());

  return (
    <QueryBoundary query={query}>
      {({ program, week, workout }) => (
        <div className="stack" style={{ gap: 20 }}>
          {program && (
            <Card>
              <CardHeader
                title={isCurrentWeek ? 'Bu hafta' : `${formatShortDate(dates[0])} haftası`}
                subtitle={`${week.completed}/${week.scheduled} antrenman tamamlandı`}
                icon={CalendarRange}
                action={
                  <div className="row" style={{ gap: 4 }}>
                    <Button variant="ghost" size="sm" iconOnly icon={ChevronLeft} onClick={() => shiftWeek(-1)} aria-label="Önceki hafta" />
                    <Button variant="ghost" size="sm" onClick={() => { setWeekRef(todayISO()); setDate(todayISO()); }} disabled={isCurrentWeek}>Bugün</Button>
                    <Button variant="ghost" size="sm" iconOnly icon={ChevronRight} onClick={() => shiftWeek(1)} aria-label="Sonraki hafta" />
                    <ProgressRing value={week.percent} size={52} stroke={6} />
                  </div>
                }
              />
              <CardBody>
                <WeekStrip days={week.days} selectedDate={date} onSelect={setDate} />
              </CardBody>
            </Card>
          )}
          <Card>
            <CardBody>
              <WorkoutDay workout={workout} studentId={studentId} interactive />
            </CardBody>
          </Card>
        </div>
      )}
    </QueryBoundary>
  );
}

function ProgramTab({ studentId }) {
  const query = useQuery(() => getActiveProgram(studentId), [studentId]);
  return (
    <QueryBoundary query={query}>
      {(program) => (
        <Card>
          <CardHeader title={program ? program.name : 'Aktif program yok'} subtitle={program ? `Haftada ${program.days.length} antrenman günü` : 'Eğitmeniniz henüz bir program atamadı.'} icon={ClipboardList} />
          {program && (
            <CardBody>
              <ProgramView program={program} />
            </CardBody>
          )}
        </Card>
      )}
    </QueryBoundary>
  );
}

function HistoryTab({ studentId }) {
  const query = useQuery(() => getWorkoutHistory(studentId, 40), [studentId]);
  return (
    <Card>
      <CardHeader title="Antrenman geçmişi" subtitle="Tamamladığınız egzersiz, set, tekrar ve ağırlıklar" icon={History} />
      <CardBody>
        <QueryBoundary query={query}>{(history) => <WorkoutHistory history={history} />}</QueryBoundary>
      </CardBody>
    </Card>
  );
}

export default function WorkoutsPage() {
  const student = useCurrentStudent();
  const [tab, setTab] = useState('track');
  return (
    <>
      <PageHeader title="Antrenmanlar" description="Planınızı takip edin ve yaptığınız her egzersizi işaretleyin." />
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'track', label: 'Takip', icon: CalendarRange },
          { value: 'program', label: 'Programım', icon: ClipboardList },
          { value: 'history', label: 'Geçmiş', icon: History },
        ]}
      />
      <QueryBoundary query={student}>
        {(s) =>
          s && (
            <>
              {tab === 'track' && <WorkoutTracker studentId={s.id} />}
              {tab === 'program' && <ProgramTab studentId={s.id} />}
              {tab === 'history' && <HistoryTab studentId={s.id} />}
            </>
          )
        }
      </QueryBoundary>
    </>
  );
}
