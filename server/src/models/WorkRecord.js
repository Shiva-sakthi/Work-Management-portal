import mongoose from 'mongoose';

const workRecordSchema = new mongoose.Schema(
  {
    employee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: [
        'Feature Delivery',
        'Client Impact',
        'Process Optimization',
        'Mentorship',
        'Research & Innovation',
        'Operations',
      ],
      default: 'Feature Delivery',
    },
    description: { type: String, required: true, trim: true },
    hoursLogged: { type: Number, required: true, min: 0.5, max: 200 },
    impactPoints: { type: Number, default: 25, min: 1, max: 100 },
    deliverableUrl: { type: String, default: '', trim: true },
    workDate: { type: Date, default: Date.now },
    year: { type: Number, required: true, index: true },
    quarter: { type: String, enum: ['Q1', 'Q2', 'Q3', 'Q4'], required: true },
    status: {
      type: String,
      enum: ['submitted', 'verified', 'needs_revision'],
      default: 'submitted',
      index: true,
    },
    adminScore: { type: Number, min: 0, max: 100, default: null },
    adminNotes: { type: String, default: '', trim: true },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    verifiedAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model('WorkRecord', workRecordSchema);
