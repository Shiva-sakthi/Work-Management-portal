import express from 'express';
import { authenticate, requireApproved } from '../middleware/auth.js';
import { getDomainSettings } from '../config/domainRouter.js';
import { buildAnnualLeaderboard } from '../utils/performanceEngine.js';

const router = express.Router();

/**
 * Shared Annual Recognition Leaderboard & Podium visible to both Admin and Approved Employees.
 */
router.get('/leaderboard', authenticate, requireApproved, async (req, res, next) => {
  try {
    const settings = await getDomainSettings();
    const year = Number(req.query.year) || settings.currentRecognitionYear || 2026;
    const leaderboard = await buildAnnualLeaderboard(year);

    const myStanding = leaderboard.find(
      (entry) => entry.employeeId === req.user._id.toString()
    ) || null;

    const topScore = leaderboard[0]?.compositeScore || 100;
    const topThreeCutoff = leaderboard[2]?.compositeScore || topScore;
    const avgScore =
      leaderboard.length > 0
        ? Number(
            (
              leaderboard.reduce((sum, e) => sum + e.compositeScore, 0) / leaderboard.length
            ).toFixed(1)
          )
        : 0;

    res.json({
      year,
      companyName: settings.companyName,
      headline: settings.annualAwardHeadline,
      isPublished: (settings.publishedRecognitionYears || []).includes(year),
      availableYears: [2026, 2025, 2024],
      avgScore,
      topThreeCutoff,
      podium: leaderboard.slice(0, 3),
      leaderboard,
      myStanding,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
