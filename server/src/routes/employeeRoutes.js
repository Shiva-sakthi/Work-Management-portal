import express from 'express';
import { authenticate, requireApproved } from '../middleware/auth.js';
import WorkRecord from '../models/WorkRecord.js';
import PerformanceReview from '../models/PerformanceReview.js';
import Announcement from '../models/Announcement.js';
import Ticket from '../models/Ticket.js';
import {
  buildAnnualLeaderboard,
  generateTicketCode,
  getQuarterAndYear,
} from '../utils/performanceEngine.js';

const router = express.Router();

router.use(authenticate, requireApproved);

/**
 * Employee Dashboard Overview
 */
router.get('/overview', async (req, res, next) => {
  try {
    const userId = req.user._id;
    const currentYear = 2026;

    const [workRecords, reviews, announcements, tickets, leaderboard] = await Promise.all([
      WorkRecord.find({ employee: userId }).sort({ workDate: -1 }).lean(),
      PerformanceReview.find({ employee: userId }).sort({ year: -1, period: -1 }).lean(),
      Announcement.find({
        $or: [{ targetDepartment: 'All' }, { targetDepartment: req.user.department }],
      })
        .sort({ pinned: -1, createdAt: -1 })
        .limit(5)
        .populate('createdBy', 'fullName designation')
        .lean(),
      Ticket.find({ employee: userId }).sort({ createdAt: -1 }).lean(),
      buildAnnualLeaderboard(currentYear),
    ]);

    const verifiedRecords = workRecords.filter((w) => w.status === 'verified');
    const totalHours = Number(workRecords.reduce((s, w) => s + (w.hoursLogged || 0), 0).toFixed(1));
    const totalImpact = verifiedRecords.reduce((s, w) => s + (w.impactPoints || 0), 0);

    // Build monthly contribution trend for chart (Jan - Dec of currentYear)
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyTrend = monthNames.map((month, idx) => {
      const monthItems = workRecords.filter((w) => {
        const d = new Date(w.workDate);
        return d.getUTCFullYear() === currentYear && d.getUTCMonth() === idx;
      });
      return {
        month,
        hours: Number(monthItems.reduce((s, w) => s + (w.hoursLogged || 0), 0).toFixed(1)),
        impact: monthItems.reduce((s, w) => s + (w.impactPoints || 0), 0),
        deliverables: monthItems.length,
      };
    });

    const myStanding = leaderboard.find((l) => l.employeeId === userId.toString()) || null;
    const openTicketsCount = tickets.filter((t) => ['open', 'in_review'].includes(t.status)).length;
    const unreadAnnouncementsCount = announcements.filter(
      (a) => !(a.acknowledgedBy || []).some((id) => id.toString() === userId.toString())
    ).length;

    const latestReview = reviews[0] || null;

    res.json({
      user: req.user.toClientJSON(),
      stats: {
        pulseScore: myStanding?.compositeScore ?? req.user.currentPulseScore,
        annualRank: myStanding?.rank ?? null,
        totalEmployees: leaderboard.length,
        percentile: myStanding?.percentile ?? null,
        totalWorkRecords: workRecords.length,
        verifiedWorkRecords: verifiedRecords.length,
        totalHours,
        totalImpact,
        openTicketsCount,
        unreadAnnouncementsCount,
      },
      latestReview,
      monthlyTrend,
      recentWork: workRecords.slice(0, 4),
      recentAnnouncements: announcements.map((a) => ({
        ...a,
        isAcknowledged: (a.acknowledgedBy || []).some((id) => id.toString() === userId.toString()),
      })),
      recentTickets: tickets.slice(0, 4),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * Employee Self-Service Profile Update (add/edit personal details, skills, education, emergency info)
 */
router.put('/profile', async (req, res, next) => {
  try {
    const allowedUpdates = [
      'fullName',
      'phone',
      'bio',
      'location',
      'designation',
      'workMode',
      'avatarColor',
      'skills',
      'certifications',
      'education',
      'emergencyContact',
      'socialLinks',
      'address',
      'bankAccountLast4',
    ];

    for (const field of allowedUpdates) {
      if (req.body[field] !== undefined) {
        if (field === 'skills' && typeof req.body[field] === 'string') {
          req.user.skills = req.body[field]
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
        } else {
          req.user[field] = req.body[field];
        }
      }
    }

    await req.user.save();
    res.json({
      message: 'Profile details updated successfully.',
      user: req.user.toClientJSON(),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * List current employee's work records
 */
router.get('/work-records', async (req, res, next) => {
  try {
    const records = await WorkRecord.find({ employee: req.user._id })
      .sort({ workDate: -1, createdAt: -1 })
      .lean();
    res.json({ records });
  } catch (err) {
    next(err);
  }
});

/**
 * Submit a new work contribution log
 */
router.post('/work-records', async (req, res, next) => {
  try {
    const { title, category, description, hoursLogged, impactPoints, deliverableUrl, workDate } = req.body;
    if (!title || !description || !hoursLogged) {
      return res.status(400).json({ message: 'Title, description, and hours logged are required.' });
    }

    const { quarter, year, date } = getQuarterAndYear(workDate);
    const record = await WorkRecord.create({
      employee: req.user._id,
      title: title.trim(),
      category: category || 'Feature Delivery',
      description: description.trim(),
      hoursLogged: Number(hoursLogged),
      impactPoints: Math.min(100, Math.max(1, Number(impactPoints) || 25)),
      deliverableUrl: deliverableUrl?.trim() || '',
      workDate: date,
      year,
      quarter,
      status: 'submitted',
    });

    res.status(201).json({
      message: 'Work contribution logged and queued for Admin verification.',
      record,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * Employee Performance Analysis (KPIs, reviews, category breakdown, benchmark vs company avg)
 */
router.get('/performance', async (req, res, next) => {
  try {
    const userId = req.user._id;
    const year = Number(req.query.year) || 2026;

    const [reviews, workRecords, leaderboard] = await Promise.all([
      PerformanceReview.find({ employee: userId }).sort({ year: -1, createdAt: -1 }).lean(),
      WorkRecord.find({ employee: userId, year }).lean(),
      buildAnnualLeaderboard(year),
    ]);

    const categoryMap = new Map();
    for (const w of workRecords) {
      const prev = categoryMap.get(w.category) || { category: w.category, count: 0, hours: 0, impact: 0 };
      prev.count += 1;
      prev.hours = Number((prev.hours + (w.hoursLogged || 0)).toFixed(1));
      prev.impact += w.status === 'verified' ? w.impactPoints || 0 : 0;
      categoryMap.set(w.category, prev);
    }

    const yearReviews = reviews.filter((r) => r.year === year);
    const latestMetrics = yearReviews[0]?.metrics || {
      quality: 80,
      velocity: 78,
      collaboration: 82,
      ownership: 80,
      innovation: 76,
    };

    const companyAvg =
      leaderboard.length > 0
        ? Number((leaderboard.reduce((s, l) => s + l.compositeScore, 0) / leaderboard.length).toFixed(1))
        : 78;

    const myStanding = leaderboard.find((l) => l.employeeId === userId.toString()) || null;

    res.json({
      year,
      myStanding,
      companyAvg,
      latestMetrics,
      reviews,
      categoryBreakdown: Array.from(categoryMap.values()),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * Announcements Feed for Employee
 */
router.get('/announcements', async (req, res, next) => {
  try {
    const items = await Announcement.find({
      $or: [{ targetDepartment: 'All' }, { targetDepartment: req.user.department }],
    })
      .sort({ pinned: -1, createdAt: -1 })
      .populate('createdBy', 'fullName designation')
      .lean();

    const userId = req.user._id.toString();
    res.json({
      announcements: items.map((a) => ({
        ...a,
        acknowledgementCount: (a.acknowledgedBy || []).length,
        isAcknowledged: (a.acknowledgedBy || []).some((id) => id.toString() === userId),
      })),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * Acknowledge an announcement
 */
router.post('/announcements/:id/acknowledge', async (req, res, next) => {
  try {
    const announcement = await Announcement.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { acknowledgedBy: req.user._id } },
      { new: true }
    );
    if (!announcement) {
      return res.status(404).json({ message: 'Announcement not found.' });
    }
    res.json({ message: 'Announcement acknowledged.', announcement });
  } catch (err) {
    next(err);
  }
});

/**
 * Employee Queries, Permissions & Complaints Desk
 */
router.get('/tickets', async (req, res, next) => {
  try {
    const { type } = req.query;
    const filter = { employee: req.user._id };
    if (type && ['query', 'permission', 'complaint'].includes(type)) {
      filter.type = type;
    }
    const tickets = await Ticket.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ tickets });
  } catch (err) {
    next(err);
  }
});

router.post('/tickets', async (req, res, next) => {
  try {
    const { type, subCategory, subject, description, priority, isConfidential, permissionDates } = req.body;
    if (!type || !subCategory || !subject || !description) {
      return res.status(400).json({ message: 'Type, category, subject, and details are required.' });
    }

    const ticketCode = await generateTicketCode();
    const ticket = await Ticket.create({
      ticketCode,
      employee: req.user._id,
      type,
      subCategory: subCategory.trim(),
      subject: subject.trim(),
      description: description.trim(),
      priority: priority || (type === 'complaint' ? 'high' : 'medium'),
      isConfidential: Boolean(isConfidential),
      permissionDates: permissionDates || { startDate: '', endDate: '', durationLabel: '' },
      status: 'open',
      responses: [],
    });

    res.status(201).json({
      message: `${type.charAt(0).toUpperCase() + type.slice(1)} submitted (${ticketCode}).`,
      ticket,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/tickets/:id/reply', async (req, res, next) => {
  try {
    const { message } = req.body;
    if (!message || !message.trim()) {
      return res.status(400).json({ message: 'Reply message cannot be empty.' });
    }
    const ticket = await Ticket.findOne({ _id: req.params.id, employee: req.user._id });
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found.' });
    }
    ticket.responses.push({
      sender: req.user._id,
      senderName: req.user.fullName,
      senderRole: 'employee',
      message: message.trim(),
    });
    await ticket.save();
    res.json({ message: 'Reply added.', ticket });
  } catch (err) {
    next(err);
  }
});

export default router;
