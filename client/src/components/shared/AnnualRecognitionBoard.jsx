import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Crown,
  Medal,
  Search,
  Sparkles,
  TrendingUp,
  Trophy,
  CheckCircle2,
  Send,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Avatar from './Avatar';
import RadialRing from './RadialRing';

export default function AnnualRecognitionBoard({ isAdmin = false }) {
  const [year, setYear] = useState(2026);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [publishing, setPublishing] = useState(false);
  const [headlineInput, setHeadlineInput] = useState('');
  const [announceToAll, setAnnounceToAll] = useState(true);
  const { addToast } = useToast();

  const loadLeaderboard = useCallback(
    async (yr) => {
      setLoading(true);
      try {
        const res = await apiRequest(`/shared/leaderboard?year=${yr}`);
        setData(res);
        setHeadlineInput(res.headline || `${yr} Annual Excellence & Impact Recognition`);
      } catch (err) {
        addToast(err.message || 'Failed to load leaderboard', 'error');
      } finally {
        setLoading(false);
      }
    },
    [addToast]
  );

  useEffect(() => {
    loadLeaderboard(year);
  }, [year, loadLeaderboard]);

  const handlePublishRecognition = async () => {
    setPublishing(true);
    try {
      const res = await apiRequest('/admin/recognition/publish', {
        method: 'POST',
        body: JSON.stringify({
          year,
          headline: headlineInput,
          announceToAll,
        }),
      });
      addToast(res.message);
      await loadLeaderboard(year);
    } catch (err) {
      addToast(err.message || 'Could not publish annual recognition', 'error');
    } finally {
      setPublishing(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="space-y-4">
        <div className="h-36 animate-pulse rounded-2xl bg-slate-200/80" />
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 animate-pulse rounded-2xl bg-slate-200/80" />
          ))}
        </div>
      </div>
    );
  }

  const leaderboard = data?.leaderboard || [];
  const podium = data?.podium || [];
  const myStanding = data?.myStanding;
  const departments = ['All', ...new Set(leaderboard.map((l) => l.department))];

  // Stepped podium display order on desktop: #2 left, #1 center elevated, #3 right
  const first = podium[0];
  const second = podium[1];
  const third = podium[2];
  const podiumStage = [
    second ? { winner: second, pos: 2, orderClass: 'md:order-1 md:min-h-[268px]', ring: 'border border-slate-300 bg-white shadow-sm', badgeBg: 'bg-blue-700 text-white', Icon: Trophy, label: 'Rank #2 · Gold Excellence', gaugeColor: '#1d4ed8' } : null,
    first ? { winner: first, pos: 1, orderClass: 'md:order-2 md:min-h-[304px] md:-mt-4', ring: 'border-2 border-amber-400 bg-gradient-to-b from-amber-50/90 via-white to-white shadow-xl shadow-amber-200/40', badgeBg: 'bg-[#0B0F19] text-amber-300', Icon: Crown, label: 'Rank #1 · Employee of the Year', gaugeColor: '#d97706' } : null,
    third ? { winner: third, pos: 3, orderClass: 'md:order-3 md:min-h-[252px]', ring: 'border border-slate-300 bg-white shadow-sm', badgeBg: 'bg-teal-700 text-white', Icon: Medal, label: 'Rank #3 · Impact Pacesetter', gaugeColor: '#0f766e' } : null,
  ].filter(Boolean);

  const filtered = leaderboard.filter((entry) => {
    const matchDept = deptFilter === 'All' || entry.department === deptFilter;
    const matchSearch =
      !search.trim() ||
      entry.fullName.toLowerCase().includes(search.toLowerCase()) ||
      entry.designation.toLowerCase().includes(search.toLowerCase()) ||
      entry.employeeCode.toLowerCase().includes(search.toLowerCase());
    return matchDept && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Architectural Header Banner */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0B0F19] text-white shadow-lg">
        <div className="bg-dot-architectural p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-200">
                <Sparkles className="h-3.5 w-3.5" />
                Annual Recognition &amp; Hall of Excellence
                {data?.isPublished && (
                  <span className="ml-1 inline-flex items-center gap-1 rounded-full bg-emerald-400 px-2 py-0.5 text-[10px] font-extrabold text-slate-950">
                    <CheckCircle2 className="h-3 w-3" /> Official {year} Results
                  </span>
                )}
              </div>
              <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                {data?.headline || `${year} Annual Performance Leaderboard`}
              </h1>
              <p className="mt-1 text-sm text-slate-300">
                Weighted score: Admin KPI Evaluations (65%) + Verified Work Quality (20%) + Impact Volume (15%).
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-xl border border-white/15 bg-white/[0.06] p-1">
              {(data?.availableYears || [2026, 2025, 2024]).map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setYear(yr)}
                  className={`rounded-lg px-4 py-1.5 font-mono-code text-xs font-bold transition ${
                    year === yr
                      ? 'bg-amber-400 text-slate-950 shadow-xs'
                      : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>
          </div>

          {isAdmin && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/15 bg-white/[0.05] p-4">
              <div className="min-w-[240px] flex-1">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  Annual Recognition Headline ({year})
                </label>
                <input
                  type="text"
                  value={headlineInput}
                  onChange={(e) => setHeadlineInput(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/20 bg-slate-950 px-3 py-2 text-sm font-medium text-white outline-none focus:border-amber-400"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-200">
                <input
                  type="checkbox"
                  checked={announceToAll}
                  onChange={(e) => setAnnounceToAll(e.target.checked)}
                  className="h-4 w-4 rounded accent-amber-400"
                />
                Broadcast Celebration Announcement
              </label>

              <button
                type="button"
                onClick={handlePublishRecognition}
                disabled={publishing}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-md transition hover:bg-amber-300 disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                {publishing ? 'Publishing…' : `Recognize & Publish ${year}`}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Employee Personal Standing Analysis Card */}
      {!isAdmin && myStanding && (
        <div className="rounded-2xl border border-slate-300 bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <RadialRing
                value={myStanding.compositeScore}
                size={74}
                strokeWidth={7}
                color="#0f766e"
                label={`#${myStanding.rank}`}
                sublabel="Rank"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-lg font-extrabold text-slate-950">
                    Your {year} Recognition Standing
                  </h2>
                  <span className="rounded-full border border-teal-300 bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-teal-900">
                    {myStanding.tier}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-600">
                  Composite Score:{' '}
                  <span className="font-extrabold text-slate-950 tabular-nums">
                    {myStanding.compositeScore} / 100
                  </span>{' '}
                  (Company Avg: <span className="font-bold tabular-nums">{data?.avgScore}</span>) ·{' '}
                  {myStanding.rank <= 3
                    ? 'You are featured on the Annual Winners Stage!'
                    : `${Math.max(0, Number((data.topThreeCutoff - myStanding.compositeScore).toFixed(1)))} pts to Top 3 Podium`}
                </p>
              </div>
            </div>

            <div className="flex gap-3 text-center">
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2">
                <div className="text-[10px] font-bold uppercase text-slate-500">Reviews</div>
                <div className="font-display text-lg font-extrabold text-blue-700 tabular-nums">
                  {myStanding.breakdown.reviewScore}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2">
                <div className="text-[10px] font-bold uppercase text-slate-500">Quality</div>
                <div className="font-display text-lg font-extrabold text-teal-700 tabular-nums">
                  {myStanding.breakdown.workQuality}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2">
                <div className="text-[10px] font-bold uppercase text-slate-500">Impact Pts</div>
                <div className="font-display text-lg font-extrabold text-amber-700 tabular-nums">
                  {myStanding.totalImpactPoints}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stepped Awards Podium Stage */}
      <div className="grid gap-5 md:grid-cols-3 md:items-end pt-2">
        {podiumStage.map(({ winner, pos, orderClass, ring, badgeBg, Icon, label, gaugeColor }) => (
          <div
            key={winner.employeeId}
            className={`relative flex flex-col justify-between rounded-2xl p-5 transition hover:-translate-y-0.5 ${orderClass} ${ring}`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ${badgeBg}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </span>
                <span className="font-mono-code text-[11px] font-bold text-slate-500">
                  {winner.employeeCode}
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={winner.fullName} color={winner.avatarColor} size={pos === 1 ? 'lg' : 'md'} />
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-lg font-extrabold text-slate-950">
                      {winner.fullName}
                    </h3>
                    <p className="truncate text-xs font-medium text-slate-600">{winner.designation}</p>
                    <span className="mt-1 inline-block rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-bold text-slate-800">
                      {winner.department}
                    </span>
                  </div>
                </div>
                <RadialRing
                  value={winner.compositeScore}
                  size={66}
                  strokeWidth={6}
                  color={gaugeColor}
                  label={winner.compositeScore}
                />
              </div>

              {winner.badge && (
                <div className="mt-3.5 inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-950">
                  <Award className="h-3.5 w-3.5 text-amber-800" />
                  {winner.badge}
                </div>
              )}

              {winner.commendation && (
                <p className="mt-3 line-clamp-2 text-xs italic leading-relaxed text-slate-600">
                  “{winner.commendation}”
                </p>
              )}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-3 text-xs text-slate-600">
              <span>
                <strong className="text-slate-950 tabular-nums">{winner.totalImpactPoints}</strong> impact pts
              </span>
              <span>
                <strong className="text-slate-950 tabular-nums">{winner.verifiedRecordsCount}</strong> verified logs
              </span>
              <span className="font-mono-code font-bold text-slate-800">{winner.totalHours}h</span>
            </div>
          </div>
        ))}
      </div>

      {/* Full Leaderboard Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5">
          <div className="flex items-center gap-2.5">
            <TrendingUp className="h-5 w-5 text-blue-700" />
            <div>
              <h2 className="font-display text-base font-extrabold text-slate-950">
                Complete {year} Performance Standings
              </h2>
              <p className="text-xs text-slate-600">
                Company Avg Score: {data?.avgScore} · {leaderboard.length} Ranked Contributors
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search employee…"
                className="rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs font-medium text-slate-950 outline-none focus:border-blue-600"
              />
            </div>

            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 outline-none"
            >
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d === 'All' ? 'All Departments' : d}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#0B0F19] text-xs font-bold uppercase tracking-wider text-slate-100">
              <tr>
                <th className="px-5 py-3.5">Rank</th>
                <th className="px-5 py-3.5">Employee</th>
                <th className="px-5 py-3.5">Department</th>
                <th className="px-5 py-3.5">KPI / Work / Vol</th>
                <th className="px-5 py-3.5">Impact &amp; Hours</th>
                <th className="px-5 py-3.5">Composite Score</th>
                <th className="px-5 py-3.5">Recognition</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filtered.map((item) => {
                const isMe = myStanding && myStanding.employeeId === item.employeeId;
                return (
                  <tr key={item.employeeId} className={`transition hover:bg-slate-50 ${isMe ? 'bg-teal-50/70' : ''}`}>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-lg font-mono-code text-xs font-extrabold ${
                          item.rank === 1
                            ? 'bg-amber-400 text-slate-950'
                            : item.rank === 2
                            ? 'bg-blue-700 text-white'
                            : item.rank === 3
                            ? 'bg-teal-700 text-white'
                            : 'bg-slate-200 text-slate-800'
                        }`}
                      >
                        #{item.rank}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar name={item.fullName} color={item.avatarColor} size="sm" />
                        <div>
                          <div className="font-bold text-slate-950">
                            {item.fullName}
                            {isMe && (
                              <span className="ml-2 rounded bg-teal-700 px-1.5 py-0.5 text-[10px] font-bold text-white">
                                YOU
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-600">{item.designation}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-bold text-slate-800">{item.department}</td>
                    <td className="px-5 py-3.5 font-mono-code text-xs text-slate-700">
                      {item.breakdown.reviewScore} · {item.breakdown.workQuality} · {item.breakdown.volumeScore}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-700 tabular-nums">
                      <strong className="text-slate-950">{item.totalImpactPoints}</strong> pts · {item.totalHours}h
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className={`h-full rounded-full ${item.rank <= 3 ? 'bg-amber-500' : 'bg-blue-700'}`}
                            style={{ width: `${Math.min(100, item.compositeScore)}%` }}
                          />
                        </div>
                        <span className="font-mono-code text-xs font-extrabold text-slate-950">
                          {item.compositeScore}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      {item.badge ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-400 bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-950">
                          <Award className="h-3 w-3" />
                          {item.badge}
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-slate-600">{item.tier}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
