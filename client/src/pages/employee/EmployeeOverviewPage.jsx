import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  ArrowUpRight,
  Award,
  Briefcase,
  CheckCircle2,
  Clock,
  Megaphone,
  MessageSquarePlus,
  PlusCircle,
  UserCog,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Avatar from '../../components/shared/Avatar';
import Badge from '../../components/shared/Badge';
import RadialRing from '../../components/shared/RadialRing';

export default function EmployeeOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const loadOverview = useCallback(async () => {
    try {
      const res = await apiRequest('/employee/overview');
      setData(res);
    } catch (err) {
      addToast(err.message || 'Failed to load workspace overview', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleAcknowledge = async (id) => {
    try {
      await apiRequest(`/employee/announcements/${id}/acknowledge`, { method: 'POST' });
      addToast('Announcement acknowledged.');
      loadOverview();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="h-40 animate-pulse rounded-2xl bg-slate-200/80" />
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200/80" />
          ))}
        </div>
      </div>
    );
  }

  const user = data?.user;
  const stats = data?.stats || {};

  return (
    <div className="space-y-6">
      {/* Asymmetric Bento Top Row */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Identity & Quick Actions (8 cols) */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-300 bg-white p-6 shadow-xs lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <Avatar name={user?.fullName} color={user?.avatarColor} size="xl" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-code rounded-md border border-slate-300 bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-800">
                    {user?.employeeCode}
                  </span>
                  <span className="rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-teal-900 border border-teal-200">
                    {user?.department} · {user?.workMode}
                  </span>
                </div>
                <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-950">
                  Good day, {user?.fullName}
                </h2>
                <p className="text-sm font-medium text-slate-600">
                  {user?.designation} · Manager: <span className="text-slate-900">{user?.managerName}</span>
                </p>
              </div>
            </div>

            <Link
              to="/employee/leaderboard"
              className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-950 transition hover:bg-amber-100"
            >
              <Award className="h-4 w-4 text-amber-600" />
              Rank #{stats.annualRank || '—'} of {stats.totalEmployees || 0}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-4">
            <Link
              to="/employee/work"
              className="inline-flex items-center gap-2 rounded-xl bg-[#071E22] px-4 py-2 text-xs font-bold text-white transition hover:bg-teal-900"
            >
              <PlusCircle className="h-4 w-4 text-teal-300" />
              Log Work Contribution
            </Link>
            <Link
              to="/employee/profile"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-50"
            >
              <UserCog className="h-4 w-4 text-slate-600" />
              Edit Profile Details
            </Link>
            <Link
              to="/employee/tickets"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-50"
            >
              <MessageSquarePlus className="h-4 w-4 text-blue-700" />
              Query / Permission / Complaint
            </Link>
          </div>
        </div>

        {/* Dual Radial Gauge Bento Card (4 cols) */}
        <div className="flex items-center justify-around rounded-2xl border border-slate-300 bg-white p-5 shadow-xs lg:col-span-4">
          <div className="flex flex-col items-center text-center">
            <RadialRing
              value={stats.pulseScore || 0}
              size={92}
              strokeWidth={8}
              color="#1d4ed8"
              label={stats.pulseScore ?? 0}
              sublabel="Pulse"
            />
            <span className="mt-2.5 text-xs font-bold text-slate-900">2026 Pulse Score</span>
            <span className="text-[11px] text-slate-500">Top {stats.percentile ?? 50}% tier</span>
          </div>

          <div className="h-20 w-px bg-slate-200" />

          <div className="flex flex-col items-center text-center">
            <RadialRing
              value={user?.profileCompletion ?? 60}
              size={92}
              strokeWidth={8}
              color="#0f766e"
              label={`${user?.profileCompletion ?? 60}%`}
              sublabel="Profile"
            />
            <span className="mt-2.5 text-xs font-bold text-slate-900">Profile Readiness</span>
            <Link to="/employee/profile" className="text-[11px] font-semibold text-teal-700 hover:underline">
              Complete details →
            </Link>
          </div>
        </div>
      </div>

      {/* Clean Tabular Metric Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-300 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
            <span>Verified Deliverables</span>
            <Briefcase className="h-4 w-4 text-teal-700" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-display text-3xl font-extrabold text-slate-950 tabular-nums">
              {stats.verifiedWorkRecords}
              <span className="text-base font-semibold text-slate-400"> / {stats.totalWorkRecords}</span>
            </span>
            <span className="font-mono-code text-xs font-bold text-teal-800">{stats.totalHours}h logged</span>
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-teal-600"
              style={{
                width: `${stats.totalWorkRecords ? Math.round((stats.verifiedWorkRecords / stats.totalWorkRecords) * 100) : 0}%`,
              }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-300 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
            <span>Verified Impact Points</span>
            <Award className="h-4 w-4 text-blue-700" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-display text-3xl font-extrabold text-slate-950 tabular-nums">
              {stats.totalImpact}
            </span>
            <Link to="/employee/work" className="text-xs font-bold text-blue-700 hover:underline">
              View analytics →
            </Link>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Contributes 15% volume weight to your Annual Recognition Rank.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-300 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
            <span>Desk &amp; Announcements</span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-display text-3xl font-extrabold text-slate-950 tabular-nums">
              {stats.openTicketsCount}
              <span className="ml-1.5 text-sm font-semibold text-slate-500">open tickets</span>
            </span>
            <span className="font-mono-code rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-800">
              {stats.unreadAnnouncementsCount} unread
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Queries, leave permissions &amp; HR notices tracked live.
          </p>
        </div>
      </div>

      {/* Main Grid: Chart + Announcements */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-300 bg-white p-6 shadow-xs lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-extrabold text-slate-950">
                2026 Contribution &amp; Impact Trajectory
              </h3>
              <p className="text-xs text-slate-500">
                Monthly verified impact points and logged hours
              </p>
            </div>
            <Link to="/employee/work" className="text-xs font-bold text-blue-700 hover:underline">
              Deep Analysis →
            </Link>
          </div>

          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.monthlyTrend || []}>
                <defs>
                  <linearGradient id="impactGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1d4ed8" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="hoursGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0f766e" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#0f766e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0b0f19',
                    color: '#fff',
                    borderRadius: '10px',
                    border: 'none',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="impact"
                  name="Impact Points"
                  stroke="#1d4ed8"
                  strokeWidth={2.5}
                  fill="url(#impactGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="hours"
                  name="Logged Hours"
                  stroke="#0f766e"
                  strokeWidth={2}
                  fill="url(#hoursGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-300 bg-white p-6 shadow-xs lg:col-span-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Megaphone className="h-4.5 w-4.5 text-blue-700" />
              <h3 className="font-display text-base font-extrabold text-slate-950">
                Company Announcements
              </h3>
            </div>
            <Link to="/employee/announcements" className="text-xs font-bold text-blue-700 hover:underline">
              View All →
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {(data?.recentAnnouncements || []).map((ann) => (
              <div
                key={ann._id}
                className={`rounded-xl border p-3.5 transition ${
                  ann.pinned ? 'border-blue-300 bg-blue-50/60' : 'border-slate-200 bg-slate-50/70'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge status={ann.priority} />
                    <span className="text-[11px] font-semibold text-slate-600">{ann.category}</span>
                  </div>
                  {ann.pinned && (
                    <span className="rounded bg-slate-950 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                      PINNED
                    </span>
                  )}
                </div>
                <h4 className="mt-1.5 text-sm font-bold text-slate-950">{ann.title}</h4>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                  {ann.content}
                </p>
                <div className="mt-2.5 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">
                    {new Date(ann.createdAt).toLocaleDateString()}
                  </span>
                  {ann.isAcknowledged ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Acknowledged
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleAcknowledge(ann._id)}
                      className="rounded-lg border border-blue-600 bg-white px-2.5 py-1 text-[11px] font-bold text-blue-700 hover:bg-blue-50"
                    >
                      Acknowledge
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Work + Recent Tickets */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-300 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-extrabold text-slate-950">
              Recent Work Contributions
            </h3>
            <Link to="/employee/work" className="text-xs font-bold text-blue-700">
              Manage Logs →
            </Link>
          </div>
          <div className="mt-4 space-y-2.5">
            {(data?.recentWork || []).map((w) => (
              <div
                key={w._id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-slate-950">{w.title}</div>
                  <div className="mt-0.5 text-xs text-slate-600">
                    {w.category} · {w.hoursLogged}h · {w.impactPoints} impact pts
                  </div>
                </div>
                <Badge status={w.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-300 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-extrabold text-slate-950">
              Queries, Permissions &amp; Complaints
            </h3>
            <Link to="/employee/tickets" className="text-xs font-bold text-blue-700">
              Open Desk →
            </Link>
          </div>
          <div className="mt-4 space-y-2.5">
            {(data?.recentTickets || []).map((t) => (
              <div
                key={t._id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-code text-[11px] font-bold text-slate-700">
                      {t.ticketCode}
                    </span>
                    <Badge status={t.type} />
                  </div>
                  <div className="mt-1 truncate text-sm font-bold text-slate-950">{t.subject}</div>
                </div>
                <Badge status={t.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
