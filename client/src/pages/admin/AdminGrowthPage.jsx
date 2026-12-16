import React, { useCallback, useEffect, useState } from 'react';
import {
  ComposedChart,
  Area,
  Bar,
  Line,
  LineChart,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { Plus, TrendingUp } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function AdminGrowthPage() {
  const [metrics, setMetrics] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    period: 'Q1 2027',
    year: 2027,
    quarterNumber: 1,
    revenueMillions: 12.6,
    growthPercent: 43,
    headcount: 90,
    targetHeadcount: 92,
    productivityIndex: 96,
    clientSatisfaction: 97,
    milestoneHighlight: '',
  });
  const { addToast } = useToast();

  const loadMetrics = useCallback(async () => {
    try {
      const res = await apiRequest('/admin/growth');
      setMetrics(res.metrics || []);
    } catch (err) {
      addToast(err.message || 'Failed to load company growth metrics', 'error');
    }
  }, [addToast]);

  useEffect(() => {
    loadMetrics();
  }, [loadMetrics]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/admin/growth', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      addToast(res.message);
      setShowForm(false);
      loadMetrics();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#070B16] text-amber-300">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-extrabold text-slate-950">
              Company Growth &amp; Scaling Analytics
            </h2>
            <p className="text-xs font-medium text-slate-600">
              Track quarterly revenue velocity, headcount scaling, workforce productivity, and CSAT.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-800"
        >
          <Plus className="h-4 w-4" />
          Log / Update Quarter Metric
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-indigo-200 bg-white p-6 shadow-xs space-y-4"
        >
          <h3 className="font-display text-sm font-bold text-slate-900">
            Save Quarterly Company Growth Record
          </h3>
          <div className="grid gap-3 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500">Period Label</label>
              <input
                type="text"
                required
                value={form.period}
                onChange={(e) => setForm({ ...form, period: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500">Year</label>
              <input
                type="number"
                required
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500">Quarter (1–4)</label>
              <input
                type="number"
                min="1"
                max="4"
                required
                value={form.quarterNumber}
                onChange={(e) => setForm({ ...form, quarterNumber: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500">Revenue ($M)</label>
              <input
                type="number"
                step="0.1"
                value={form.revenueMillions}
                onChange={(e) => setForm({ ...form, revenueMillions: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500">YoY Growth (%)</label>
              <input
                type="number"
                value={form.growthPercent}
                onChange={(e) => setForm({ ...form, growthPercent: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500">Headcount</label>
              <input
                type="number"
                value={form.headcount}
                onChange={(e) => setForm({ ...form, headcount: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500">Productivity Index</label>
              <input
                type="number"
                value={form.productivityIndex}
                onChange={(e) => setForm({ ...form, productivityIndex: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500">Client CSAT (%)</label>
              <input
                type="number"
                value={form.clientSatisfaction}
                onChange={(e) => setForm({ ...form, clientSatisfaction: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <input
              type="text"
              value={form.milestoneHighlight}
              onChange={(e) => setForm({ ...form, milestoneHighlight: e.target.value })}
              placeholder="Milestone Highlight (e.g. Launched Enterprise AI Suite)"
              className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <button
              type="submit"
              className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              Save Quarter
            </button>
          </div>
        </form>
      )}

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm">
          <h3 className="font-display text-base font-extrabold text-slate-950">
            Revenue ($M) vs Headcount Scaling
          </h3>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={metrics}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#334155', fontWeight: 600 }} />
                <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#334155', fontWeight: 600 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: '#334155', fontWeight: 600 }} />
                <Tooltip />
                <Bar yAxisId="right" dataKey="headcount" name="Headcount" fill="#94a3b8" radius={[6, 6, 0, 0]} />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="revenueMillions"
                  name="Revenue ($M)"
                  stroke="#1d4ed8"
                  fill="#1d4ed8"
                  fillOpacity={0.25}
                  strokeWidth={2.5}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm">
          <h3 className="font-display text-base font-extrabold text-slate-950">
            Productivity Index &amp; Client Satisfaction (%)
          </h3>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={metrics}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#334155', fontWeight: 600 }} />
                <YAxis domain={[70, 100]} tick={{ fontSize: 11, fill: '#334155', fontWeight: 600 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="productivityIndex"
                  name="Productivity Index"
                  stroke="#0f766e"
                  strokeWidth={3}
                />
                <Line
                  type="monotone"
                  dataKey="clientSatisfaction"
                  name="CSAT %"
                  stroke="#d97706"
                  strokeWidth={3}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Milestones Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-5">
          <h3 className="font-display text-base font-extrabold text-slate-950">
            Quarterly Milestone Ledger
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-900 text-xs font-bold uppercase tracking-wider text-slate-100">
              <tr>
                <th className="px-5 py-3.5">Quarter</th>
                <th className="px-5 py-3.5">Revenue</th>
                <th className="px-5 py-3.5">YoY Growth</th>
                <th className="px-5 py-3.5">Headcount</th>
                <th className="px-5 py-3.5">Productivity · CSAT</th>
                <th className="px-5 py-3.5">Strategic Milestone</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {metrics.map((m) => (
                <tr key={m._id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-mono-code font-bold text-slate-900">{m.period}</td>
                  <td className="px-5 py-3.5 font-semibold text-indigo-700">${m.revenueMillions}M</td>
                  <td className="px-5 py-3.5 font-semibold text-emerald-600">+{m.growthPercent}%</td>
                  <td className="px-5 py-3.5 text-slate-700">
                    {m.headcount} / {m.targetHeadcount}
                  </td>
                  <td className="px-5 py-3.5 font-mono-code text-xs text-slate-600">
                    {m.productivityIndex} · {m.clientSatisfaction}%
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">{m.milestoneHighlight}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
