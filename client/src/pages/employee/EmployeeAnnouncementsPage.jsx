import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Megaphone, Pin } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Badge from '../../components/shared/Badge';

export default function EmployeeAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const loadAnnouncements = useCallback(async () => {
    try {
      const res = await apiRequest('/employee/announcements');
      setAnnouncements(res.announcements || []);
    } catch (err) {
      addToast(err.message || 'Failed to load announcements', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadAnnouncements();
  }, [loadAnnouncements]);

  const handleAcknowledge = async (id) => {
    try {
      await apiRequest(`/employee/announcements/${id}/acknowledge`, { method: 'POST' });
      addToast('Marked as read & acknowledged!');
      loadAnnouncements();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const categories = ['All', ...new Set(announcements.map((a) => a.category))];
  const visible =
    filter === 'All' ? announcements : announcements.filter((a) => a.category === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#062326] text-teal-300">
            <Megaphone className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-extrabold text-slate-950">
              Company Announcements &amp; Broadcasts
            </h2>
            <p className="text-xs font-medium text-slate-600">
              Live official notices published from the Admin Command Portal.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                filter === cat
                  ? 'bg-slate-950 text-white'
                  : 'bg-slate-200 text-slate-800 hover:bg-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-slate-200/70" />
      ) : (
        <div className="space-y-4">
          {visible.map((ann) => (
            <article
              key={ann._id}
              className={`rounded-2xl border p-6 shadow-sm transition ${
                ann.pinned
                  ? 'border-2 border-blue-500 bg-gradient-to-r from-blue-50 via-white to-white'
                  : 'border-slate-300 bg-white'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {ann.pinned && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                      <Pin className="h-3 w-3" /> Pinned
                    </span>
                  )}
                  <Badge status={ann.priority} />
                  <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    {ann.category}
                  </span>
                  <span className="text-xs text-slate-400">
                    Audience: {ann.targetDepartment}
                  </span>
                </div>
                <span className="text-xs text-slate-400">
                  {new Date(ann.createdAt).toLocaleDateString()}
                </span>
              </div>

              <h3 className="mt-3 font-display text-lg font-bold text-slate-900">{ann.title}</h3>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {ann.content}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs">
                <span className="text-slate-500">
                  Published by{' '}
                  <span className="font-semibold text-slate-800">
                    {ann.createdBy?.fullName || 'Company Admin'}
                  </span>{' '}
                  · {ann.acknowledgementCount} acknowledged
                </span>

                {ann.isAcknowledged ? (
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 font-semibold text-emerald-700 border border-emerald-200">
                    <CheckCircle2 className="h-4 w-4" /> Acknowledged
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleAcknowledge(ann._id)}
                    className="rounded-xl bg-teal-700 px-4 py-1.5 font-bold text-white hover:bg-teal-800"
                  >
                    Acknowledge Notice
                  </button>
                )}
              </div>
            </article>
          ))}
          {visible.length === 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              No announcements in this category yet.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
