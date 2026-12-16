import crypto from 'node:crypto';
import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import WorkRecord from '../models/WorkRecord.js';
import PerformanceReview from '../models/PerformanceReview.js';
import Announcement from '../models/Announcement.js';
import Ticket from '../models/Ticket.js';
import CompanyMetric from '../models/CompanyMetric.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { getDomainSettings } from '../config/domainRouter.js';
import {
  buildAnnualLeaderboard,
  generateEmployeeCode,
  getQuarterAndYear,
  syncEmployeePulseScore,
} from '../utils/performanceEngine.js';

const router = express.Router();

router.use(authenticate, requireAdmin);

/**
 * Admin Executive Overview Dashboard & Company Growth Summary
 */
router.get('/dashboard', async (req, res, next) => {
  try {
    const [
      employees,
      workRecords,
      tickets,
      announcements,
      growthMetrics,
      leaderboard,
    ] = await Promise.all([
      User.find({ role: 'employee' }).lean(),
      WorkRecord.find().populate('employee', 'fullName department employeeCode').sort({ createdAt: -1 }).lean(),
      Ticket.find().populate('employee', 'fullName department employeeCode email').sort({ createdAt: -1 }).lean(),
      Announcement.find().sort({ createdAt: -1 }).limit(5).lean(),
      CompanyMetric.find().sort({ year: 1, quarterNumber: 1 }).lean(),
      buildAnnualLeaderboard(2026),
    ]);

    const approvedEmployees = employees.filter((e) => e.approvalStatus === 'approved');
    const pendingEmployees = employees.filter((e) => e.approvalStatus === 'pending');

    const verifiedHours = Number(
      workRecords
        .filter((w) => w.status === 'verified')
        .reduce((s, w) => s + (w.hoursLogged || 0), 0)
        .toFixed(1)
    );
    const pendingWorkVerifications = workRecords.filter((w) => w.status === 'submitted').length;

    const openTickets = tickets.filter((t) => ['open', 'in_review'].includes(t.status));
    const ticketBreakdown = {
      queries: tickets.filter((t) => t.type === 'query' && ['open', 'in_review'].includes(t.status)).length,
      permissions: tickets.filter((t) => t.type === 'permission' && ['open', 'in_review'].includes(t.status)).length,
      complaints: tickets.filter((t) => t.type === 'complaint' && ['open', 'in_review'].includes(t.status)).length,
    };

    const deptMap = new Map();
    for (const emp of approvedEmployees) {
      const d = deptMap.get(emp.department) || { department: emp.department, count: 0, totalPulse: 0 };
      d.count += 1;
      d.totalPulse += emp.currentPulseScore || 75;
      deptMap.set(emp.department, d);
    }
    const departmentSummary = Array.from(deptMap.values()).map((d) => ({
      department: d.department,
      headcount: d.count,
      avgScore: Math.round(d.totalPulse / d.count),
    }));

    const latestQuarter = growthMetrics[growthMetrics.length - 1] || null;
    const avgPulse =
      leaderboard.length > 0
        ? Number((leaderboard.reduce((s, l) => s + l.compositeScore, 0) / leaderboard.length).toFixed(1))
        : 0;

    res.json({
      kpis: {
        activeHeadcount: approvedEmployees.length,
        pendingApprovals: pendingEmployees.length,
        avgPulseScore: avgPulse,
        verifiedHours,
        pendingWorkVerifications,
        openTicketsCount: openTickets.length,
        ticketBreakdown,
        latestRevenueMillions: latestQuarter?.revenueMillions ?? 0,
        latestGrowthPercent: latestQuarter?.growthPercent ?? 0,
        clientSatisfaction: latestQuarter?.clientSatisfaction ?? 94,
        totalAnnouncements: announcements.length,
      },
      pendingEmployees: pendingEmployees.slice(0, 6),
      topPerformers: leaderboard.slice(0, 3),
      growthMetrics,
      departmentSummary,
      recentWorkRecords: workRecords.slice(0, 6),
      urgentTickets: openTickets.slice(0, 6),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * List & filter all employees with enriched work and performance summaries
 */
router.get('/employees', async (req, res, next) => {
  try {
    const { status, department, search } = req.query;
    const filter = { role: 'employee' };
    if (status && status !== 'all') filter.approvalStatus = status;
    if (department && department !== 'all') filter.department = department;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { fullName: regex },
        { email: regex },
        { employeeCode: regex },
        { designation: regex },
      ];
    }

    const [users, workCounts, reviews] = await Promise.all([
      User.find(filter).sort({ approvalStatus: 1, createdAt: -1 }),
      WorkRecord.aggregate([
        {
          $group: {
            _id: '$employee',
            totalRecords: { $sum: 1 },
            verifiedRecords: { $sum: { $cond: [{ $eq: ['$status', 'verified'] }, 1, 0] } },
            totalHours: { $sum: '$hoursLogged' },
            totalImpact: { $sum: { $cond: [{ $eq: ['$status', 'verified'] }, '$impactPoints', 0] } },
          },
        },
      ]),
      PerformanceReview.find({ year: 2026 }).lean(),
    ]);

    const workMap = new Map(workCounts.map((w) => [w._id.toString(), w]));
    const reviewMap = new Map();
    for (const r of reviews) {
      reviewMap.set(r.employee.toString(), r);
    }

    const employees = users.map((u) => {
      const clientObj = u.toClientJSON();
      const w = workMap.get(u._id.toString()) || {
        totalRecords: 0,
        verifiedRecords: 0,
        totalHours: 0,
        totalImpact: 0,
      };
      const r = reviewMap.get(u._id.toString());
      return {
        ...clientObj,
        workSummary: {
          totalRecords: w.totalRecords,
          verifiedRecords: w.verifiedRecords,
          totalHours: Number((w.totalHours || 0).toFixed(1)),
          totalImpact: w.totalImpact || 0,
        },
        latestReview: r || null,
      };
    });

    res.json({ employees });
  } catch (err) {
    next(err);
  }
});

/**
 * Admin creates/onboards a pre-approved employee directly
 */
router.post('/employees', async (req, res, next) => {
  try {
    const {
      fullName,
      email,
      password,
      department,
      designation,
      employmentType,
      workMode,
      location,
      managerName,
      salaryBand,
      phone,
      skills,
    } = req.body;

    if (!fullName || !email) {
      return res.status(400).json({ message: 'Full name and email are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: 'An employee with this email already exists.' });
    }

    const domain = normalizedEmail.split('@')[1] || 'pulsework.io';
    const rawPassword = password && password.trim().length >= 6
      ? password.trim()
      : crypto.randomBytes(12).toString('hex');
    const passwordHash = await bcrypt.hash(rawPassword, 10);
    const employeeCode = await generateEmployeeCode('employee');

    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      passwordHash,
      role: 'employee',
      domain,
      employeeCode,
      approvalStatus: 'approved',
      approvedAt: new Date(),
      approvedBy: req.user._id,
      department: department || 'Engineering',
      designation: designation || 'Software Engineer',
      employmentType: employmentType || 'Full-Time',
      workMode: workMode || 'Hybrid',
      location: location || 'Bengaluru',
      managerName: managerName || req.user.fullName,
      salaryBand: salaryBand || 'Band L3 · Core',
      phone: phone || '',
      skills: Array.isArray(skills)
        ? skills
        : typeof skills === 'string'
        ? skills.split(',').map((s) => s.trim()).filter(Boolean)
        : [],
      currentPulseScore: 80,
    });

    res.status(201).json({
      message: `Employee ${user.fullName} onboarded (${employeeCode}).`,
      employee: user.toClientJSON(),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * Approve or reject a newly signed up employee
 */
router.patch('/employees/:id/approval', async (req, res, next) => {
  try {
    const { approvalStatus, rejectionReason, department, designation, salaryBand } = req.body;
    if (!['approved', 'rejected', 'pending'].includes(approvalStatus)) {
      return res.status(400).json({ message: 'Invalid approval status.' });
    }

    const employee = await User.findById(req.params.id);
    if (!employee || employee.role !== 'employee') {
      return res.status(404).json({ message: 'Employee record not found.' });
    }

    employee.approvalStatus = approvalStatus;
    if (approvalStatus === 'approved') {
      if (!employee.employeeCode) {
        employee.employeeCode = await generateEmployeeCode('employee');
      }
      employee.approvedAt = new Date();
      employee.approvedBy = req.user._id;
      employee.rejectionReason = '';
      if (department) employee.department = department;
      if (designation) employee.designation = designation;
      if (salaryBand) employee.salaryBand = salaryBand;
    } else if (approvalStatus === 'rejected') {
      employee.rejectionReason = rejectionReason || 'Application did not meet verification requirements.';
    }

    await employee.save();
    res.json({
      message:
        approvalStatus === 'approved'
          ? `${employee.fullName} approved and assigned ${employee.employeeCode}.`
          : `${employee.fullName} status updated to ${approvalStatus}.`,
      employee: employee.toClientJSON(),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * Admin updates any employee organization & record details
 */
router.put('/employees/:id', async (req, res, next) => {
  try {
    const employee = await User.findById(req.params.id);
    if (!employee || employee.role !== 'employee') {
      return res.status(404).json({ message: 'Employee not found.' });
    }

    const editable = [
      'fullName',
      'department',
      'designation',
      'employmentType',
      'workMode',
      'location',
      'managerName',
      'salaryBand',
      'phone',
      'bio',
      'skills',
      'approvalStatus',
    ];

    for (const key of editable) {
      if (req.body[key] !== undefined) {
        if (key === 'skills' && typeof req.body[key] === 'string') {
          employee.skills = req.body[key].split(',').map((s) => s.trim()).filter(Boolean);
        } else {
          employee[key] = req.body[key];
        }
      }
    }

    if (employee.approvalStatus === 'approved' && !employee.employeeCode) {
      employee.employeeCode = await generateEmployeeCode('employee');
    }

    await employee.save();
    res.json({
      message: `Updated record for ${employee.fullName}.`,
      employee: employee.toClientJSON(),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * Admin deletes an employee record and associated logs
 */
router.delete('/employees/:id', async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot delete the active admin session account.' });
    }
    const employee = await User.findById(req.params.id);
    if (!employee || employee.role === 'admin') {
      return res.status(404).json({ message: 'Employee record not found.' });
    }

    await Promise.all([
      WorkRecord.deleteMany({ employee: employee._id }),
      PerformanceReview.deleteMany({ employee: employee._id }),
      Ticket.deleteMany({ employee: employee._id }),
      User.deleteOne({ _id: employee._id }),
    ]);

    res.json({ message: `Removed employee ${employee.fullName} and related records.` });
  } catch (err) {
    next(err);
  }
});

/**
 * Work Records Management: list, add on behalf of employee, or verify & score
 */
router.get('/work-records', async (req, res, next) => {
  try {
    const { status, employeeId } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.status = status;
    if (employeeId && employeeId !== 'all') filter.employee = employeeId;

    const records = await WorkRecord.find(filter)
      .populate('employee', 'fullName email department designation employeeCode avatarColor')
      .populate('verifiedBy', 'fullName')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ records });
  } catch (err) {
    next(err);
  }
});

router.post('/work-records', async (req, res, next) => {
  try {
    const { employeeId, title, category, description, hoursLogged, impactPoints, adminScore, workDate } = req.body;
    if (!employeeId || !title || !description) {
      return res.status(400).json({ message: 'Employee, title, and description are required.' });
    }
    const { quarter, year, date } = getQuarterAndYear(workDate);
    const record = await WorkRecord.create({
      employee: employeeId,
      title: title.trim(),
      category: category || 'Feature Delivery',
      description: description.trim(),
      hoursLogged: Number(hoursLogged) || 8,
      impactPoints: Number(impactPoints) || 35,
      workDate: date,
      year,
      quarter,
      status: 'verified',
      adminScore: Number(adminScore) || 88,
      adminNotes: 'Logged and verified directly by Admin.',
      verifiedBy: req.user._id,
      verifiedAt: new Date(),
    });

    await syncEmployeePulseScore(employeeId, year);
    res.status(201).json({ message: 'Verified work record created.', record });
  } catch (err) {
    next(err);
  }
});

router.patch('/work-records/:id/verify', async (req, res, next) => {
  try {
    const { status, adminScore, adminNotes } = req.body;
    if (!['verified', 'needs_revision', 'submitted'].includes(status)) {
      return res.status(400).json({ message: 'Invalid verification status.' });
    }

    const record = await WorkRecord.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ message: 'Work record not found.' });
    }

    record.status = status;
    if (adminScore !== undefined && adminScore !== null && adminScore !== '') {
      record.adminScore = Math.min(100, Math.max(0, Number(adminScore)));
    }
    if (adminNotes !== undefined) record.adminNotes = adminNotes;
    record.verifiedBy = req.user._id;
    record.verifiedAt = new Date();
    await record.save();

    await syncEmployeePulseScore(record.employee, record.year);
    res.json({ message: `Work record marked as ${status}.`, record });
  } catch (err) {
    next(err);
  }
});

/**
 * Performance Evaluations & Annual Recognition Publishing
 */
router.get('/performance', async (req, res, next) => {
  try {
    const year = Number(req.query.year) || 2026;
    const reviews = await PerformanceReview.find({ year })
      .populate('employee', 'fullName email department designation employeeCode avatarColor')
      .sort({ overallScore: -1 })
      .lean();
    res.json({ reviews, year });
  } catch (err) {
    next(err);
  }
});

router.post('/performance', async (req, res, next) => {
  try {
    const {
      employeeId,
      year = 2026,
      period = 'Annual',
      metrics,
      goalsCompleted = 4,
      goalsTotal = 5,
      strengths = '',
      growthAreas = '',
      managerRemarks = '',
      awardTag = '',
    } = req.body;

    if (!employeeId || !metrics) {
      return res.status(400).json({ message: 'Employee and KPI metrics are required.' });
    }

    const cleanMetrics = {
      quality: Number(metrics.quality) || 80,
      velocity: Number(metrics.velocity) || 80,
      collaboration: Number(metrics.collaboration) || 80,
      ownership: Number(metrics.ownership) || 80,
      innovation: Number(metrics.innovation) || 80,
    };

    const overallScore = Number(
      (
        (cleanMetrics.quality +
          cleanMetrics.velocity +
          cleanMetrics.collaboration +
          cleanMetrics.ownership +
          cleanMetrics.innovation) /
        5
      ).toFixed(1)
    );

    const review = await PerformanceReview.findOneAndUpdate(
      { employee: employeeId, year: Number(year), period },
      {
        employee: employeeId,
        reviewer: req.user._id,
        year: Number(year),
        period,
        metrics: cleanMetrics,
        overallScore,
        goalsCompleted: Number(goalsCompleted),
        goalsTotal: Math.max(1, Number(goalsTotal)),
        strengths,
        growthAreas,
        managerRemarks,
        awardTag,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    await syncEmployeePulseScore(employeeId, Number(year));
    res.status(201).json({
      message: 'Performance evaluation saved and leaderboard refreshed.',
      review,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * Recognize Top Annual Employees & Publish Hall of Fame across Admin + Employee portals
 */
router.post('/recognition/publish', async (req, res, next) => {
  try {
    const { year = 2026, headline, customAwards = [], announceToAll = true } = req.body;
    const numericYear = Number(year);
    const leaderboard = await buildAnnualLeaderboard(numericYear);

    const defaultBadges = [
      'Employee of the Year',
      'Excellence Gold Award',
      'Innovation & Impact Star',
    ];

    const customByEmp = new Map(customAwards.map((a) => [String(a.employeeId), a]));

    for (let i = 0; i < leaderboard.length; i++) {
      const entry = leaderboard[i];
      const override = customByEmp.get(entry.employeeId);
      const badge =
        override?.badge !== undefined
          ? override.badge
          : i < 3
          ? defaultBadges[i]
          : entry.compositeScore >= 88
          ? 'Honor Roll Achiever'
          : '';
      const commendation =
        override?.commendation ||
        entry.commendation ||
        (i < 3
          ? `Recognized among the Top 3 performers of ${numericYear} for outstanding delivery and team impact.`
          : '');

      const userDoc = await User.findById(entry.employeeId);
      if (!userDoc) continue;

      const others = (userDoc.annualRecognitions || []).filter((r) => r.year !== numericYear);
      others.push({
        year: numericYear,
        rank: entry.rank,
        score: entry.compositeScore,
        badge,
        commendation,
        published: true,
        awardedAt: new Date(),
      });
      userDoc.annualRecognitions = others;
      if (numericYear === 2026) {
        userDoc.currentPulseScore = Math.round(entry.compositeScore);
      }
      await userDoc.save();
    }

    const settings = await getDomainSettings();
    if (!settings.publishedRecognitionYears.includes(numericYear)) {
      settings.publishedRecognitionYears.push(numericYear);
    }
    settings.currentRecognitionYear = numericYear;
    if (headline) settings.annualAwardHeadline = headline;
    await settings.save();

    if (announceToAll && leaderboard.length > 0) {
      const topNames = leaderboard
        .slice(0, 3)
        .map((e, i) => `#${i + 1} ${e.fullName} (${e.compositeScore} pts)`)
        .join(' · ');

      await Announcement.create({
        title: `${numericYear} Annual Top Performers Recognized!`,
        content: `Congratulations to our ${numericYear} Annual Excellence Leaders: ${topNames}. Visit the Annual Recognition Leaderboard to explore full scores and accolades.`,
        category: 'Recognition',
        priority: 'celebration',
        targetDepartment: 'All',
        pinned: true,
        createdBy: req.user._id,
      });
    }

    const updatedLeaderboard = await buildAnnualLeaderboard(numericYear);
    res.json({
      message: `${numericYear} Annual Recognition published across company portals.`,
      year: numericYear,
      podium: updatedLeaderboard.slice(0, 3),
      leaderboard: updatedLeaderboard,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * Tickets Desk (Queries, Permissions, Complaints)
 */
router.get('/tickets', async (req, res, next) => {
  try {
    const { type, status } = req.query;
    const filter = {};
    if (type && type !== 'all') filter.type = type;
    if (status && status !== 'all') filter.status = status;

    const tickets = await Ticket.find(filter)
      .populate('employee', 'fullName email department designation employeeCode avatarColor')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ tickets });
  } catch (err) {
    next(err);
  }
});

router.patch('/tickets/:id', async (req, res, next) => {
  try {
    const { status, responseMessage } = req.body;
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found.' });
    }

    if (status && ['open', 'in_review', 'approved', 'resolved', 'rejected'].includes(status)) {
      ticket.status = status;
      if (['approved', 'resolved', 'rejected'].includes(status)) {
        ticket.resolvedBy = req.user._id;
        ticket.resolvedAt = new Date();
      }
    }

    if (responseMessage && responseMessage.trim()) {
      ticket.responses.push({
        sender: req.user._id,
        senderName: req.user.fullName,
        senderRole: 'admin',
        message: responseMessage.trim(),
      });
    }

    await ticket.save();
    const populated = await Ticket.findById(ticket._id)
      .populate('employee', 'fullName email department designation employeeCode avatarColor')
      .lean();

    res.json({ message: `Ticket ${ticket.ticketCode} updated.`, ticket: populated });
  } catch (err) {
    next(err);
  }
});

/**
 * Announcements Management
 */
router.get('/announcements', async (req, res, next) => {
  try {
    const announcements = await Announcement.find()
      .populate('createdBy', 'fullName designation')
      .sort({ pinned: -1, createdAt: -1 })
      .lean();
    res.json({
      announcements: announcements.map((a) => ({
        ...a,
        acknowledgementCount: (a.acknowledgedBy || []).length,
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/announcements', async (req, res, next) => {
  try {
    const { title, content, category, priority, targetDepartment, pinned } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: 'Announcement title and content are required.' });
    }
    const announcement = await Announcement.create({
      title: title.trim(),
      content: content.trim(),
      category: category || 'Company News',
      priority: priority || 'normal',
      targetDepartment: targetDepartment || 'All',
      pinned: Boolean(pinned),
      createdBy: req.user._id,
    });
    res.status(201).json({ message: 'Announcement published to Employee Portal.', announcement });
  } catch (err) {
    next(err);
  }
});

router.patch('/announcements/:id', async (req, res, next) => {
  try {
    const updated = await Announcement.findByIdAndUpdate(
      req.params.id,
      {
        ...(req.body.pinned !== undefined ? { pinned: Boolean(req.body.pinned) } : {}),
        ...(req.body.title ? { title: req.body.title } : {}),
        ...(req.body.content ? { content: req.body.content } : {}),
      },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: 'Announcement not found.' });
    res.json({ message: 'Announcement updated.', announcement: updated });
  } catch (err) {
    next(err);
  }
});

router.delete('/announcements/:id', async (req, res, next) => {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ message: 'Announcement removed.' });
  } catch (err) {
    next(err);
  }
});

/**
 * Company Growth Analytics Management
 */
router.get('/growth', async (req, res, next) => {
  try {
    const metrics = await CompanyMetric.find().sort({ year: 1, quarterNumber: 1 }).lean();
    res.json({ metrics });
  } catch (err) {
    next(err);
  }
});

router.post('/growth', async (req, res, next) => {
  try {
    const {
      period,
      year,
      quarterNumber,
      revenueMillions,
      growthPercent,
      headcount,
      targetHeadcount,
      productivityIndex,
      clientSatisfaction,
      milestoneHighlight,
    } = req.body;

    if (!period || !year || !quarterNumber) {
      return res.status(400).json({ message: 'Period, year, and quarter number are required.' });
    }

    const metric = await CompanyMetric.findOneAndUpdate(
      { period: period.trim() },
      {
        period: period.trim(),
        year: Number(year),
        quarterNumber: Number(quarterNumber),
        revenueMillions: Number(revenueMillions) || 0,
        growthPercent: Number(growthPercent) || 0,
        headcount: Number(headcount) || 1,
        targetHeadcount: Number(targetHeadcount) || 1,
        productivityIndex: Number(productivityIndex) || 85,
        clientSatisfaction: Number(clientSatisfaction) || 92,
        milestoneHighlight: milestoneHighlight || '',
        updatedBy: req.user._id,
      },
      { upsert: true, new: true }
    );

    res.status(201).json({ message: `Company growth metric saved for ${metric.period}.`, metric });
  } catch (err) {
    next(err);
  }
});

/**
 * Domain Routing & Company Settings
 */
router.get('/settings', async (req, res, next) => {
  try {
    const settings = await getDomainSettings();
    res.json({ settings });
  } catch (err) {
    next(err);
  }
});

router.put('/settings', async (req, res, next) => {
  try {
    const settings = await getDomainSettings();
    const { companyName, adminDomains, employeeDomains, allowOpenEmployeeDomains, annualAwardHeadline } = req.body;

    if (companyName) settings.companyName = companyName.trim();
    if (Array.isArray(adminDomains)) settings.adminDomains = adminDomains.map((d) => d.trim().toLowerCase()).filter(Boolean);
    if (Array.isArray(employeeDomains)) settings.employeeDomains = employeeDomains.map((d) => d.trim().toLowerCase()).filter(Boolean);
    if (allowOpenEmployeeDomains !== undefined) settings.allowOpenEmployeeDomains = Boolean(allowOpenEmployeeDomains);
    if (annualAwardHeadline) settings.annualAwardHeadline = annualAwardHeadline.trim();

    await settings.save();
    res.json({ message: 'Company domain & recognition settings updated.', settings });
  } catch (err) {
    next(err);
  }
});

export default router;
