import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Crown,
  Eye,
  EyeOff,
  KeyRound,
  Layers,
  Lock,
  MessageSquare,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const DEPARTMENTS = [
  'Engineering',
  'Design',
  'Product',
  'Sales & Growth',
  'Operations',
  'People & HR',
  'Finance',
];

export default function AuthPortalPage() {
  const [mode, setMode] = useState('login');
  const [previewTab, setPreviewTab] = useState('router'); // 'router' | 'podium' | 'desk'

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [fullName, setFullName] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [designation, setDesignation] = useState('');
  const [workMode, setWorkMode] = useState('Hybrid');
  const [skills, setSkills] = useState('');
  const [adminKey, setAdminKey] = useState('');

  const [routingInfo, setRoutingInfo] = useState(null);
  const [detecting, setDetecting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { login, register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (!email.includes('@')) {
      setRoutingInfo(null);
      return;
    }
    const timer = setTimeout(async () => {
      setDetecting(true);
      try {
        const res = await apiRequest('/auth/detect-domain', {
          method: 'POST',
          body: JSON.stringify({ email }),
        });
        setRoutingInfo(res);
        if (res.valid && res.detectedDepartment && mode === 'register' && res.role === 'employee') {
          setDepartment(res.detectedDepartment);
        }
      } catch {
        setRoutingInfo(null);
      } finally {
        setDetecting(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [email, mode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const res = await login(email, password);
        addToast(`Signed in as ${res.user.fullName} — routing to ${res.portalRoute}`);
        navigate(res.portalRoute, { replace: true });
      } else {
        const res = await register({
          fullName,
          email,
          password,
          department,
          designation,
          workMode,
          skills,
          adminKey,
        });
        addToast(
          res.user.role === 'admin'
            ? 'Admin account verified. Entering Executive Console.'
            : `Onboarding submitted via @${res.user.domain}.`
        );
        navigate(res.portalRoute, { replace: true });
      }
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const isDetectedAdmin = routingInfo?.valid && routingInfo?.role === 'admin';

  return (
    <div className="flex min-h-screen flex-col bg-[#F1F4F8]">
      {/* Authentic Top SaaS Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B0F19] text-white">
              <Layers className="h-4 w-4" />
            </div>
            <div className="flex items-center gap-2.5">
              <span className="font-display text-base font-extrabold tracking-tight text-slate-950">
                PulseWork
              </span>
              <span className="hidden rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 sm:inline-block">
                Workforce &amp; Performance Suite
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setErrorMsg('');
              }}
              className="rounded-lg bg-[#0B0F19] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-slate-800"
            >
              {mode === 'login' ? 'New Employee Sign Up' : 'Existing Member Sign In'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="mx-auto grid w-full max-w-[1360px] flex-1 gap-8 px-5 py-8 sm:px-8 lg:grid-cols-12 lg:items-center lg:py-10">
        {/* Left Editorial Product Preview */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Domain-Aware Portal Routing Active
            </div>
            <h1 className="mt-4 font-display text-3xl font-extrabold leading-[1.15] tracking-tight text-slate-950 sm:text-4xl lg:text-[42px]">
              One corporate gateway. Two purpose-built portals.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Employees onboard in seconds with self-service profile controls, work logs, and a
              structured desk — while leadership commands approvals, company growth, and annual
              recognition from a unified executive console.
            </p>
          </div>

          {/* Interactive Architectural Product Preview Frame */}
          <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0B0F19] text-white shadow-2xl">
            {/* Browser/App Window Top Bar */}
            <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-4 py-2.5">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
              </div>
              <div className="flex gap-1 rounded-lg bg-white/[0.06] p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setPreviewTab('router')}
                  className={`rounded-md px-2.5 py-1 transition ${
                    previewTab === 'router' ? 'bg-white text-slate-950' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Domain Router
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab('podium')}
                  className={`rounded-md px-2.5 py-1 transition ${
                    previewTab === 'podium' ? 'bg-white text-slate-950' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Annual Awards
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab('desk')}
                  className={`rounded-md px-2.5 py-1 transition ${
                    previewTab === 'desk' ? 'bg-white text-slate-950' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  3-Lane Desk
                </button>
              </div>
            </div>

            <div className="bg-dot-architectural p-5 sm:p-6">
              {previewTab === 'router' && (
                <div className="space-y-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Automatic Identity Routing Matrix
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-blue-500/30 bg-blue-950/40 px-4 py-3">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-bold text-white">
                        <ShieldCheck className="h-4 w-4 text-blue-400" />
                        Executive &amp; HR Leadership
                      </div>
                      <div className="mt-1 font-mono-code text-[11px] text-blue-200">
                        *@admin.pulsework.io · *@exec.*
                      </div>
                    </div>
                    <span className="font-mono-code rounded-md bg-blue-600 px-2.5 py-1 text-[11px] font-bold text-white">
                      → /admin
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-teal-500/30 bg-teal-950/40 px-4 py-3">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-bold text-white">
                        <UserCheck className="h-4 w-4 text-teal-400" />
                        Department &amp; Core Team
                      </div>
                      <div className="mt-1 font-mono-code text-[11px] text-teal-200">
                        *@eng.pulsework.io · *@design.* · *@pulsework.io
                      </div>
                    </div>
                    <span className="font-mono-code rounded-md bg-teal-500 px-2.5 py-1 text-[11px] font-bold text-slate-950">
                      → /employee
                    </span>
                  </div>
                </div>
              )}

              {previewTab === 'podium' && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    <span className="flex items-center gap-1.5">
                      <Crown className="h-3.5 w-3.5" /> 2026 Annual Recognition
                    </span>
                    <span className="text-slate-400">Live Weighted Score</span>
                  </div>
                  {[
                    { rank: '#1', name: 'Aarav Sharma', dept: 'Engineering', score: '95.8', badge: 'Employee of the Year' },
                    { rank: '#2', name: 'Maya Lin', dept: 'Design', score: '94.1', badge: 'Excellence Gold' },
                    { rank: '#3', name: 'Marcus Sterling', dept: 'Sales & Growth', score: '92.4', badge: 'Impact Star' },
                  ].map((r) => (
                    <div
                      key={r.rank}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono-code font-bold text-amber-300">{r.rank}</span>
                        <div>
                          <div className="font-bold text-white">{r.name}</div>
                          <div className="text-[11px] text-slate-400">{r.dept}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono-code font-bold text-emerald-300">{r.score} pts</div>
                        <div className="text-[10px] text-amber-200">{r.badge}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {previewTab === 'desk' && (
                <div className="space-y-2.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Structured Employee Support &amp; SLA Desk
                  </div>
                  {[
                    { code: 'TKT-104', type: 'Permission', title: 'Half-day medical leave permission', status: 'Approved', color: 'text-emerald-300' },
                    { code: 'TKT-102', type: 'Query', title: 'Certification reimbursement policy', status: 'Resolved', color: 'text-cyan-300' },
                    { code: 'TKT-103', type: 'Complaint', title: 'Conference hub hardware escalation', status: 'In Review', color: 'text-amber-300' },
                  ].map((item) => (
                    <div
                      key={item.code}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <MessageSquare className="h-3.5 w-3.5 text-slate-400" />
                        <div>
                          <div className="font-semibold text-white">{item.title}</div>
                          <div className="font-mono-code text-[10px] text-slate-400">
                            {item.code} · {item.type}
                          </div>
                        </div>
                      </div>
                      <span className={`font-bold ${item.color}`}>{item.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-semibold text-slate-600">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Admin Onboarding Approval
            </span>
            <span className="flex items-center gap-1.5">
              <Award className="h-4 w-4 text-amber-600" />
              Annual Podium Leaderboard
            </span>
            <span className="flex items-center gap-1.5">
              <Lock className="h-4 w-4 text-blue-700" />
              JWT Role Isolation
            </span>
          </div>
        </div>

        {/* Right High-Contrast Auth Card */}
        <div className="lg:col-span-6 lg:pl-6">
          <div className="mx-auto w-full max-w-lg rounded-2xl border border-slate-300 bg-white p-6 shadow-xl shadow-slate-300/40 sm:p-8">
            <div className="grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg('');
                }}
                className={`rounded-lg py-2 text-xs font-bold transition sm:text-sm ${
                  mode === 'login'
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setErrorMsg('');
                }}
                className={`rounded-lg py-2 text-xs font-bold transition sm:text-sm ${
                  mode === 'register'
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                Quick Sign Up
              </button>
            </div>

            <div className="mt-6">
              <h2 className="font-display text-xl font-extrabold text-slate-950 sm:text-2xl">
                {mode === 'login' ? 'Sign in to your account' : 'Employee & Admin Onboarding'}
              </h2>
              <p className="mt-1 text-xs font-medium text-slate-600 sm:text-sm">
                {mode === 'login'
                  ? 'Enter your corporate email — domain routing handles the rest.'
                  : 'Register in seconds, then enrich your profile inside the workspace.'}
              </p>
            </div>

            {errorMsg && (
              <div className="mt-4 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-900">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-bold text-slate-800">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Ananya Verma"
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-950 outline-none transition focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                  />
                </div>
              )}

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-800">Corporate Email</label>
                  {detecting && <span className="text-[11px] font-semibold text-blue-700">Resolving…</span>}
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@eng.pulsework.io or name@admin.pulsework.io"
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-950 outline-none transition focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                />

                {routingInfo && (
                  <div
                    className={`mt-2 flex items-start gap-2.5 rounded-xl border px-3 py-2 text-xs ${
                      !routingInfo.valid
                        ? 'border-rose-300 bg-rose-50 text-rose-900'
                        : isDetectedAdmin
                        ? 'border-blue-300 bg-blue-50 text-blue-950'
                        : 'border-teal-400 bg-teal-50 text-teal-950'
                    }`}
                  >
                    <Compass className="mt-0.5 h-4 w-4 shrink-0" />
                    <div className="flex-1">
                      {routingInfo.valid ? (
                        <>
                          <div className="flex items-center justify-between font-bold">
                            <span>{routingInfo.portalLabel}</span>
                            <span
                              className={`font-mono-code rounded px-1.5 py-0.5 text-[10px] font-bold text-white ${
                                isDetectedAdmin ? 'bg-blue-700' : 'bg-teal-700'
                              }`}
                            >
                              {routingInfo.targetPortal}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] opacity-90">{routingInfo.matchedRule}</p>
                        </>
                      ) : (
                        <span className="font-semibold">{routingInfo.reason}</span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800">Password</label>
                <div className="relative mt-1">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 pr-10 text-sm text-slate-950 outline-none transition focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute inset-y-0 right-3 flex items-center text-slate-500 hover:text-slate-900"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {mode === 'register' && (
                <>
                  {isDetectedAdmin ? (
                    <div className="rounded-xl border border-blue-300 bg-blue-50 p-3">
                      <label className="flex items-center gap-1.5 text-xs font-bold text-blue-950">
                        <KeyRound className="h-3.5 w-3.5" />
                        Admin Authorization Key
                      </label>
                      <input
                        type="text"
                        required
                        value={adminKey}
                        onChange={(e) => setAdminKey(e.target.value)}
                        placeholder="Enter company admin invite key"
                        className="mt-1.5 w-full rounded-lg border border-blue-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-600"
                      />
                    </div>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-bold text-slate-800">Department</label>
                        <select
                          value={department}
                          onChange={(e) => setDepartment(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-950"
                        >
                          {DEPARTMENTS.map((dept) => (
                            <option key={dept} value={dept}>
                              {dept}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-800">Work Mode</label>
                        <select
                          value={workMode}
                          onChange={(e) => setWorkMode(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-950"
                        >
                          <option value="Hybrid">Hybrid</option>
                          <option value="Remote">Remote</option>
                          <option value="On-site">On-site</option>
                        </select>
                      </div>
                    </div>
                  )}

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-800">Role / Title</label>
                      <input
                        type="text"
                        value={designation}
                        onChange={(e) => setDesignation(e.target.value)}
                        placeholder={isDetectedAdmin ? 'Operations Lead' : 'Software Engineer'}
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-950"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-800">Core Skills</label>
                      <input
                        type="text"
                        value={skills}
                        onChange={(e) => setSkills(e.target.value)}
                        placeholder="React, Node.js, SQL"
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-950"
                      />
                    </div>
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={submitting}
                className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white shadow-md transition disabled:opacity-60 ${
                  isDetectedAdmin
                    ? 'bg-blue-700 hover:bg-blue-800'
                    : 'bg-[#0B0F19] hover:bg-slate-800'
                }`}
              >
                {submitting ? (
                  <span>Authenticating…</span>
                ) : mode === 'login' ? (
                  <>
                    <span>Sign In to Workspace</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                ) : (
                  <>
                    <span>
                      {isDetectedAdmin ? 'Create Admin Account' : 'Submit Employee Onboarding'}
                    </span>
                    <CheckCircle2 className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-5 border-t border-slate-200 pt-4 text-center text-[11px] font-medium text-slate-500">
              Domain-verified authentication powered by PulseWork Identity Router
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
