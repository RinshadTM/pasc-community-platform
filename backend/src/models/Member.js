import mongoose from 'mongoose';

const memberSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    memberId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Member full name is required'],
      trim: true,
      maxlength: 120,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      index: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    ward: {
      type: String,
      required: [true, 'Ward is required'],
      trim: true,
      index: true,
    },
    wing: {
      type: String,
      required: [true, 'Club wing is required'],
      trim: true,
    },
    clubRole: {
      type: String,
      default: 'Applicant',
      trim: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
    membershipYear: {
      type: Number,
      default: () => new Date().getFullYear(),
    },
    preferredPaymentMethod: {
      type: String,
      enum: ['UPI', 'Cash'],
      default: 'UPI',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    qrToken: {
      type: String,
      unique: true,
      sparse: true,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    approvedAt: {
      type: Date,
      default: null,
    },
    rejectionReason: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

memberSchema.index({ name: 'text', memberId: 'text', phone: 'text', ward: 'text' });

export const Member = mongoose.model('Member', memberSchema);
