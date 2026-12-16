import mongoose from 'mongoose';

const companySettingsSchema = new mongoose.Schema(
  {
    singletonKey: { type: String, default: 'primary', unique: true },
    companyName: { type: String, default: 'PulseWork Technologies', trim: true },
    adminDomains: [{ type: String, lowercase: true, trim: true }],
    employeeDomains: [{ type: String, lowercase: true, trim: true }],
    allowOpenEmployeeDomains: { type: Boolean, default: true },
    currentRecognitionYear: { type: Number, default: 2026 },
    publishedRecognitionYears: [{ type: Number }],
    annualAwardHeadline: {
      type: String,
      default: '2026 Annual Excellence & Impact Recognition',
      trim: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model('CompanySettings', companySettingsSchema);
