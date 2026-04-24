import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import Layout from './components/layout/Layout';
import LoginPage from './pages/login/LoginPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import UsersPage from './pages/users/UsersPage';
import BuildingsPage from './pages/buildings/BuildingsPage';
import PaymentsPage from './pages/payments/PaymentsPage';
import IssuesPage from './pages/issues/IssuesPage';
import AnnouncementsPage from './pages/announcements/AnnouncementsPage';
import ImportPage from './pages/import/ImportPage';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<Layout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/buildings" element={<BuildingsPage />} />
            <Route path="/payments" element={<PaymentsPage />} />
            <Route path="/issues" element={<IssuesPage />} />
            <Route path="/announcements" element={<AnnouncementsPage />} />
            <Route path="/import" element={<ImportPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" />
    </QueryClientProvider>
  );
}
