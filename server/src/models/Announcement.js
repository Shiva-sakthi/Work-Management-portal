import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Company News', 'Policy Update', 'Recognition', 'Event', 'Urgent Notice'],
      default: 'Company News',
    },
    priority: {
      type: String,
      enum: ['normal', 'important', 'celebration', 'urgent'],
      default: 'normal',
    },
    targetDepartment: { type: String, default: 'All' },
    pinned: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    acknowledgedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

export default mongoose.model('Announcement', announcementSchema);
