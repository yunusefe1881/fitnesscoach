import { useCurrentStudent } from '../../hooks/useCurrentStudent.js';
import { PageHeader, QueryBoundary } from '../../components/ui/index.js';
import { ProgressSection } from '../../components/features/progress/ProgressSection.jsx';

export default function ProgressPage() {
  const student = useCurrentStudent();
  return (
    <>
      <PageHeader title="Gelişim" />
      <QueryBoundary query={student}>{(s) => s && <ProgressSection studentId={s.id} loggedByStudent />}</QueryBoundary>
    </>
  );
}
