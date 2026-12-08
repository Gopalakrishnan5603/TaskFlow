import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';

import Login from './pages/Login/Login';
import Register from './pages/Register/Register';
import ForgotPassword from './pages/ForgotPassword/ForgotPassword';
import ResetPassword from './pages/ResetPassword/ResetPassword';
import Overview from './pages/Overview/Overview';
import MyTasksList from './pages/MyTasksList/MyTasksList';
import MyTasksBoard from './pages/MyTasksBoard/MyTasksBoard';
import MyTasksCalendar from './pages/MyTasksCalendar/MyTasksCalendar';
import Calendar from './pages/Calendar/Calendar';
import EditTaskModal from './pages/EditTaskModal/EditTaskModal';
import Notifications from './pages/Notifications/Notifications';
import Projects from './pages/Projects/Projects';
import ProjectDetails from './pages/ProjectDetails/ProjectDetails';
import Settings from './pages/Settings/Settings';

function PublicOnlyRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return isAuthenticated ? <Navigate to="/overview" replace /> : children;
}

export default function App() {
  return (
    <BrowserRouter>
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
            <Route path="/my-tasks" element={<MyTasksList />} />
            <Route path="/my-tasks/board" element={<MyTasksBoard />} />
            <Route path="/my-tasks/calendar" element={<MyTasksCalendar />} />
            <Route path="/tasks/new" element={<EditTaskModal />} />
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/completed" element={<Projects />} />
            <Route path="/projects/:id" element={<ProjectDetails />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
