import React, { useState } from 'react';
import { Clock, CheckCircle2, XCircle, RefreshCw, LogOut, ShieldAlert, Mail, Building2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/shared/Avatar';

export default function PendingApprovalPage() {
  const { user, logout, refreshUser } = useAuth();
  const { addToast } = useToast();
  const [checking, setChecking] = useState(false);

  const isRejected = user?.approvalStatus === 'rejected';

  const handleRefresh = async () => {
    setChecking(true);
    const updated = await refreshUser();
    setChecking(false);
    if (updated?.approvalStatus === 'approved') {
      addToast('Your account has been approved! Unlocking Employee Workspace.');
    } else {
      addToast('Still awaiting administrator verification.', 'error');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#EAF0F6] px-4 py-12">
      <div className="w-full max-w-2xl rounded-3xl border border-slate-300 bg-white p-8 shadow-2xl shadow-slate-400/20">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div className="flex items-center gap-4">
            <Avatar name={user?.fullName} color={user?.avatarColor} size="lg" />
            <div>
              <h1 className="font-display text-xl font-extrabold text-slate-950">{user?.fullName}</h1>
              <p className="text-sm font-medium text-slate-600">
                {user?.designation} · {user?.department}
              </p>
            </div>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-1 text-xs font-bold ${
              isRejected
                ? 'border-rose-400 bg-rose-100 text-rose-950'
                : 'border-amber-400 bg-amber-100 text-amber-950'
            }`}
          >
            {isRejected ? <XCircle className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
            {isRejected ? 'Registration Declined' : 'Pending Admin Verification'}
          </span>
        </div>

        {/* Stepper */}
        <div className="mt-7 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border-2 border-emerald-400 bg-emerald-50 p-4">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-900">
              <CheckCircle2 className="h-4 w-4" /> Step 1 · Done
            </div>
            <div className="mt-1.5 font-display text-sm font-extrabold text-slate-950">Domain Routed</div>
            <p className="mt-0.5 text-xs font-medium text-slate-700">Verified @{user?.domain} → Employee Portal</p>
          </div>

          <div
            className={`rounded-2xl border-2 p-4 ${
              isRejected
                ? 'border-rose-400 bg-rose-50'
                : 'border-amber-400 bg-amber-50'
            }`}
          >
            <div
              className={`flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider ${
                isRejected ? 'text-rose-900' : 'text-amber-900'
              }`}
            >
              {isRejected ? <ShieldAlert className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
              Step 2 · {isRejected ? 'Declined' : 'In Queue'}
            </div>
            <div className="mt-1.5 font-display text-sm font-extrabold text-slate-950">Admin Approval</div>
            <p className="mt-0.5 text-xs font-medium text-slate-700">
              {isRejected
                ? user?.rejectionReason || 'Contact HR administrator for details.'
                : 'Company Admin reviews your details & assigns Employee ID.'}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-300 bg-slate-100 p-4">
            <div className="text-xs font-extrabold uppercase tracking-wider text-slate-600">Step 3 · Next</div>
            <div className="mt-1.5 font-display text-sm font-extrabold text-slate-900">Workspace Access</div>
            <p className="mt-0.5 text-xs font-medium text-slate-600">
              Profile, work logs, analytics &amp; requests desk unlocked.
            </p>
          </div>
        </div>

        {/* Submitted summary */}
        <div className="mt-6 rounded-2xl border border-slate-300 bg-slate-50 p-5">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
            Submitted Onboarding Snapshot
          </h2>
          <div className="mt-3 grid gap-3 text-sm font-medium sm:grid-cols-2">
            <div className="flex items-center gap-2 text-slate-800">
              <Mail className="h-4 w-4 text-slate-600" />
              <span>{user?.email}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-800">
              <Building2 className="h-4 w-4 text-slate-600" />
              <span>
                {user?.department} · {user?.workMode}
              </span>
            </div>
          </div>
          {user?.skills?.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {user.skills.map((s) => (
                <span
                  key={s}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-0.5 text-xs font-bold text-slate-800"
                >
                  {s}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-100"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>

          {!isRejected && (
            <button
              type="button"
              onClick={handleRefresh}
              disabled={checking}
              className="inline-flex items-center gap-2 rounded-xl bg-[#062326] px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-teal-900 disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`} />
              {checking ? 'Checking Approval Status…' : 'Check Approval Status'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
