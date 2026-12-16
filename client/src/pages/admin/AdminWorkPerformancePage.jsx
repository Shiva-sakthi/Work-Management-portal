import React, { useCallback, useEffect, useState } from 'react';
import { Award, CheckCircle2, ClipboardCheck, Plus, Star } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Avatar from '../../components/shared/Avatar';
import Badge from '../../components/shared/Badge';
import SlideOverDrawer from '../../components/shared/SlideOverDrawer';

export default function AdminWorkPerformancePage() {
  const [tab, setTab] = useState('work'); // 'work' | 'reviews'
  const [workRecords, setWorkRecords] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');

  const [verifyTarget, setVerifyTarget] = useState(null);
  const [verifyForm, setVerifyForm] = useState({ status: 'verified', adminScore: '92', adminNotes: '' });

  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    employeeId: '',
    year: 2026,
    period: 'Annual',
    quality: 90,
    velocity: 88,
    collaboration: 90,
    ownership: 89,
    innovation: 87,
    goalsCompleted: 5,
    goalsTotal: 5,
    strengths: '',
    growthAreas: '',
    managerRemarks: '',
    awardTag: '',
  });
  const { addToast } = useToast();

  const loadData = useCallback(async () => {
    try {
      const [wRes, pRes, eRes] = await Promise.all([
        apiRequest('/admin/work-records'),
        apiRequest('/admin/performance?year=2026'),
        apiRequest('/admin/employees?status=approved'),
      ]);
      setWorkRecords(wRes.records || []);
      setReviews(pRes.reviews || []);
      setEmployees(eRes.employees || []);
      if (eRes.employees?.length > 0 && !reviewForm.employeeId) {
        setReviewForm((prev) => ({ ...prev, employeeId: eRes.employees[0]._id }));
      }
    } catch (err) {
      addToast(err.message || 'Failed to load work & review records', 'error');
    }
  }, [addToast, reviewForm.employeeId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest(`/admin/work-records/${verifyTarget._id}/verify`, {
        method: 'PATCH',
        body: JSON.stringify(verifyForm),
      });
      addToast(res.message);
      setVerifyTarget(null);
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleSaveReview = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/admin/performance', {
        method: 'POST',
        body: JSON.stringify({
          employeeId: reviewForm.employeeId,
          year: Number(reviewForm.year),
          period: reviewForm.period,
          metrics: {
            quality: Number(reviewForm.quality),
            velocity: Number(reviewForm.velocity),
            collaboration: Number(reviewForm.collaboration),
            ownership: Number(reviewForm.ownership),
            innovation: Number(reviewForm.innovation),
          },
          goalsCompleted: Number(reviewForm.goalsCompleted),
          goalsTotal: Number(reviewForm.goalsTotal),
          strengths: reviewForm.strengths,
          growthAreas: reviewForm.growthAreas,
          managerRemarks: reviewForm.managerRemarks,
          awardTag: reviewForm.awardTag,
        }),
      });
      addToast(res.message);
      setShowReviewModal(false);
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const filteredWork =
    statusFilter === 'all' ? workRecords : workRecords.filter((w) => w.status === statusFilter);

  return (
    <div className="space-y-6">
      {/* Top Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm">
        <div className="flex gap-2 rounded-xl border border-slate-300 bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setTab('work')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition ${
              tab === 'work' ? 'bg-slate-950 text-white shadow-xs' : 'text-slate-700'
            }`}
          >
            <ClipboardCheck className="h-4 w-4" />
            Employee Work Records ({workRecords.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('reviews')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition ${
              tab === 'reviews' ? 'bg-slate-950 text-white shadow-xs' : 'text-slate-700'
            }`}
          >
            <Star className="h-4 w-4" />
            Performance Evaluations ({reviews.length})
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowReviewModal(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-blue-800"
        >
          <Plus className="h-4 w-4" />
          Grade / Evaluate Employee
        </button>
      </div>

      {tab === 'work' ? (
        <div className="overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5">
            <h3 className="font-display text-base font-extrabold text-slate-950">
              Company-Wide Work Contributions
            </h3>
            <div className="flex gap-1.5">
              {['all', 'submitted', 'verified', 'needs_revision'].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatusFilter(s)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold capitalize ${
                    statusFilter === s ? 'bg-slate-950 text-white' : 'bg-slate-200 text-slate-800'
                  }`}
                >
                  {s.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-900 text-xs font-bold uppercase tracking-wider text-slate-100">
                <tr>
                  <th className="px-5 py-3.5">Employee</th>
                  <th className="px-5 py-3.5">Deliverable</th>
                  <th className="px-5 py-3.5">Category &amp; Period</th>
                  <th className="px-5 py-3.5">Hours / Impact</th>
                  <th className="px-5 py-3.5">Status &amp; Score</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredWork.map((w) => (
                  <tr key={w._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <Avatar
                          name={w.employee?.fullName || 'Emp'}
                          color={w.employee?.avatarColor}
                          size="sm"
                        />
                        <div>
                          <div className="font-semibold text-slate-900">
                            {w.employee?.fullName}
                          </div>
                          <div className="text-xs text-slate-500">{w.employee?.department}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 max-w-xs">
                      <div className="font-semibold text-slate-900">{w.title}</div>
                      <div className="mt-0.5 line-clamp-1 text-xs text-slate-500">{w.description}</div>
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      <div className="font-medium text-slate-700">{w.category}</div>
                      <div className="font-mono-code text-slate-400">
                        {w.quarter} {w.year}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-700">
                      <span className="font-semibold">{w.hoursLogged}h</span> · {w.impactPoints} pts
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <Badge status={w.status} />
                        {typeof w.adminScore === 'number' && (
                          <span className="font-mono-code text-xs font-bold text-slate-800">
                            {w.adminScore}/100
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setVerifyTarget(w);
                          setVerifyForm({
                            status: w.status === 'submitted' ? 'verified' : w.status,
                            adminScore: String(w.adminScore ?? 92),
                            adminNotes: w.adminNotes || '',
                          });
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {w.status === 'submitted' ? 'Verify & Score' : 'Update Score'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((rev) => (
            <div key={rev._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Avatar
                    name={rev.employee?.fullName || 'Emp'}
                    color={rev.employee?.avatarColor}
                    size="sm"
                  />
                  <div>
                    <div className="font-semibold text-sm text-slate-900">
                      {rev.employee?.fullName}
                    </div>
                    <div className="text-xs text-slate-500">{rev.employee?.department}</div>
                  </div>
                </div>
                <span className="font-display text-2xl font-extrabold text-indigo-600">
                  {rev.overallScore}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-5 gap-1.5 text-center text-[11px]">
                {Object.entries(rev.metrics || {}).map(([k, v]) => (
                  <div key={k} className="rounded-lg bg-slate-50 p-1.5">
                    <div className="uppercase text-slate-400">{k.slice(0, 4)}</div>
                    <div className="font-mono-code font-bold text-slate-900">{v}</div>
                  </div>
                ))}
              </div>

              {rev.awardTag && (
                <div className="mt-3 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800 border border-amber-200">
                  <Award className="h-3.5 w-3.5" /> {rev.awardTag}
                </div>
              )}

              <p className="mt-3 text-xs leading-relaxed text-slate-600 line-clamp-2">
                {rev.managerRemarks || rev.strengths}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Slide-Over Drawer: Verify Work Record */}
      <SlideOverDrawer
        open={Boolean(verifyTarget)}
        onClose={() => setVerifyTarget(null)}
        title="Verify Employee Deliverable"
        subtitle={
          verifyTarget ? `${verifyTarget.title} — by ${verifyTarget.employee?.fullName}` : ''
        }
      >
        {verifyTarget && (
          <form onSubmit={handleVerifySubmit} className="space-y-5">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
              <div className="font-bold text-slate-900">{verifyTarget.category}</div>
              <p className="mt-1 leading-relaxed">{verifyTarget.description}</p>
              <div className="mt-2 font-mono-code font-semibold text-slate-600">
                {verifyTarget.hoursLogged}h logged · Est. Impact {verifyTarget.impactPoints} pts
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600">
                Verification Decision
              </label>
              <select
                value={verifyForm.status}
                onChange={(e) => setVerifyForm({ ...verifyForm, status: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
              >
                <option value="verified">Verified (Include in Annual Score)</option>
                <option value="needs_revision">Needs Revision</option>
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase text-slate-600">
                  Quality Score (0–100)
                </label>
                <span className="font-mono-code text-sm font-extrabold text-blue-700">
                  {verifyForm.adminScore} / 100
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={verifyForm.adminScore}
                onChange={(e) => setVerifyForm({ ...verifyForm, adminScore: e.target.value })}
                className="mt-2 w-full accent-blue-700"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600">
                Admin Feedback
              </label>
              <textarea
                rows={4}
                value={verifyForm.adminNotes}
                onChange={(e) => setVerifyForm({ ...verifyForm, adminNotes: e.target.value })}
                placeholder="Optional feedback on execution quality..."
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => setVerifyTarget(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                Save Verification
              </button>
            </div>
          </form>
        )}
      </SlideOverDrawer>

      {/* Slide-Over Drawer: Performance Evaluation */}
      <SlideOverDrawer
        open={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        title="Submit Performance Evaluation"
        subtitle="Updates KPI analytics and recalculates Annual Leaderboard standing."
        widthClass="max-w-xl"
      >
        <form onSubmit={handleSaveReview} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase text-slate-600">Employee</label>
              <select
                value={reviewForm.employeeId}
                onChange={(e) => setReviewForm({ ...reviewForm, employeeId: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                {employees.map((e) => (
                  <option key={e._id} value={e._id}>
                    {e.fullName} ({e.department})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600">Period</label>
              <select
                value={reviewForm.period}
                onChange={(e) => setReviewForm({ ...reviewForm, period: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="Annual">Annual 2026</option>
                <option value="Q4">Q4 2026</option>
                <option value="Q3">Q3 2026</option>
              </select>
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-600">
              KPI Dimension Scores
            </div>
            {['quality', 'velocity', 'collaboration', 'ownership', 'innovation'].map((k) => (
              <div key={k} className="grid grid-cols-12 items-center gap-3">
                <label className="col-span-4 text-xs font-bold capitalize text-slate-800">{k}</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={reviewForm[k]}
                  onChange={(e) => setReviewForm({ ...reviewForm, [k]: e.target.value })}
                  className="col-span-6 accent-blue-700"
                />
                <span className="col-span-2 text-right font-mono-code text-xs font-extrabold text-slate-950">
                  {reviewForm[k]}
                </span>
              </div>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600">Goals Done</label>
              <input
                type="number"
                min="0"
                value={reviewForm.goalsCompleted}
                onChange={(e) => setReviewForm({ ...reviewForm, goalsCompleted: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600">Total Goals</label>
              <input
                type="number"
                min="1"
                value={reviewForm.goalsTotal}
                onChange={(e) => setReviewForm({ ...reviewForm, goalsTotal: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600">Award Tag</label>
              <input
                type="text"
                value={reviewForm.awardTag}
                onChange={(e) => setReviewForm({ ...reviewForm, awardTag: e.target.value })}
                placeholder="Rising Star"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Manager Remarks &amp; Commendation
            </label>
            <textarea
              rows={3}
              value={reviewForm.managerRemarks}
              onChange={(e) => setReviewForm({ ...reviewForm, managerRemarks: e.target.value })}
              placeholder="Evaluation feedback..."
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={() => setShowReviewModal(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-700 px-5 py-2 text-xs font-bold text-white hover:bg-blue-800"
            >
              Save Evaluation
            </button>
          </div>
        </form>
      </SlideOverDrawer>
    </div>
  );
}
