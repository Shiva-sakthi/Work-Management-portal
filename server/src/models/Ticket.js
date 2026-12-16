import mongoose from 'mongoose';

const responseSchema = new mongoose.Schema(
  {
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    senderName: { type: String, required: true },
    senderRole: { type: String, enum: ['admin', 'employee'], required: true },
    message: { type: String, required: true, trim: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const ticketSchema = new mongoose.Schema(
  {
    ticketCode: { type: String, unique: true, required: true },
    employee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: ['query', 'permission', 'complaint'],
      required: true,
      index: true,
    },
    subCategory: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
    isConfidential: { type: Boolean, default: false },
    permissionDates: {
      startDate: { type: String, default: '' },
      endDate: { type: String, default: '' },
      durationLabel: { type: String, default: '' },
    },
    status: {
      type: String,
      enum: ['open', 'in_review', 'approved', 'resolved', 'rejected'],
      default: 'open',
      index: true,
    },
    responses: [responseSchema],
    resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    resolvedAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model('Ticket', ticketSchema);
