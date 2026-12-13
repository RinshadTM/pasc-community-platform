import mongoose from 'mongoose';

const expenseItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    value: { type: Number, required: true, min: 0 },
    color: { type: String, default: '#047857' },
  },
  { _id: false }
);

const clubSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'default',
      unique: true,
    },
    clubName: {
      type: String,
      default: 'Parakkalmukku Arts & Cultural Club',
      trim: true,
    },
    shortName: {
      type: String,
      default: 'PASC',
      trim: true,
    },
    malayalamName: {
      type: String,
      default: 'പറക്കൽമുക്ക് കലാ സാംസ്കാരിക വേദി',
      trim: true,
    },
    location: {
      type: String,
      default: 'Parakkalmukku, Malappuram, Kerala 679340',
      trim: true,
    },
    registrationNumber: {
      type: String,
      default: 'KKD/CA/418/2000',
      trim: true,
    },
    establishedYear: {
      type: Number,
      default: 2004,
    },
    annualFee: {
      type: Number,
      default: 300,
    },
    upiId: {
      type: String,
      default: 'pascparakkalmukku@okaxis',
      trim: true,
    },
    email: {
      type: String,
      default: 'contact@pascparakkalmukku.org',
      trim: true,
    },
    phone: {
      type: String,
      default: '+91 98470 42190',
      trim: true,
    },
    defaultLanguage: {
      type: String,
      default: 'English + Malayalam',
    },
    requireCommitteeApproval: {
      type: Boolean,
      default: true,
    },
    enableDigitalQrCards: {
      type: Boolean,
      default: true,
    },
    expenseBreakdown: {
      type: [expenseItemSchema],
      default: [
        { name: 'Cultural Events', value: 42000, color: '#047857' },
        { name: 'Sports Leagues', value: 18000, color: '#D4AF37' },
        { name: 'Library & Books', value: 12000, color: '#059669' },
        { name: 'Welfare & Relief', value: 16500, color: '#064E3B' },
        { name: 'Operations', value: 6800, color: '#6EE7B7' },
      ],
    },
  },
  { timestamps: true }
);

export const ClubSettings = mongoose.model('ClubSettings', clubSettingsSchema);
