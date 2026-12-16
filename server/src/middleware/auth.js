import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const RUNTIME_JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');

export function signToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      email: user.email,
    },
    process.env.JWT_SECRET || RUNTIME_JWT_SECRET,
    { expiresIn: '7d' }
  );
}

/**
 * Verify Bearer JWT and attach fresh user document to req.user.
 */
export async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    if (!token) {
      return res.status(401).json({ message: 'Authentication required. Please sign in.' });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || RUNTIME_JWT_SECRET
    );
    const user = await User.findById(decoded.sub);
    if (!user) {
      return res.status(401).json({ message: 'Account not found or no longer active.' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired session token.' });
  }
}

/**
 * Restrict route access to approved accounts (admins or approved employees).
 */
export function requireApproved(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required.' });
  }
  if (req.user.approvalStatus !== 'approved') {
    return res.status(403).json({
      message:
        req.user.approvalStatus === 'rejected'
          ? 'Your registration was declined by the company administrator.'
          : 'Your account is awaiting administrator approval.',
      approvalStatus: req.user.approvalStatus,
    });
  }
  next();
}

/**
 * Restrict route access exclusively to approved Admin users.
 */
export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Administrator privileges required for this route.' });
  }
  if (req.user.approvalStatus !== 'approved') {
    return res.status(403).json({ message: 'Admin account is not active/approved.' });
  }
  next();
}
