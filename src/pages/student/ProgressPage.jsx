import { useCurrentStudent } from '../../hooks/useCurrentStudent.js';
import { PageHeader, QueryBoundary } from '../../components/ui/index.js';
import { ProgressSection } from '../../components/features/progress/ProgressSection.jsx';

export default function ProgressPage() {
  const student = useCurrentStudent();
  return (
    <>
      <PageHeader title="Progress" description="Log your body measurements and follow your progress over time." />
      <QueryBoundary query={student}>{(s) => s && <ProgressSection studentId={s.id} loggedByStudent />}</QueryBoundary>
    </>
  );
}
