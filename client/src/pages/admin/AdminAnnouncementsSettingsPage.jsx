import React, { useCallback, useEffect, useState } from 'react';
import { Compass, Megaphone, Pin, Save, Send, Trash2 } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Badge from '../../components/shared/Badge';

const DEPARTMENTS = [
  'All',
  'Engineering',
  'Design',
  'Product',
  'Sales & Growth',
  'Operations',
  'People & HR',
  'Finance',
];

export default function AdminAnnouncementsSettingsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [annForm, setAnnForm] = useState({
    title: '',
    content: '',
    category: 'Company News',
    priority: 'normal',
    targetDepartment: 'All',
    pinned: false,
  });

  const [settingsForm, setSettingsForm] = useState({
    companyName: 'PulseWork Technologies',
    adminDomainsText: '',
    employeeDomainsText: '',
    allowOpenEmployeeDomains: true,
    annualAwardHeadline: '',
  });
  const { addToast } = useToast();

  const loadAll = useCallback(async () => {
    try {
      const [aRes, sRes] = await Promise.all([
        apiRequest('/admin/announcements'),
        apiRequest('/admin/settings'),
      ]);
      setAnnouncements(aRes.announcements || []);
      const s = sRes.settings;
      if (s) {
        setSettingsForm({
          companyName: s.companyName || 'PulseWork Technologies',
          adminDomainsText: (s.adminDomains || []).join(', '),
          employeeDomainsText: (s.employeeDomains || []).join(', '),
          allowOpenEmployeeDomains: Boolean(s.allowOpenEmployeeDomains),
          annualAwardHeadline: s.annualAwardHeadline || '',
        });
      }
    } catch (err) {
      addToast(err.message || 'Failed to load announcements or settings', 'error');
    }
  }, [addToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handlePublishAnnouncement = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/admin/announcements', {
        method: 'POST',
        body: JSON.stringify(annForm),
      });
      addToast(res.message);
      setAnnForm({
        title: '',
        content: '',
        category: 'Company News',
        priority: 'normal',
        targetDepartment: 'All',
        pinned: false,
      });
      loadAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const togglePin = async (ann) => {
    try {
      await apiRequest(`/admin/announcements/${ann._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ pinned: !ann.pinned }),
      });
      loadAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const deleteAnn = async (id) => {
    try {
      await apiRequest(`/admin/announcements/${id}`, { method: 'DELETE' });
      addToast('Announcement deleted.');
      loadAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({
          companyName: settingsForm.companyName,
          adminDomains: settingsForm.adminDomainsText.split(',').map((s) => s.trim()).filter(Boolean),
          employeeDomains: settingsForm.employeeDomainsText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          allowOpenEmployeeDomains: settingsForm.allowOpenEmployeeDomains,
          annualAwardHeadline: settingsForm.annualAwardHeadline,
        }),
      });
      addToast(res.message);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Publish & Manage Announcements */}
      <div className="space-y-6 lg:col-span-7">
        <form
          onSubmit={handlePublishAnnouncement}
          className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center gap-2.5">
            <Megaphone className="h-5 w-5 text-blue-700" />
            <div>
              <h2 className="font-display text-base font-extrabold text-slate-950">
                Broadcast Company Announcement
              </h2>
              <p className="text-xs font-medium text-slate-600">
                Appears immediately in the Employee Portal with acknowledgement tracking.
              </p>
            </div>
          </div>

          <input
            type="text"
            required
            value={annForm.title}
            onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
            placeholder="Announcement Headline *"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
          />

          <div className="grid gap-3 sm:grid-cols-3">
            <select
              value={annForm.category}
              onChange={(e) => setAnnForm({ ...annForm, category: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium"
            >
              <option value="Company News">Company News</option>
              <option value="Policy Update">Policy Update</option>
              <option value="Recognition">Recognition</option>
              <option value="Event">Event</option>
              <option value="Urgent Notice">Urgent Notice</option>
            </select>

            <select
              value={annForm.priority}
              onChange={(e) => setAnnForm({ ...annForm, priority: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium"
            >
              <option value="normal">Normal Priority</option>
              <option value="important">Important</option>
              <option value="celebration">Celebration</option>
              <option value="urgent">Urgent</option>
            </select>

            <select
              value={annForm.targetDepartment}
              onChange={(e) => setAnnForm({ ...annForm, targetDepartment: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium"
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  Audience: {d}
                </option>
              ))}
            </select>
          </div>

          <textarea
            rows={3}
            required
            value={annForm.content}
            onChange={(e) => setAnnForm({ ...annForm, content: e.target.value })}
            placeholder="Write the official company notice..."
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
          />

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={annForm.pinned}
                onChange={(e) => setAnnForm({ ...annForm, pinned: e.target.checked })}
                className="h-4 w-4 accent-indigo-600"
              />
              Pin announcement at top of Employee feed
            </label>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-800"
            >
              <Send className="h-3.5 w-3.5" /> Publish Announcement
            </button>
          </div>
        </form>

        {/* Published Feed */}
        <div className="space-y-3">
          {announcements.map((ann) => (
            <div key={ann._id} className="rounded-2xl border border-slate-300 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge status={ann.priority} />
                  <span className="text-xs font-semibold text-slate-600">{ann.category}</span>
                  <span className="text-xs text-slate-400">· Audience: {ann.targetDepartment}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => togglePin(ann)}
                    className={`rounded-lg p-1.5 ${
                      ann.pinned
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'text-slate-400 hover:bg-slate-100'
                    }`}
                    title="Toggle Pin"
                  >
                    <Pin className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteAnn(ann._id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <h3 className="mt-2 font-display text-sm font-bold text-slate-900">{ann.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{ann.content}</p>
              <div className="mt-2 text-[11px] font-medium text-emerald-700">
                {ann.acknowledgementCount} employee acknowledgements
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right: Domain Routing Engine Rules */}
      <div className="lg:col-span-5">
        <form
          onSubmit={handleSaveSettings}
          className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center gap-2.5">
            <Compass className="h-5 w-5 text-blue-700" />
            <div>
              <h2 className="font-display text-base font-extrabold text-slate-950">
                Domain Routing &amp; Org Settings
              </h2>
              <p className="text-xs font-medium text-slate-600">
                Controls which email domains route users to Admin vs Employee portals.
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500">
              Company Name
            </label>
            <input
              type="text"
              value={settingsForm.companyName}
              onChange={(e) => setSettingsForm({ ...settingsForm, companyName: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500">
              Admin Domains (comma separated)
            </label>
            <textarea
              rows={2}
              value={settingsForm.adminDomainsText}
              onChange={(e) => setSettingsForm({ ...settingsForm, adminDomainsText: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 font-mono-code text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500">
              Verified Employee Domains (comma separated)
            </label>
            <textarea
              rows={3}
              value={settingsForm.employeeDomainsText}
              onChange={(e) => setSettingsForm({ ...settingsForm, employeeDomainsText: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 font-mono-code text-xs"
            />
          </div>

          <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={settingsForm.allowOpenEmployeeDomains}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, allowOpenEmployeeDomains: e.target.checked })
              }
              className="mt-0.5 h-4 w-4 accent-indigo-600"
            />
            <span>
              <strong>Allow external onboarding domains</strong> (e.g. Gmail/custom domains route to Employee Portal pending Admin approval)
            </span>
          </label>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Save className="h-4 w-4" /> Save Domain Rules
          </button>
        </form>
      </div>
    </div>
  );
}
