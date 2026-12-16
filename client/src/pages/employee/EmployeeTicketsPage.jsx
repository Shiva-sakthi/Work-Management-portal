import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  HelpCircle,
  Lock,
  MessageSquare,
  Send,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Badge from '../../components/shared/Badge';

const TYPE_CONFIG = {
  query: {
    label: 'Raise a Query',
    desc: 'Ask HR, Payroll, IT, or Leadership about policies or projects',
    icon: HelpCircle,
    subCategories: ['Payroll & Benefits', 'HR Policy', 'Project Clarity', 'IT Access & Tools'],
    accent: 'border-2 border-cyan-600 bg-cyan-50 text-cyan-950 shadow-sm',
  },
  permission: {
    label: 'Request Permission',
    desc: 'Leave, Work-From-Home, Half-Day, or Shift adjustments',
    icon: CalendarClock,
    subCategories: ['Work From Home', 'Annual / Sick Leave', 'Half-Day / Early Leave', 'Shift Swap'],
    accent: 'border-2 border-amber-500 bg-amber-50 text-amber-950 shadow-sm',
  },
  complaint: {
    label: 'File a Complaint',
    desc: 'Report workplace issues, hardware blockers, or confidential grievances',
    icon: AlertTriangle,
    subCategories: ['IT / Hardware', 'Facilities & Office', 'Workplace Conduct', 'Management Escalation'],
    accent: 'border-2 border-rose-600 bg-rose-50 text-rose-950 shadow-sm',
  },
};

export default function EmployeeTicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [filterType, setFilterType] = useState('all');
  const [replyText, setReplyText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useToast();

  const [form, setForm] = useState({
    type: 'query',
    subCategory: 'Payroll & Benefits',
    subject: '',
    description: '',
    priority: 'medium',
    isConfidential: false,
    startDate: '',
    endDate: '',
    durationLabel: '',
  });

  const loadTickets = useCallback(async () => {
    try {
      const res = await apiRequest('/employee/tickets');
      setTickets(res.tickets || []);
      setSelectedTicket((prev) =>
        prev ? res.tickets.find((t) => t._id === prev._id) || res.tickets[0] || null : res.tickets[0] || null
      );
    } catch (err) {
      addToast(err.message || 'Failed to load tickets', 'error');
    }
  }, [addToast]);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const selectType = (type) => {
    setForm((prev) => ({
      ...prev,
      type,
      subCategory: TYPE_CONFIG[type].subCategories[0],
      priority: type === 'complaint' ? 'high' : 'medium',
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiRequest('/employee/tickets', {
        method: 'POST',
        body: JSON.stringify({
          type: form.type,
          subCategory: form.subCategory,
          subject: form.subject,
          description: form.description,
          priority: form.priority,
          isConfidential: form.type === 'complaint' ? form.isConfidential : false,
          permissionDates:
            form.type === 'permission'
              ? {
                  startDate: form.startDate,
                  endDate: form.endDate,
                  durationLabel: form.durationLabel,
                }
              : undefined,
        }),
      });
      addToast(res.message);
      setForm((prev) => ({
        ...prev,
        subject: '',
        description: '',
        startDate: '',
        endDate: '',
        durationLabel: '',
        isConfidential: false,
      }));
      await loadTickets();
      setSelectedTicket(res.ticket);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedTicket) return;
    try {
      const res = await apiRequest(`/employee/tickets/${selectedTicket._id}/reply`, {
        method: 'POST',
        body: JSON.stringify({ message: replyText }),
      });
      setReplyText('');
      setSelectedTicket(res.ticket);
      loadTickets();
      addToast('Message sent to Admin Desk.');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const visibleTickets =
    filterType === 'all' ? tickets : tickets.filter((t) => t.type === filterType);

  return (
    <div className="space-y-6">
      {/* 3-Lane Composer */}
      <div className="rounded-3xl border border-slate-300 bg-white p-6 shadow-sm">
        <h2 className="font-display text-lg font-extrabold text-slate-950">
          Queries, Permissions &amp; Complaints Resolution Desk
        </h2>
        <p className="mt-1 text-xs font-medium text-slate-600">
          Select a request lane below. All submissions receive tracked ticket IDs and direct Admin responses.
        </p>

        {/* Lane Selector Cards */}
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {Object.entries(TYPE_CONFIG).map(([key, cfg]) => {
            const Icon = cfg.icon;
            const active = form.type === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => selectType(key)}
                className={`rounded-2xl border p-4 text-left transition ${
                  active
                    ? `${cfg.accent} ring-2 ring-indigo-500/30`
                    : 'border-slate-200 bg-slate-50/60 hover:bg-slate-100/70'
                }`}
              >
                <div className="flex items-center gap-2 font-display text-sm font-bold">
                  <Icon className="h-4.5 w-4.5" />
                  {cfg.label}
                </div>
                <p className="mt-1 text-xs opacity-80">{cfg.desc}</p>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="mt-5 grid gap-4 md:grid-cols-12">
          <div className="md:col-span-4">
            <label className="block text-xs font-semibold uppercase text-slate-500">Category</label>
            <select
              value={form.subCategory}
              onChange={(e) => setForm({ ...form, subCategory: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
            >
              {TYPE_CONFIG[form.type].subCategories.map((sc) => (
                <option key={sc} value={sc}>
                  {sc}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-5">
            <label className="block text-xs font-semibold uppercase text-slate-500">Subject *</label>
            <input
              type="text"
              required
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder={`Brief summary of your ${form.type}`}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div className="md:col-span-3">
            <label className="block text-xs font-semibold uppercase text-slate-500">Priority</label>
            <select
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>

          {form.type === 'permission' && (
            <>
              <div className="md:col-span-4">
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  Start Date
                </label>
                <input
                  type="date"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none"
                />
              </div>
              <div className="md:col-span-4">
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  End Date
                </label>
                <input
                  type="date"
                  value={form.endDate}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none"
                />
              </div>
              <div className="md:col-span-4">
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  Duration / Time Window
                </label>
                <input
                  type="text"
                  value={form.durationLabel}
                  onChange={(e) => setForm({ ...form, durationLabel: e.target.value })}
                  placeholder="e.g. 2 Days or Half-Day PM"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none"
                />
              </div>
            </>
          )}

          <div className="md:col-span-12">
            <label className="block text-xs font-semibold uppercase text-slate-500">
              Detailed Explanation *
            </label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Provide complete context so the Admin team can resolve or approve promptly..."
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 md:col-span-12">
            {form.type === 'complaint' ? (
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-800">
                <input
                  type="checkbox"
                  checked={form.isConfidential}
                  onChange={(e) => setForm({ ...form, isConfidential: e.target.checked })}
                  className="h-4 w-4 accent-rose-600"
                />
                <Lock className="h-3.5 w-3.5" />
                Mark as Confidential Executive Grievance
              </label>
            ) : (
              <span className="text-xs text-slate-400">Standard 24-hour Admin SLA</span>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#062326] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-teal-900 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting ? 'Submitting…' : `Submit ${form.type.charAt(0).toUpperCase() + form.type.slice(1)}`}
            </button>
          </div>
        </form>
      </div>

      {/* Ticket List & Conversation Drawer */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-300 bg-white p-5 shadow-sm lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <h3 className="font-display text-sm font-bold text-slate-900">
              My Submissions ({visibleTickets.length})
            </h3>
            <div className="flex gap-1">
              {['all', 'query', 'permission', 'complaint'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setFilterType(t)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold capitalize transition ${
                    filterType === t
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 space-y-2.5 max-h-[440px] overflow-y-auto pr-1">
            {visibleTickets.map((t) => (
              <button
                key={t._id}
                type="button"
                onClick={() => setSelectedTicket(t)}
                className={`w-full rounded-xl border p-3.5 text-left transition ${
                  selectedTicket?._id === t._id
                    ? 'border-indigo-400 bg-indigo-50/50'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-code text-[11px] font-bold text-slate-500">
                    {t.ticketCode}
                  </span>
                  <Badge status={t.status} />
                </div>
                <div className="mt-1.5 font-semibold text-sm text-slate-900 line-clamp-1">
                  {t.subject}
                </div>
                <div className="mt-1.5 flex items-center gap-2">
                  <Badge status={t.type} />
                  <span className="text-[11px] text-slate-500">{t.subCategory}</span>
                </div>
              </button>
            ))}
            {visibleTickets.length === 0 && (
              <p className="py-10 text-center text-xs text-slate-500">No submissions in this category.</p>
            )}
          </div>
        </div>

        {/* Detail Thread */}
        <div className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm lg:col-span-7">
          {selectedTicket ? (
            <div className="flex h-full flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-code text-xs font-bold text-indigo-700">
                        {selectedTicket.ticketCode}
                      </span>
                      <Badge status={selectedTicket.type} />
                      <Badge status={selectedTicket.priority} />
                      {selectedTicket.isConfidential && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-800">
                          <Lock className="h-3 w-3" /> Confidential
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 font-display text-lg font-bold text-slate-900">
                      {selectedTicket.subject}
                    </h3>
                  </div>
                  <Badge status={selectedTicket.status} />
                </div>

                {selectedTicket.type === 'permission' && selectedTicket.permissionDates?.startDate && (
                  <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900">
                    Permission Window: <span className="font-bold">{selectedTicket.permissionDates.startDate}</span> to{' '}
                    <span className="font-bold">{selectedTicket.permissionDates.endDate || selectedTicket.permissionDates.startDate}</span>{' '}
                    {selectedTicket.permissionDates.durationLabel && `(${selectedTicket.permissionDates.durationLabel})`}
                  </div>
                )}

                <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                  {selectedTicket.description}
                </p>

                {/* Conversation */}
                <div className="mt-5">
                  <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <MessageSquare className="h-3.5 w-3.5" /> Resolution Thread
                  </h4>
                  <div className="mt-3 space-y-2.5 max-h-56 overflow-y-auto">
                    {(selectedTicket.responses || []).map((r, i) => (
                      <div
                        key={r._id || i}
                        className={`rounded-xl border p-3 text-sm ${
                          r.senderRole === 'admin'
                            ? 'border-indigo-200 bg-indigo-50/70'
                            : 'border-slate-200 bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-900">
                            {r.senderName}{' '}
                            <span className="ml-1 rounded bg-white px-1.5 py-0.5 text-[10px] uppercase text-indigo-700">
                              {r.senderRole}
                            </span>
                          </span>
                          <span className="text-slate-400">
                            {new Date(r.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="mt-1 text-slate-700">{r.message}</p>
                      </div>
                    ))}
                    {(!selectedTicket.responses || selectedTicket.responses.length === 0) && (
                      <p className="text-xs italic text-slate-400">
                        Awaiting initial response from the Admin Desk.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <form onSubmit={handleReply} className="mt-5 flex gap-2 border-t border-slate-100 pt-4">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Add a follow-up comment…"
                  className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  Send
                </button>
              </form>
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center text-sm text-slate-400">
              Select a submission to inspect status and Admin replies.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
