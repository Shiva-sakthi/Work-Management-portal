import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  ArrowUpRight,
  Award,
  Check,
  Clock,
  Crown,
  Inbox,
  TrendingUp,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Avatar from '../../components/shared/Avatar';
import Badge from '../../components/shared/Badge';
import RadialRing from '../../components/shared/RadialRing';

export default function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const loadDashboard = useCallback(async () => {
    try {
      const res = await apiRequest('/admin/dashboard');
      setData(res);
    } catch (err) {
      addToast(err.message || 'Failed to load admin dashboard', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleQuickApproval = async (empId, approvalStatus) => {
    try {
      const res = await apiRequest(`/admin/employees/${empId}/approval`, {
        method: 'PATCH',
        body: JSON.stringify({ approvalStatus }),
      });
      addToast(res.message);
      loadDashboard();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200/70" />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-3xl bg-slate-200/70" />
      </div>
    );
  }

  const kpis = data?.kpis || {};
  const pending = data?.pendingEmployees || [];

  return (
    <div className="space-y-6">
      {/* Executive Command Bento KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-300 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
            <span>Active Workforce</span>
            <Users className="h-4 w-4 text-blue-700" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-3xl font-extrabold text-slate-950 tabular-nums">
              {kpis.activeHeadcount}
            </span>
            <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
              +{kpis.pendingApprovals} pending
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-600">Approved portal employees</p>
        </div>

        <div className="rounded-2xl border border-slate-300 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
            <span>Quarterly Revenue</span>
            <TrendingUp className="h-4 w-4 text-emerald-700" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-3xl font-extrabold text-slate-950 tabular-nums">
              ${kpis.latestRevenueMillions}M
            </span>
            <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-extrabold text-emerald-900">
              +{kpis.latestGrowthPercent}% YoY
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-600">CSAT {kpis.clientSatisfaction}% · Latest quarter</p>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-300 bg-white p-5 shadow-xs">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Workforce Output
            </div>
            <div className="mt-2 font-display text-2xl font-extrabold text-slate-950 tabular-nums">
              {kpis.verifiedHours}h
            </div>
            <p className="mt-1 text-xs font-semibold text-amber-800">
              {kpis.pendingWorkVerifications} awaiting score
            </p>
          </div>
          <RadialRing
            value={kpis.avgPulseScore || 0}
            size={68}
            strokeWidth={6}
            color="#1d4ed8"
            label={Math.round(kpis.avgPulseScore || 0)}
            sublabel="Pulse"
          />
        </div>

        <Link
          to="/admin/tickets"
          className="group rounded-2xl border border-slate-300 bg-white p-5 shadow-xs transition hover:border-blue-500"
        >
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
            <span>Open Desk Queue</span>
            <Inbox className="h-4 w-4 text-rose-600" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-display text-3xl font-extrabold text-slate-950 tabular-nums">
              {kpis.openTicketsCount}
            </span>
            <ArrowUpRight className="h-4 w-4 text-slate-500 group-hover:text-blue-700" />
          </div>
          <p className="mt-2 text-xs text-slate-600">
            {kpis.ticketBreakdown?.queries || 0} queries · {kpis.ticketBreakdown?.permissions || 0} perms ·{' '}
            {kpis.ticketBreakdown?.complaints || 0} complaints
          </p>
        </Link>
      </div>

      {/* Pending Employee Approvals Banner Queue */}
      {pending.length > 0 && (
        <div className="rounded-3xl border-2 border-amber-400 bg-gradient-to-r from-amber-100/80 via-amber-50 to-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <UserCheck className="h-5 w-5 text-amber-600" />
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  New Employee Approval Queue ({pending.length})
                </h2>
                <p className="text-xs text-slate-600">
                  Approve registered domain users to unlock their Employee Portal and assign an Employee ID.
                </p>
              </div>
            </div>
            <Link to="/admin/employees" className="text-xs font-bold text-indigo-600 hover:underline">
              Open Full Directory →
            </Link>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {pending.map((emp) => (
              <div
                key={emp._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-white p-4 shadow-2xs"
              >
                <div className="flex items-center gap-3">
                  <Avatar name={emp.fullName} color={emp.avatarColor} size="md" />
                  <div>
                    <div className="font-semibold text-sm text-slate-900">{emp.fullName}</div>
                    <div className="text-xs text-slate-500">
                      {emp.email} · {emp.department}
                    </div>
                    <div className="text-[11px] font-medium text-indigo-600">{emp.designation}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleQuickApproval(emp._id, 'approved')}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <Check className="h-3.5 w-3.5" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickApproval(emp._id, 'rejected')}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <X className="h-3.5 w-3.5" /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Charts Row: Company Growth + Department Pulse */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-extrabold text-slate-950">
                Company Revenue &amp; Growth Trajectory
              </h3>
              <p className="text-xs font-medium text-slate-600">Quarterly revenue ($M) and YoY growth (%)</p>
            </div>
            <Link to="/admin/growth" className="text-xs font-bold text-blue-700">
              Manage Growth Metrics →
            </Link>
          </div>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.growthMetrics || []}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1d4ed8" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#334155', fontWeight: 600 }} />
                <YAxis tick={{ fontSize: 11, fill: '#334155', fontWeight: 600 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="revenueMillions"
                  name="Revenue ($M)"
                  stroke="#1d4ed8"
                  strokeWidth={2.5}
                  fill="url(#revGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="growthPercent"
                  name="Growth (%)"
                  stroke="#047857"
                  strokeWidth={2.5}
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm lg:col-span-5">
          <h3 className="font-display text-base font-extrabold text-slate-950">
            Department Performance Index
          </h3>
          <p className="text-xs font-medium text-slate-600">Average Pulse Score by department</p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.departmentSummary || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="department" tick={{ fontSize: 10, fill: '#334155', fontWeight: 600 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#334155', fontWeight: 600 }} />
                <Tooltip />
                <Bar dataKey="avgScore" name="Avg Pulse Score" fill="#070B16" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row: Top 3 Annual Leaders + Urgent Desk Tickets */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm lg:col-span-6">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-slate-950">
              <Crown className="h-4.5 w-4.5 text-amber-600" />
              2026 Top Performers Podium
            </h3>
            <Link to="/admin/leaderboard" className="text-xs font-bold text-blue-700">
              Publish Annual Awards →
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {(data?.topPerformers || []).map((p, idx) => (
              <div
                key={p.employeeId}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-lg font-mono-code text-xs font-bold ${
                      idx === 0
                        ? 'bg-amber-400 text-slate-950'
                        : idx === 1
                        ? 'bg-slate-300 text-slate-900'
                        : 'bg-orange-200 text-orange-900'
                    }`}
                  >
                    #{p.rank}
                  </span>
                  <Avatar name={p.fullName} color={p.avatarColor} size="sm" />
                  <div>
                    <div className="text-sm font-bold text-slate-900">{p.fullName}</div>
                    <div className="text-xs text-slate-500">
                      {p.department} · {p.verifiedRecordsCount} verified deliverables
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono-code text-sm font-extrabold text-indigo-600">
                    {p.compositeScore} pts
                  </div>
                  {p.badge && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700">
                      <Award className="h-3 w-3" /> {p.badge}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm lg:col-span-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-extrabold text-slate-950">
              Open Queries, Permissions &amp; Complaints
            </h3>
            <Link to="/admin/tickets" className="text-xs font-bold text-blue-700">
              Resolve Desk →
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {(data?.urgentTickets || []).map((t) => (
              <div
                key={t._id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-code text-[11px] font-bold text-slate-500">
                      {t.ticketCode}
                    </span>
                    <Badge status={t.type} />
                    <Badge status={t.priority} />
                  </div>
                  <div className="mt-1 truncate text-sm font-semibold text-slate-900">{t.subject}</div>
                  <div className="text-xs text-slate-500">
                    {t.employee?.fullName} ({t.employee?.department})
                  </div>
                </div>
                <Badge status={t.status} />
              </div>
            ))}
            {(!data?.urgentTickets || data.urgentTickets.length === 0) && (
              <p className="py-8 text-center text-sm text-slate-500">
                All employee tickets are currently resolved!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
