import mongoose from 'mongoose';

const companyMetricSchema = new mongoose.Schema(
  {
    period: { type: String, required: true, unique: true, trim: true },
    year: { type: Number, required: true, index: true },
    quarterNumber: { type: Number, required: true, min: 1, max: 4 },
    revenueMillions: { type: Number, required: true, min: 0 },
    growthPercent: { type: Number, required: true },
    headcount: { type: Number, required: true, min: 1 },
    targetHeadcount: { type: Number, required: true, min: 1 },
    productivityIndex: { type: Number, required: true, min: 0, max: 100 },
    clientSatisfaction: { type: Number, required: true, min: 0, max: 100 },
    milestoneHighlight: { type: String, default: '', trim: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.model('CompanyMetric', companyMetricSchema);
