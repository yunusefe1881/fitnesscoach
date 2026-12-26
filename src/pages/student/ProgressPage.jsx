import { useCurrentStudent } from '../../hooks/useCurrentStudent.js';
import { PageHeader, QueryBoundary } from '../../components/ui/index.js';
import { ProgressSection } from '../../components/features/progress/ProgressSection.jsx';

export default function ProgressPage() {
  const student = useCurrentStudent();
  return (
    <>
      <PageHeader title="Gelişim" description="Vücut ölçülerinizi kaydedin ve zaman içindeki gelişiminizi takip edin." />
      <QueryBoundary query={student}>{(s) => s && <ProgressSection studentId={s.id} loggedByStudent />}</QueryBoundary>
    </>
  );
}
