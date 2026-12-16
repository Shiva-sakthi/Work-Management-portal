import React from 'react';

const VARIANTS = {
  approved: 'bg-emerald-100 text-emerald-950 border-emerald-400',
  verified: 'bg-emerald-100 text-emerald-950 border-emerald-400',
  resolved: 'bg-emerald-100 text-emerald-950 border-emerald-400',
  pending: 'bg-amber-100 text-amber-950 border-amber-400',
  submitted: 'bg-sky-100 text-sky-950 border-sky-400',
  open: 'bg-blue-100 text-blue-950 border-blue-400',
  in_review: 'bg-indigo-100 text-indigo-950 border-indigo-400',
  rejected: 'bg-rose-100 text-rose-950 border-rose-400',
  needs_revision: 'bg-rose-100 text-rose-950 border-rose-400',
  urgent: 'bg-rose-600 text-white border-rose-700',
  high: 'bg-orange-100 text-orange-950 border-orange-400',
  medium: 'bg-amber-100 text-amber-950 border-amber-400',
  low: 'bg-slate-200 text-slate-900 border-slate-400',
  celebration: 'bg-amber-300 text-slate-950 border-amber-500',
  important: 'bg-blue-100 text-blue-950 border-blue-400',
  normal: 'bg-slate-200 text-slate-900 border-slate-300',
  query: 'bg-cyan-100 text-cyan-950 border-cyan-400',
  permission: 'bg-amber-100 text-amber-950 border-amber-400',
  complaint: 'bg-rose-100 text-rose-950 border-rose-400',
};

const LABELS = {
  in_review: 'In Review',
  needs_revision: 'Needs Revision',
};

export default function Badge({ status = 'normal', label, className = '' }) {
  const key = String(status).toLowerCase();
  const style = VARIANTS[key] || 'bg-slate-200 text-slate-900 border-slate-300';
  const text = label || LABELS[key] || key.charAt(0).toUpperCase() + key.slice(1);

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold tracking-tight ${style} ${className}`}
    >
      {text}
    </span>
  );
}
