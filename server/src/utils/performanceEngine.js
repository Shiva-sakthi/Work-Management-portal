import User from '../models/User.js';
import WorkRecord from '../models/WorkRecord.js';
import PerformanceReview from '../models/PerformanceReview.js';
import Ticket from '../models/Ticket.js';

/**
 * Generate sequential unique employee/admin code (e.g. EMP-2026-014).
 */
export async function generateEmployeeCode(role = 'employee', year = new Date().getFullYear()) {
  const prefix = role === 'admin' ? `ADM-${year}-` : `EMP-${year}-`;
  const existing = await User.find({ employeeCode: { $regex: `^${prefix}` } })
    .select('employeeCode')
    .lean();

  let maxNum = 0;
  for (const u of existing) {
    const num = parseInt(String(u.employeeCode).replace(prefix, ''), 10);
    if (!Number.isNaN(num) && num > maxNum) {
      maxNum = num;
    }
  }
  return `${prefix}${String(maxNum + 1).padStart(3, '0')}`;
}

/**
 * Generate sequential unique ticket code (e.g. TKT-2026-012).
 */
export async function generateTicketCode(year = new Date().getFullYear()) {
  const prefix = `TKT-${year}-`;
  const existing = await Ticket.find({ ticketCode: { $regex: `^${prefix}` } })
    .select('ticketCode')
    .lean();

  let maxNum = 100;
  for (const t of existing) {
    const num = parseInt(String(t.ticketCode).replace(prefix, ''), 10);
    if (!Number.isNaN(num) && num > maxNum) {
      maxNum = num;
    }
  }
  return `${prefix}${String(maxNum + 1).padStart(3, '0')}`;
}

/**
 * Derive quarter string ('Q1'..'Q4') and year from a Date.
 */
export function getQuarterAndYear(dateInput) {
  const d = dateInput ? new Date(dateInput) : new Date();
  const validDate = Number.isNaN(d.getTime()) ? new Date() : d;
  const month = validDate.getUTCMonth(); // 0..11
  const quarter = `Q${Math.floor(month / 3) + 1}`;
  return { quarter, year: validDate.getUTCFullYear(), date: validDate };
}

/**
 * Compute ranked Annual Performance Leaderboard across all approved employees for a given year.
 * Combines Admin Performance Reviews (65%), Verified Work Quality (20%), and Impact Volume (15%).
 */
export async function buildAnnualLeaderboard(targetYear = 2026) {
  const year = Number(targetYear) || 2026;
  const [employees, reviews, workRecords] = await Promise.all([
    User.find({ role: 'employee', approvalStatus: 'approved' }).lean(),
    PerformanceReview.find({ year }).lean(),
    WorkRecord.find({ year }).lean(),
  ]);

  const reviewsByEmp = new Map();
  for (const r of reviews) {
    const id = r.employee.toString();
    if (!reviewsByEmp.has(id)) reviewsByEmp.set(id, []);
    reviewsByEmp.get(id).push(r);
  }

  const workByEmp = new Map();
  for (const w of workRecords) {
    const id = w.employee.toString();
    if (!workByEmp.has(id)) workByEmp.set(id, []);
    workByEmp.get(id).push(w);
  }

  const ranked = employees.map((emp) => {
    const id = emp._id.toString();
    const empReviews = reviewsByEmp.get(id) || [];
    const empWork = workByEmp.get(id) || [];
    const verifiedWork = empWork.filter((w) => w.status === 'verified');

    const annualReview = empReviews.find((r) => r.period === 'Annual');
    const reviewScore = annualReview
      ? annualReview.overallScore
      : empReviews.length > 0
      ? empReviews.reduce((acc, r) => acc + r.overallScore, 0) / empReviews.length
      : emp.currentPulseScore || 74;

    const scoredWork = verifiedWork.filter((w) => typeof w.adminScore === 'number');
    const workQuality =
      scoredWork.length > 0
        ? scoredWork.reduce((acc, w) => acc + w.adminScore, 0) / scoredWork.length
        : verifiedWork.length > 0
        ? 82
        : 72;

    const totalImpactPoints = verifiedWork.reduce((acc, w) => acc + (w.impactPoints || 0), 0);
    const totalHours = empWork.reduce((acc, w) => acc + (w.hoursLogged || 0), 0);
    const volumeScore = Math.min(100, Math.round((totalImpactPoints / 220) * 100));

    const compositeScore = Number(
      Math.min(100, reviewScore * 0.65 + workQuality * 0.2 + volumeScore * 0.15).toFixed(1)
    );

    const savedRecognition = (emp.annualRecognitions || []).find((a) => a.year === year);
    const goalsCompleted = empReviews.reduce((sum, r) => sum + (r.goalsCompleted || 0), 0);
    const goalsTotal = empReviews.reduce((sum, r) => sum + (r.goalsTotal || 0), 0);

    return {
      employeeId: id,
      employeeCode: emp.employeeCode || 'PENDING',
      fullName: emp.fullName,
      email: emp.email,
      department: emp.department,
      designation: emp.designation,
      avatarColor: emp.avatarColor || 'indigo',
      compositeScore,
      breakdown: {
        reviewScore: Number(reviewScore.toFixed(1)),
        workQuality: Number(workQuality.toFixed(1)),
        volumeScore,
      },
      verifiedRecordsCount: verifiedWork.length,
      totalRecordsCount: empWork.length,
      totalHours: Number(totalHours.toFixed(1)),
      totalImpactPoints,
      goalsRate: goalsTotal > 0 ? Math.round((goalsCompleted / goalsTotal) * 100) : 85,
      badge: savedRecognition?.badge || annualReview?.awardTag || '',
      commendation: savedRecognition?.commendation || annualReview?.managerRemarks || '',
      published: Boolean(savedRecognition?.published || annualReview?.isAnnualPublished),
    };
  });

  ranked.sort((a, b) => {
    if (b.compositeScore !== a.compositeScore) return b.compositeScore - a.compositeScore;
    if (b.totalImpactPoints !== a.totalImpactPoints) return b.totalImpactPoints - a.totalImpactPoints;
    return a.fullName.localeCompare(b.fullName);
  });

  return ranked.map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
    percentile: ranked.length > 1 ? Math.max(1, Math.round(((ranked.length - idx) / ranked.length) * 100)) : 100,
    tier:
      idx === 0
        ? 'Platinum Champion'
        : idx === 1
        ? 'Gold Achiever'
        : idx === 2
        ? 'Silver Pacesetter'
        : entry.compositeScore >= 85
        ? 'Honor Roll'
        : 'Core Contributor',
  }));
}

/**
 * Recompute and persist a single employee's currentPulseScore based on current year data.
 */
export async function syncEmployeePulseScore(employeeId, year = 2026) {
  const leaderboard = await buildAnnualLeaderboard(year);
  const match = leaderboard.find((item) => item.employeeId === String(employeeId));
  if (match) {
    await User.findByIdAndUpdate(employeeId, { currentPulseScore: Math.round(match.compositeScore) });
  }
}
