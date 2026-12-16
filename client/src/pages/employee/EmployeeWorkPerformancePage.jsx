import React, { useCallback, useEffect, useState } from 'react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Award, Briefcase, ExternalLink, Plus, Sparkles, Target } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Badge from '../../components/shared/Badge';
import SlideOverDrawer from '../../components/shared/SlideOverDrawer';

const CATEGORIES = [
  'Feature Delivery',
  'Client Impact',
  'Process Optimization',
  'Mentorship',
  'Research & Innovation',
  'Operations',
];

export default function EmployeeWorkPerformancePage() {
  const [workRecords, setWorkRecords] = useState([]);
  const [perfData, setPerfData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useToast();

  const [form, setForm] = useState({
    title: '',
    category: 'Feature Delivery',
    description: '',
    hoursLogged: '16',
    impactPoints: '45',
    deliverableUrl: '',
    workDate: new Date().toISOString().slice(0, 10),
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [wRes, pRes] = await Promise.all([
        apiRequest('/employee/work-records'),
        apiRequest('/employee/performance?year=2026'),
      ]);
      setWorkRecords(wRes.records || []);
      setPerfData(pRes);
    } catch (err) {
      addToast(err.message || 'Could not load work & performance data', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleLogWork = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiRequest('/employee/work-records', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      addToast(res.message);
      setShowModal(false);
      setForm({
        title: '',
        category: 'Feature Delivery',
        description: '',
        hoursLogged: '16',
        impactPoints: '45',
        deliverableUrl: '',
        workDate: new Date().toISOString().slice(0, 10),
      });
      loadAll();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !perfData) {
    return <div className="h-72 animate-pulse rounded-3xl bg-slate-200/70" />;
  }

  const m = perfData?.latestMetrics || {
    quality: 80,
    velocity: 80,
    collaboration: 80,
    ownership: 80,
    innovation: 80,
  };

  const radarData = [
    { metric: 'Quality', score: m.quality },
    { metric: 'Velocity', score: m.velocity },
    { metric: 'Collaboration', score: m.collaboration },
    { metric: 'Ownership', score: m.ownership },
    { metric: 'Innovation', score: m.innovation },
  ];

  const myStanding = perfData?.myStanding;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm">
        <div>
          <h2 className="font-display text-lg font-extrabold text-slate-950">
            Work Contributions &amp; Performance Analytics
          </h2>
          <p className="text-xs font-medium text-slate-600">
            Log deliverables for Admin verification and track your KPI performance against company benchmarks.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-teal-800"
        >
          <Plus className="h-4 w-4" />
          Log Work Contribution
        </button>
      </div>

      {/* Performance Charts Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-slate-950">
              <Target className="h-4.5 w-4.5 text-blue-700" />
              2026 KPI Skill Radar
            </h3>
            {myStanding && (
              <span className="rounded-full border border-blue-300 bg-blue-100 px-2.5 py-0.5 font-mono-code text-xs font-extrabold text-blue-950">
                Score: {myStanding.compositeScore} (Avg {perfData?.companyAvg})
              </span>
            )}
          </div>
          <div className="mt-3 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#cbd5e1" />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: '#1e293b', fontWeight: 600 }} />
                <Radar
                  name="KPI"
                  dataKey="score"
                  stroke="#1d4ed8"
                  fill="#1d4ed8"
                  fillOpacity={0.32}
                />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm lg:col-span-7">
          <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-slate-950">
            <Sparkles className="h-4.5 w-4.5 text-teal-700" />
            Verified Impact by Work Category (2026)
          </h3>
          <div className="mt-3 h-64 w-full">
            {perfData?.categoryBreakdown?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={perfData.categoryBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="category" tick={{ fontSize: 10, fill: '#334155', fontWeight: 600 }} />
                  <YAxis tick={{ fontSize: 11, fill: '#334155', fontWeight: 600 }} />
                  <Tooltip />
                  <Bar dataKey="impact" name="Impact Points" fill="#1d4ed8" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="hours" name="Logged Hours" fill="#0f766e" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm font-medium text-slate-600">
                Log work deliverables to populate your category chart.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Performance Reviews History */}
      <div className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm">
        <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-slate-950">
          <Award className="h-4.5 w-4.5 text-amber-600" />
          Admin Performance Evaluations
        </h3>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {(perfData?.reviews || []).map((rev) => (
            <div
              key={rev._id}
              className="rounded-2xl border border-slate-300 bg-slate-50 p-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono-code text-xs font-extrabold text-blue-800">
                    {rev.year} · {rev.period}
                  </span>
                  <span className="font-display text-xl font-extrabold text-slate-950">
                    {rev.overallScore}
                  </span>
                </div>
                {rev.awardTag && (
                  <div className="mt-2 inline-block rounded-lg border border-amber-400 bg-amber-200/80 px-2.5 py-0.5 text-xs font-extrabold text-slate-950">
                    🏆 {rev.awardTag}
                  </div>
                )}
                <p className="mt-2.5 text-xs font-medium leading-relaxed text-slate-700">
                  {rev.managerRemarks || rev.strengths}
                </p>
              </div>
              <div className="mt-3 border-t border-slate-300 pt-2.5 text-[11px] font-bold text-slate-600">
                Goals Completed: {rev.goalsCompleted}/{rev.goalsTotal}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Work Contribution Log Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 p-5">
          <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-slate-950">
            <Briefcase className="h-4.5 w-4.5 text-teal-700" />
            Submitted Work Records ({workRecords.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-900 text-xs font-bold uppercase tracking-wider text-slate-100">
              <tr>
                <th className="px-5 py-3.5">Deliverable</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Period</th>
                <th className="px-5 py-3.5">Hours / Impact</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Admin Score &amp; Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {workRecords.map((rec) => (
                <tr key={rec._id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 max-w-xs">
                    <div className="font-semibold text-slate-900">{rec.title}</div>
                    <div className="mt-0.5 line-clamp-1 text-xs text-slate-500">{rec.description}</div>
                    {rec.deliverableUrl && (
                      <a
                        href={rec.deliverableUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:underline"
                      >
                        View Link <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-xs font-medium text-slate-700">{rec.category}</td>
                  <td className="px-5 py-3.5 font-mono-code text-xs text-slate-600">
                    {rec.quarter} {rec.year}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-700">
                    <span className="font-semibold">{rec.hoursLogged}h</span> · {rec.impactPoints} pts
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge status={rec.status} />
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">
                    {rec.adminScore !== null && rec.adminScore !== undefined ? (
                      <div>
                        <span className="font-mono-code font-bold text-emerald-700">
                          {rec.adminScore}/100
                        </span>
                        {rec.adminNotes && <div className="mt-0.5 text-slate-500">{rec.adminNotes}</div>}
                      </div>
                    ) : (
                      <span className="text-slate-400">Awaiting review</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-Over Drawer: Log Work Contribution */}
      <SlideOverDrawer
        open={showModal}
        onClose={() => setShowModal(false)}
        title="Log New Work Contribution"
        subtitle="Submit your completed project, feature, or milestone for Admin score verification."
      >
        <form onSubmit={handleLogWork} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Deliverable Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Customer Billing Webhook Resilience"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600">Date</label>
              <input
                type="date"
                value={form.workDate}
                onChange={(e) => setForm({ ...form, workDate: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600">
                Hours Logged *
              </label>
              <input
                type="number"
                min="0.5"
                step="0.5"
                required
                value={form.hoursLogged}
                onChange={(e) => setForm({ ...form, hoursLogged: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600">
                Impact Estimate (1–100)
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={form.impactPoints}
                onChange={(e) => setForm({ ...form, impactPoints: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Deliverable / PR / Doc Link
            </label>
            <input
              type="text"
              value={form.deliverableUrl}
              onChange={(e) => setForm({ ...form, deliverableUrl: e.target.value })}
              placeholder="https://github.com/..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Outcome &amp; Impact Description *
            </label>
            <textarea
              rows={4}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Summarize what was achieved and measurable impact..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
            />
          </div>

          <div className="flex justify-end gap-2.5 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#071E22] px-5 py-2 text-sm font-bold text-white hover:bg-teal-900 disabled:opacity-60"
            >
              {submitting ? 'Submitting…' : 'Submit Contribution'}
            </button>
          </div>
        </form>
      </SlideOverDrawer>
    </div>
  );
}
