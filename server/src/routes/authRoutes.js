import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { resolveDomainRouting, getDomainSettings } from '../config/domainRouter.js';
import { authenticate, signToken } from '../middleware/auth.js';
import { generateEmployeeCode } from '../utils/performanceEngine.js';

const router = express.Router();

const AVATAR_COLORS = ['indigo', 'emerald', 'amber', 'rose', 'sky', 'violet'];

/**
 * Public: Real-time email domain inspector for smart portal rerouting.
 */
router.post('/detect-domain', async (req, res, next) => {
  try {
    const { email } = req.body;
    const result = await resolveDomainRouting(email);
    const settings = await getDomainSettings();
    res.json({
      ...result,
      companyName: settings.companyName,
      adminDomains: settings.adminDomains,
      employeeDomains: settings.employeeDomains,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * Public: Sign up new user; email domain determines Admin vs Employee portal routing.
 */
router.post('/register', async (req, res, next) => {
  try {
    const {
      fullName,
      email,
      password,
      department,
      designation,
      phone,
      location,
      workMode,
      skills,
      bio,
      adminKey,
    } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({ message: 'Full name, email, and password are required.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const routing = await resolveDomainRouting(email);
    if (!routing.valid) {
      return res.status(400).json({ message: routing.reason });
    }

    const existing = await User.findOne({ email: routing.email });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists. Please sign in.' });
    }

    let approvalStatus = 'pending';
    let employeeCode = undefined;

    if (routing.role === 'admin') {
      const expectedKey = process.env.ADMIN_INVITE_KEY;
      if (!expectedKey || !adminKey || adminKey.trim() !== expectedKey) {
        return res.status(403).json({
          message: 'Valid Admin Authorization Key is required for @admin.* domain registration.',
        });
      }
      approvalStatus = 'approved';
      employeeCode = await generateEmployeeCode('admin');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const colorIndex = routing.email.length % AVATAR_COLORS.length;
    const parsedSkills = Array.isArray(skills)
      ? skills
      : typeof skills === 'string'
      ? skills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    const user = await User.create({
      fullName: fullName.trim(),
      email: routing.email,
      passwordHash,
      role: routing.role,
      domain: routing.domain,
      employeeCode,
      approvalStatus,
      approvedAt: approvalStatus === 'approved' ? new Date() : undefined,
      department: department || routing.detectedDepartment || 'Engineering',
      designation:
        designation?.trim() ||
        (routing.role === 'admin' ? 'Company Administrator' : 'Associate Specialist'),
      phone: phone?.trim() || '',
      location: location?.trim() || 'Bengaluru / Hybrid',
      workMode: workMode || 'Hybrid',
      skills: parsedSkills,
      bio: bio?.trim() || '',
      avatarColor: AVATAR_COLORS[colorIndex],
      currentPulseScore: routing.role === 'admin' ? 95 : 75,
    });

    const token = signToken(user);
    res.status(201).json({
      token,
      portalRoute: routing.targetPortal,
      routing,
      user: user.toClientJSON(),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * Public: Sign in and automatically reroute based on verified email domain / role.
 */
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const matches = await bcrypt.compare(password, user.passwordHash);
    if (!matches) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const routing = await resolveDomainRouting(user.email);
    const token = signToken(user);

    res.json({
      token,
      portalRoute: user.role === 'admin' ? '/admin' : '/employee',
      routing,
      user: user.toClientJSON(),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * Authenticated: Return current user profile & domain settings metadata.
 */
router.get('/me', authenticate, async (req, res, next) => {
  try {
    const settings = await getDomainSettings();
    res.json({
      user: req.user.toClientJSON(),
      portalRoute: req.user.role === 'admin' ? '/admin' : '/employee',
      companyName: settings.companyName,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
