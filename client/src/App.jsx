import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import {
  Award,
  BarChart3,
  ClipboardCheck,
  Inbox,
  LayoutDashboard,
  Megaphone,
  MessageSquareText,
  TrendingUp,
  UserCircle2,
  Users,
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import AuthPortalPage from './pages/AuthPortalPage';
import PendingApprovalPage from './pages/PendingApprovalPage';
import PortalLayout from './components/shared/PortalLayout';

// Lazy-loaded portals for fast initial bundle delivery
const AnnualRecognitionBoard = lazy(() => import('./components/shared/AnnualRecognitionBoard'));
const EmployeeOverviewPage = lazy(() => import('./pages/employee/EmployeeOverviewPage'));
const EmployeeProfilePage = lazy(() => import('./pages/employee/EmployeeProfilePage'));
const EmployeeWorkPerformancePage = lazy(() => import('./pages/employee/EmployeeWorkPerformancePage'));
const EmployeeTicketsPage = lazy(() => import('./pages/employee/EmployeeTicketsPage'));
const EmployeeAnnouncementsPage = lazy(() => import('./pages/employee/EmployeeAnnouncementsPage'));

const AdminOverviewPage = lazy(() => import('./pages/admin/AdminOverviewPage'));
const AdminEmployeesPage = lazy(() => import('./pages/admin/AdminEmployeesPage'));
const AdminWorkPerformancePage = lazy(() => import('./pages/admin/AdminWorkPerformancePage'));
const AdminGrowthPage = lazy(() => import('./pages/admin/AdminGrowthPage'));
const AdminTicketsPage = lazy(() => import('./pages/admin/AdminTicketsPage'));
const AdminAnnouncementsSettingsPage = lazy(() => import('./pages/admin/AdminAnnouncementsSettingsPage'));

const EMPLOYEE_NAV = [
  { to: '/employee', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/employee/profile', label: 'My Details & Profile', icon: UserCircle2 },
  { to: '/employee/work', label: 'Work & Performance', icon: BarChart3 },
  { to: '/employee/leaderboard', label: 'Annual Recognition', icon: Award },
  { to: '/employee/tickets', label: 'Queries & Desk', icon: MessageSquareText },
  { to: '/employee/announcements', label: 'Announcements', icon: Megaphone },
];

const ADMIN_NAV = [
  { to: '/admin', label: 'Command Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/employees', label: 'Employees & Approvals', icon: Users },
  { to: '/admin/work', label: 'Work & Evaluations', icon: ClipboardCheck },
  { to: '/admin/growth', label: 'Company Growth', icon: TrendingUp },
  { to: '/admin/leaderboard', label: 'Annual Recognition', icon: Award },
  { to: '/admin/tickets', label: 'Queries & Complaints', icon: Inbox },
  { to: '/admin/announcements', label: 'Broadcasts & Domains', icon: Megaphone },
];

const PAGE_HEADERS = {
  '/employee': { title: 'Employee Workspace', subtitle: 'Your profile summary, pulse score, and team announcements' },
  '/employee/profile': { title: 'My Details & Profile Builder', subtitle: 'Add skills, certifications, education, and emergency details' },
  '/employee/work': { title: 'Work Contributions & Performance', subtitle: 'Submit deliverables and analyze your KPI performance' },
  '/employee/leaderboard': { title: 'Annual Top Performers & Leaderboard', subtitle: 'Company-wide excellence recognition and personal standings' },
  '/employee/tickets': { title: 'Queries, Permissions & Complaints', subtitle: 'Raise requests, leave permissions, or confidential issues' },
  '/employee/announcements': { title: 'Company Announcements', subtitle: 'Official company updates published by leadership' },
  '/admin': { title: 'Executive Command Center', subtitle: 'Workforce approvals, company growth, and organizational pulse' },
  '/admin/employees': { title: 'Employee Directory & Onboarding', subtitle: 'Approve new signups, inspect records, and manage teams' },
  '/admin/work': { title: 'Work Records & Performance Grading', subtitle: 'Verify employee deliverables and submit KPI evaluations' },
  '/admin/growth': { title: 'Company Growth & Scaling Studio', subtitle: 'Monitor and log revenue growth, headcount, and CSAT' },
  '/admin/leaderboard': { title: 'Annual Recognition & Awards Publisher', subtitle: 'Evaluate top annual performers and publish Hall of Excellence' },
  '/admin/tickets': { title: 'Queries, Permissions & Complaints Desk', subtitle: 'Review employee requests, approve leaves, and resolve grievances' },
  '/admin/announcements': { title: 'Announcements & Domain Router', subtitle: 'Publish company broadcasts and manage domain routing rules' },
};

function FullScreenSpinner() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F1F4F8]">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-3 border-blue-700 border-t-transparent" />
        <p className="text-xs font-bold text-slate-600">Loading workspace…</p>
      </div>
    </div>
  );
}

function PublicAuthGuard() {
  const { user, loading } = useAuth();
  if (loading) return <FullScreenSpinner />;
  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/employee'} replace />;
  }
  return <AuthPortalPage />;
}

function EmployeePortalShell() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <FullScreenSpinner />;
  if (!user) return <Navigate to="/auth" replace />;
  if (user.role === 'admin') return <Navigate to="/admin" replace />;
  if (user.approvalStatus !== 'approved') return <PendingApprovalPage />;

  const header = PAGE_HEADERS[location.pathname] || PAGE_HEADERS['/employee'];
  return (
    <PortalLayout portalType="employee" navItems={EMPLOYEE_NAV} title={header.title} subtitle={header.subtitle}>
      <Suspense fallback={<FullScreenSpinner />}>
        <Outlet />
      </Suspense>
    </PortalLayout>
  );
}

function AdminPortalShell() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <FullScreenSpinner />;
  if (!user) return <Navigate to="/auth" replace />;
  if (user.role !== 'admin') return <Navigate to="/employee" replace />;

  const header = PAGE_HEADERS[location.pathname] || PAGE_HEADERS['/admin'];
  return (
    <PortalLayout portalType="admin" navItems={ADMIN_NAV} title={header.title} subtitle={header.subtitle}>
      <Suspense fallback={<FullScreenSpinner />}>
        <Outlet />
      </Suspense>
    </PortalLayout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<PublicAuthGuard />} />
            <Route path="/auth" element={<PublicAuthGuard />} />

            {/* Employee Portal Routes */}
            <Route path="/employee" element={<EmployeePortalShell />}>
              <Route index element={<EmployeeOverviewPage />} />
              <Route path="profile" element={<EmployeeProfilePage />} />
              <Route path="work" element={<EmployeeWorkPerformancePage />} />
              <Route path="leaderboard" element={<AnnualRecognitionBoard isAdmin={false} />} />
              <Route path="tickets" element={<EmployeeTicketsPage />} />
              <Route path="announcements" element={<EmployeeAnnouncementsPage />} />
            </Route>

            {/* Admin Portal Routes */}
            <Route path="/admin" element={<AdminPortalShell />}>
              <Route index element={<AdminOverviewPage />} />
              <Route path="employees" element={<AdminEmployeesPage />} />
              <Route path="work" element={<AdminWorkPerformancePage />} />
              <Route path="growth" element={<AdminGrowthPage />} />
              <Route path="leaderboard" element={<AnnualRecognitionBoard isAdmin={true} />} />
              <Route path="tickets" element={<AdminTicketsPage />} />
              <Route path="announcements" element={<AdminAnnouncementsSettingsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
