import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import AppLayout from './components/Layout/AppLayout';
import LoginPage from './pages/LoginPage';
import MainPage from './pages/MainPage';
import MemberDetailPage from './pages/MemberDetailPage';
import TeamDashboardPage from './pages/TeamDashboardPage';
import TeamWeeklyComparePage from './pages/TeamWeeklyComparePage';
import InputStatusPage from './pages/InputStatusPage';
import TaskMastersPage from './pages/admin/TaskMastersPage';
import UsersPage from './pages/admin/UsersPage';
import GroupsPage from './pages/admin/GroupsPage';

function ProtectedRoute() {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen bg-[#f7f8fa] text-[#6e7b8b]">読み込み中...</div>;
  if (!user) return <Navigate to="/login" />;
  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  );
}

function AdminRoute() {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen">読み込み中...</div>;
  if (!user || user.role !== 'admin') return <Navigate to="/" />;
  return <Outlet />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<MainPage />} />
            <Route path="/views" element={<Navigate to="/?tab=task" replace />} />
            <Route element={<AdminRoute />}>
              <Route path="/members/:id" element={<MemberDetailPage />} />
              <Route path="/team" element={<TeamDashboardPage />} />
              <Route path="/team/weekly" element={<TeamWeeklyComparePage />} />
              <Route path="/team/input-status" element={<InputStatusPage />} />
              <Route path="/admin/task-masters" element={<TaskMastersPage />} />
              <Route path="/admin/users" element={<UsersPage />} />
              <Route path="/admin/groups" element={<GroupsPage />} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
