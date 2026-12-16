import mongoose from 'mongoose';

const certificationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    issuer: { type: String, default: '', trim: true },
    year: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const annualRecognitionSchema = new mongoose.Schema(
  {
    year: { type: Number, required: true },
    rank: { type: Number, required: true },
    score: { type: Number, required: true },
    badge: { type: String, default: '' },
    commendation: { type: String, default: '' },
    published: { type: Boolean, default: false },
    awardedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['admin', 'employee'], required: true, default: 'employee' },
    domain: { type: String, required: true, lowercase: true, trim: true },
    employeeCode: { type: String, unique: true, sparse: true, trim: true },
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    rejectionReason: { type: String, default: '' },
    approvedAt: { type: Date },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    // Organization metadata
    department: {
      type: String,
      enum: ['Engineering', 'Design', 'Product', 'Sales & Growth', 'Operations', 'People & HR', 'Finance', 'Executive'],
      default: 'Engineering',
    },
    designation: { type: String, default: 'Associate Specialist', trim: true },
    employmentType: {
      type: String,
      enum: ['Full-Time', 'Contract', 'Intern'],
      default: 'Full-Time',
    },
    workMode: {
      type: String,
      enum: ['Hybrid', 'Remote', 'On-site'],
      default: 'Hybrid',
    },
    location: { type: String, default: '', trim: true },
    joiningDate: { type: Date, default: Date.now },
    managerName: { type: String, default: 'Elena Vance', trim: true },
    salaryBand: { type: String, default: 'Band L2 · Standard', trim: true },

    // Employee self-service profile details
    phone: { type: String, default: '', trim: true },
    bio: { type: String, default: '', trim: true, maxlength: 600 },
    avatarColor: {
      type: String,
      enum: ['indigo', 'emerald', 'amber', 'rose', 'sky', 'violet'],
      default: 'indigo',
    },
    skills: [{ type: String, trim: true }],
    certifications: [certificationSchema],
    education: {
      degree: { type: String, default: '', trim: true },
      institution: { type: String, default: '', trim: true },
      graduationYear: { type: String, default: '', trim: true },
    },
    emergencyContact: {
      name: { type: String, default: '', trim: true },
      relation: { type: String, default: '', trim: true },
      phone: { type: String, default: '', trim: true },
    },
    socialLinks: {
      linkedin: { type: String, default: '', trim: true },
      github: { type: String, default: '', trim: true },
      portfolio: { type: String, default: '', trim: true },
    },
    address: { type: String, default: '', trim: true },
    bankAccountLast4: { type: String, default: '', trim: true, maxlength: 4 },

    // Performance & Annual recognition summary
    currentPulseScore: { type: Number, default: 75, min: 0, max: 100 },
    annualRecognitions: [annualRecognitionSchema],
  },
  { timestamps: true }
);

/**
 * Compute dynamic profile completeness percentage (0-100).
 */
userSchema.methods.calculateProfileCompletion = function calculateProfileCompletion() {
  const checks = [
    Boolean(this.phone?.trim()),
    Boolean(this.bio?.trim()),
    Boolean(this.location?.trim()),
    Boolean(this.designation?.trim()),
    Array.isArray(this.skills) && this.skills.length > 0,
    Array.isArray(this.certifications) && this.certifications.length > 0,
    Boolean(this.education?.degree?.trim()),
    Boolean(this.emergencyContact?.name?.trim() && this.emergencyContact?.phone?.trim()),
    Boolean(this.socialLinks?.linkedin?.trim() || this.socialLinks?.github?.trim() || this.socialLinks?.portfolio?.trim()),
    Boolean(this.address?.trim()),
  ];
  const completed = checks.filter(Boolean).length;
  return Math.round((completed / checks.length) * 100);
};

userSchema.methods.toClientJSON = function toClientJSON() {
  const obj = this.toObject({ virtuals: false });
  delete obj.passwordHash;
  obj.profileCompletion = this.calculateProfileCompletion();
  return obj;
};

export default mongoose.model('User', userSchema);
