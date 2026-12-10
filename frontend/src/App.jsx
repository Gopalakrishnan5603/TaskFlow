import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';

const Login = lazy(() => import('./pages/Login/Login'));
const Register = lazy(() => import('./pages/Register/Register'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword/ResetPassword'));
const Overview = lazy(() => import('./pages/Overview/Overview'));
const MyTasks = lazy(() => import('./pages/MyTasks/MyTasks'));
const Calendar = lazy(() => import('./pages/Calendar/Calendar'));
const Notifications = lazy(() => import('./pages/Notifications/Notifications'));
const Projects = lazy(() => import('./pages/Projects/Projects'));
const ProjectDetails = lazy(() => import('./pages/ProjectDetails/ProjectDetails'));
const Settings = lazy(() => import('./pages/Settings/Settings'));
const HelpSupport = lazy(() => import('./pages/HelpSupport/HelpSupport'));

function RouteFallback() {
  return (
    <div style={{ minHeight: '40vh', display: 'grid', placeItems: 'center', color: '#5b6472' }}>
      Loading...
    </div>
  );
}

function PublicOnlyRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return isAuthenticated ? <Navigate to="/overview" replace /> : children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          {/* Public (no sidebar/header) */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
          <Route path="/register" element={<PublicOnlyRoute><Register /></PublicOnlyRoute>} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          {/* Private: sidebar + fixed header rendered once here */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/overview" element={<Overview />} />
              <Route path="/my-tasks" element={<MyTasks key="my-tasks" />} />
              <Route path="/my-tasks/board" element={<MyTasks key="my-tasks" />} />
              <Route path="/my-tasks/calendar" element={<MyTasks key="my-tasks" />} />
              <Route path="/tasks/new" element={<MyTasks key="create-task" createOnMount />} />
              <Route path="/calendar" element={<Calendar />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/projects/completed" element={<Projects />} />
              <Route path="/projects/:id" element={<ProjectDetails />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/help" element={<HelpSupport />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
