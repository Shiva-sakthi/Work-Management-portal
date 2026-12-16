import React, { useCallback, useEffect, useState } from 'react';
import { Lock, MessageSquare, Send } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Avatar from '../../components/shared/Avatar';
import Badge from '../../components/shared/Badge';

export default function AdminTicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [reply, setReply] = useState('');
  const { addToast } = useToast();

  const loadTickets = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (typeFilter !== 'all') params.set('type', typeFilter);
      if (statusFilter !== 'all') params.set('status', statusFilter);
      const res = await apiRequest(`/admin/tickets?${params.toString()}`);
      setTickets(res.tickets || []);
      setSelected((prev) =>
        prev ? res.tickets.find((t) => t._id === prev._id) || res.tickets[0] || null : res.tickets[0] || null
      );
    } catch (err) {
      addToast(err.message || 'Failed to load tickets', 'error');
    }
  }, [typeFilter, statusFilter, addToast]);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const handleAction = async (statusUpdate, includeMessage = true) => {
    if (!selected) return;
    try {
      const res = await apiRequest(`/admin/tickets/${selected._id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: statusUpdate || selected.status,
          responseMessage: includeMessage ? reply : '',
        }),
      });
      addToast(res.message);
      setReply('');
      setSelected(res.ticket);
      loadTickets();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap gap-1.5">
          {['all', 'query', 'permission', 'complaint'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold capitalize ${
                typeFilter === t ? 'bg-slate-950 text-white' : 'bg-slate-200 text-slate-800'
              }`}
            >
              {t === 'all' ? 'All Lanes' : `${t}s`}
            </button>
          ))}
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900"
        >
          <option value="all">All Statuses</option>
          <option value="open">Open</option>
          <option value="in_review">In Review</option>
          <option value="approved">Approved</option>
          <option value="resolved">Resolved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {/* Master-Detail View */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-300 bg-white p-4 shadow-sm lg:col-span-5">
          <div className="space-y-2.5 max-h-[580px] overflow-y-auto pr-1">
            {tickets.map((t) => (
              <button
                key={t._id}
                type="button"
                onClick={() => setSelected(t)}
                className={`w-full rounded-xl border p-3.5 text-left transition ${
                  selected?._id === t._id
                    ? 'border-indigo-400 bg-indigo-50/60'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-code text-[11px] font-bold text-slate-500">
                    {t.ticketCode}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {t.isConfidential && <Lock className="h-3.5 w-3.5 text-rose-600" />}
                    <Badge status={t.status} />
                  </div>
                </div>
                <div className="mt-1.5 font-semibold text-sm text-slate-900 line-clamp-1">
                  {t.subject}
                </div>
                <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
                  <span>{t.employee?.fullName}</span>
                  <Badge status={t.type} />
                </div>
              </button>
            ))}
            {tickets.length === 0 && (
              <p className="py-10 text-center text-xs text-slate-500">No tickets match this filter.</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm lg:col-span-7">
          {selected ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <Avatar
                    name={selected.employee?.fullName || 'Emp'}
                    color={selected.employee?.avatarColor}
                    size="md"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-code text-xs font-bold text-indigo-700">
                        {selected.ticketCode}
                      </span>
                      <Badge status={selected.type} />
                      <Badge status={selected.priority} />
                      <Badge status={selected.status} />
                    </div>
                    <h3 className="mt-1 font-display text-lg font-bold text-slate-900">
                      {selected.subject}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Raised by {selected.employee?.fullName} ({selected.employee?.department}) ·{' '}
                      {selected.subCategory}
                    </p>
                  </div>
                </div>
              </div>

              {selected.type === 'permission' && selected.permissionDates?.startDate && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900">
                  Requested Dates: {selected.permissionDates.startDate} to{' '}
                  {selected.permissionDates.endDate || selected.permissionDates.startDate}{' '}
                  {selected.permissionDates.durationLabel && `(${selected.permissionDates.durationLabel})`}
                </div>
              )}

              <div className="rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                {selected.description}
              </div>

              {/* Conversation Thread */}
              <div>
                <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <MessageSquare className="h-3.5 w-3.5" /> Official Thread
                </h4>
                <div className="mt-2.5 space-y-2 max-h-48 overflow-y-auto">
                  {(selected.responses || []).map((r, i) => (
                    <div
                      key={r._id || i}
                      className={`rounded-xl border p-3 text-xs ${
                        r.senderRole === 'admin'
                          ? 'border-indigo-200 bg-indigo-50/70'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="flex justify-between font-bold text-slate-800">
                        <span>{r.senderName} ({r.senderRole})</span>
                        <span className="font-normal text-slate-400">
                          {new Date(r.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="mt-1 text-slate-700">{r.message}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Admin Resolution Bar */}
              <div className="space-y-3 border-t border-slate-100 pt-4">
                <textarea
                  rows={2}
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Write an official Admin response or decision note…"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleAction('in_review')}
                      className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                    >
                      Mark In Review
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAction(selected.type === 'permission' ? 'approved' : 'resolved')}
                      className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      {selected.type === 'permission' ? 'Approve Permission' : 'Mark Resolved'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAction('rejected')}
                      className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      Decline
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAction(selected.status, true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    <Send className="h-3.5 w-3.5" /> Send Reply
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center text-sm text-slate-400">
              Select a ticket from the list to inspect and resolve.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
