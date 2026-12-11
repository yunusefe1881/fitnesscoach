import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import AppLayout from './components/layout/AppLayout.jsx';
import { Loader } from './components/ui/index.js';
import LoginPage from './pages/auth/LoginPage.jsx';
import TrainerDashboard from './pages/trainer/TrainerDashboard.jsx';
import StudentsPage from './pages/trainer/StudentsPage.jsx';
import StudentProfilePage from './pages/trainer/StudentProfilePage.jsx';
import ProgramBuilderPage from './pages/trainer/ProgramBuilderPage.jsx';
import NutritionBuilderPage from './pages/trainer/NutritionBuilderPage.jsx';
import StudentDashboard from './pages/student/StudentDashboard.jsx';
import WorkoutsPage from './pages/student/WorkoutsPage.jsx';
import NutritionPage from './pages/student/NutritionPage.jsx';
import ProgressPage from './pages/student/ProgressPage.jsx';
import MessagesPage from './pages/shared/MessagesPage.jsx';
import SettingsPage from './pages/shared/SettingsPage.jsx';
import NotFoundPage from './pages/shared/NotFoundPage.jsx';

function RequireRole({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={`/${user.role}`} replace />;
  return children;
}

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  return <Navigate to={user ? `/${user.role}` : '/login'} replace />;
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/trainer"
            element={
              <RequireRole role="trainer">
                <AppLayout />
              </RequireRole>
            }
          >
            <Route index element={<TrainerDashboard />} />
            <Route path="students" element={<StudentsPage />} />
            <Route path="students/:studentId" element={<StudentProfilePage />} />
            <Route path="students/:studentId/programs/new" element={<ProgramBuilderPage />} />
            <Route path="students/:studentId/programs/:programId" element={<ProgramBuilderPage />} />
            <Route path="students/:studentId/nutrition/new" element={<NutritionBuilderPage />} />
            <Route path="students/:studentId/nutrition/:planId" element={<NutritionBuilderPage />} />
            <Route path="messages" element={<MessagesPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          <Route
            path="/student"
            element={
              <RequireRole role="student">
                <AppLayout />
              </RequireRole>
            }
          >
            <Route index element={<StudentDashboard />} />
            <Route path="workouts" element={<WorkoutsPage />} />
            <Route path="nutrition" element={<NutritionPage />} />
            <Route path="progress" element={<ProgressPage />} />
            <Route path="messages" element={<MessagesPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage standalone />} />
        </Routes>
      </AuthProvider>
    </ToastProvider>
  );
}
