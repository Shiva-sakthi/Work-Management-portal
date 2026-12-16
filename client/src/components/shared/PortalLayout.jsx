import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Command,
  Layers,
  LogOut,
  Menu,
  Search,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../services/api';
import Avatar from './Avatar';

export default function PortalLayout({
  portalType = 'employee',
  navItems = [],
  title,
  subtitle,
  children,
}) {
  const { user, companyName, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const navigate = useNavigate();

  const isAdmin = portalType === 'admin';

  // Keyboard shortcut Ctrl+K / Cmd+K for Command Palette
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Load live summary alerts for header notification bell
  useEffect(() => {
    let active = true;
    async function loadAlerts() {
      try {
        if (isAdmin) {
          const res = await apiRequest('/admin/dashboard');
          if (!active) return;
          const next = [];
          if (res.kpis?.pendingApprovals > 0) {
            next.push({
              id: 'pending-emp',
              title: `${res.kpis.pendingApprovals} employee signup(s) awaiting approval`,
              to: '/admin/employees',
              tone: 'amber',
            });
          }
          if (res.kpis?.pendingWorkVerifications > 0) {
            next.push({
              id: 'pending-work',
              title: `${res.kpis.pendingWorkVerifications} submitted work deliverable(s) to score`,
              to: '/admin/work',
              tone: 'blue',
            });
          }
          if (res.kpis?.openTicketsCount > 0) {
            next.push({
              id: 'open-tickets',
              title: `${res.kpis.openTicketsCount} open queries, permissions, or complaints`,
              to: '/admin/tickets',
              tone: 'rose',
            });
          }
          setAlerts(next);
        } else {
          const res = await apiRequest('/employee/overview');
          if (!active) return;
          const next = [];
          if (res.stats?.unreadAnnouncementsCount > 0) {
            next.push({
              id: 'unread-ann',
              title: `${res.stats.unreadAnnouncementsCount} unacknowledged company announcement(s)`,
              to: '/employee/announcements',
              tone: 'blue',
            });
          }
          if (res.stats?.openTicketsCount > 0) {
            next.push({
              id: 'open-emp-tkt',
              title: `${res.stats.openTicketsCount} active request(s) in Resolution Desk`,
              to: '/employee/tickets',
              tone: 'amber',
            });
          }
          if ((res.user?.profileCompletion ?? 100) < 90) {
            next.push({
              id: 'profile-gap',
              title: `Profile ${res.user.profileCompletion}% complete — add remaining details`,
              to: '/employee/profile',
              tone: 'teal',
            });
          }
          setAlerts(next);
        }
      } catch {
        // Silent fallback if alerts fail
      }
    }
    loadAlerts();
    return () => {
      active = false;
    };
  }, [isAdmin, title]);

  const handleLogout = () => {
    logout();
    navigate('/auth', { replace: true });
  };

  const filteredCmds = navItems.filter((n) =>
    n.label.toLowerCase().includes(cmdQuery.trim().toLowerCase())
  );

  const sidebarBg = isAdmin
    ? 'bg-[#0B0F19] text-slate-200 border-r border-slate-800/90'
    : 'bg-[#071E22] text-slate-200 border-r border-teal-950';

  const sidebarContent = (
    <div className={`flex h-full flex-col justify-between ${sidebarBg}`}>
      <div>
        {/* Wordmark */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4.5">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                isAdmin
                  ? 'border-blue-400/40 bg-blue-600 text-white'
                  : 'border-teal-400/40 bg-teal-600 text-white'
              }`}
            >
              <Layers className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="font-display text-sm font-extrabold tracking-tight text-white">
                PulseWork
              </div>
              <div
                className={`text-[10px] font-bold uppercase tracking-[0.12em] ${
                  isAdmin ? 'text-amber-400' : 'text-teal-300'
                }`}
              >
                {isAdmin ? 'Executive Console' : 'Member Workspace'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-white/10 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Employee Completion Strip */}
        {!isAdmin && user && (
          <div className="mx-4 mt-4 rounded-xl border border-white/10 bg-white/[0.05] p-3">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-slate-300">Profile Readiness</span>
              <span className="font-mono-code font-bold text-teal-300">
                {user.profileCompletion ?? 60}%
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/40">
              <div
                className="h-full rounded-full bg-gradient-to-r from-teal-400 to-emerald-400 transition-all duration-500"
                style={{ width: `${user.profileCompletion ?? 60}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between font-mono-code text-[10px] text-slate-400">
              <span>{user.employeeCode || 'PENDING'}</span>
              <span>{user.department}</span>
            </div>
          </div>
        )}

        {/* Section label */}
        <div className="mt-5 px-5 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
          Navigation
        </div>

        {/* Nav Rails */}
        <nav className="mt-2 space-y-1 px-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `group relative flex items-center justify-between rounded-lg px-3 py-2.5 text-[13px] font-medium transition ${
                    isActive
                      ? isAdmin
                        ? 'bg-white/10 text-white font-semibold shadow-xs before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-1 before:rounded-r before:bg-blue-500'
                        : 'bg-white/10 text-white font-semibold shadow-xs before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-1 before:rounded-r before:bg-teal-400'
                      : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0 opacity-90" />
                  <span>{item.label}</span>
                </span>
                {item.badge > 0 && (
                  <span className="rounded-full bg-amber-400 px-1.5 py-0.5 font-mono-code text-[10px] font-bold text-slate-950">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom User Card */}
      <div className="border-t border-white/10 bg-black/25 p-4">
        <div className="flex items-center gap-3">
          <Avatar name={user?.fullName} color={user?.avatarColor} size="sm" />
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-bold text-white">{user?.fullName}</div>
            <div className="truncate text-[11px] text-slate-400">{user?.designation}</div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-rose-500/60 hover:bg-rose-600/90 hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F1F4F8]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-68 shrink-0">{sidebarContent}</div>
          <div className="flex-1 bg-slate-950/60 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Enterprise Top Header with Quick Command & Notifications */}
        <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 px-4 py-3 backdrop-blur-md sm:px-7">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-lg border border-slate-300 bg-white p-1.5 text-slate-800 hover:bg-slate-100 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="hidden text-[11px] font-bold uppercase tracking-wider text-slate-400 sm:inline">
                    {companyName} /
                  </span>
                  <h1 className="truncate font-display text-base font-extrabold text-slate-950 sm:text-lg">
                    {title}
                  </h1>
                </div>
                {subtitle && <p className="hidden truncate text-xs text-slate-500 sm:block">{subtitle}</p>}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {/* Quick Jump Command Button */}
              <button
                type="button"
                onClick={() => setCmdOpen(true)}
                className="hidden items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-slate-400 hover:bg-white sm:inline-flex"
              >
                <Search className="h-3.5 w-3.5 text-slate-500" />
                <span>Quick Jump…</span>
                <kbd className="inline-flex items-center gap-0.5 rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono-code text-[10px] font-bold text-slate-700">
                  <Command className="h-2.5 w-2.5" />K
                </kbd>
              </button>

              {/* Notification Bell */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((v) => !v)}
                  className="relative rounded-lg border border-slate-300 bg-white p-2 text-slate-700 transition hover:bg-slate-100"
                  title="Notifications"
                >
                  <Bell className="h-4 w-4" />
                  {alerts.length > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 font-mono-code text-[10px] font-bold text-white">
                      {alerts.length}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-300 bg-white p-3 shadow-xl">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2 text-xs font-bold text-slate-900">
                      <span>Action Center</span>
                      <span className="font-mono-code text-slate-500">{alerts.length} active</span>
                    </div>
                    <div className="mt-2 space-y-1.5">
                      {alerts.map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            navigate(a.to);
                          }}
                          className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-medium text-slate-800 hover:border-blue-400 hover:bg-blue-50"
                        >
                          <span>{a.title}</span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                        </button>
                      ))}
                      {alerts.length === 0 && (
                        <p className="py-4 text-center text-xs text-slate-500">
                          You are completely caught up!
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <span
                className={`hidden font-mono-code rounded-lg px-2.5 py-1.5 text-[11px] font-bold md:inline-block ${
                  isAdmin
                    ? 'bg-slate-950 text-amber-300'
                    : 'border border-teal-700/30 bg-teal-50 text-teal-900'
                }`}
              >
                @{user?.domain}
              </span>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1360px] flex-1 p-4 sm:p-6 lg:p-7">{children}</main>
      </div>

      {/* Command Palette Modal (Ctrl+K) */}
      {cmdOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/50 pt-20 px-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-2xl">
            <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3">
              <Search className="h-4 w-4 text-slate-500" />
              <input
                type="text"
                autoFocus
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Jump to workspace section…"
                className="flex-1 text-sm font-medium text-slate-950 outline-none"
              />
              <button
                type="button"
                onClick={() => setCmdOpen(false)}
                className="rounded border border-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-500"
              >
                ESC
              </button>
            </div>
            <div className="max-h-64 overflow-y-auto p-2">
              {filteredCmds.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.to}
                    type="button"
                    onClick={() => {
                      navigate(item.to);
                      setCmdOpen(false);
                      setCmdQuery('');
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-800 hover:bg-slate-100"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-slate-600" />
                      {item.label}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
