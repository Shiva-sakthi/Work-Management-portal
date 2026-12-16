import mongoose from 'mongoose';

const performanceReviewSchema = new mongoose.Schema(
  {
    employee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    year: { type: Number, required: true, index: true },
    period: { type: String, enum: ['Q1', 'Q2', 'Q3', 'Q4', 'Annual'], required: true },
    metrics: {
      quality: { type: Number, required: true, min: 0, max: 100 },
      velocity: { type: Number, required: true, min: 0, max: 100 },
      collaboration: { type: Number, required: true, min: 0, max: 100 },
      ownership: { type: Number, required: true, min: 0, max: 100 },
      innovation: { type: Number, required: true, min: 0, max: 100 },
    },
    overallScore: { type: Number, required: true, min: 0, max: 100 },
    goalsCompleted: { type: Number, default: 4, min: 0 },
    goalsTotal: { type: Number, default: 5, min: 1 },
    strengths: { type: String, default: '', trim: true },
    growthAreas: { type: String, default: '', trim: true },
    managerRemarks: { type: String, default: '', trim: true },
    awardTag: { type: String, default: '', trim: true },
    isAnnualPublished: { type: Boolean, default: false },
  },
  { timestamps: true }
);

performanceReviewSchema.index({ employee: 1, year: 1, period: 1 }, { unique: true });

export default mongoose.model('PerformanceReview', performanceReviewSchema);
