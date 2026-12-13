import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    receiptId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Member',
      required: true,
      index: true,
    },
    memberId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    memberName: {
      type: String,
      required: true,
      trim: true,
    },
    year: {
      type: Number,
      required: true,
      min: 2000,
      max: 2100,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      default: 300,
      min: [1, 'Amount must be positive'],
    },
    method: {
      type: String,
      enum: ['UPI', 'Cash'],
      required: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Paid', 'Rejected'],
      default: 'Pending',
      index: true,
    },
    verificationStatus: {
      type: String,
      enum: ['Unverified', 'Verified', 'Rejected'],
      default: 'Unverified',
      index: true,
    },
    reference: {
      type: String,
      trim: true,
      default: '',
    },
    upiTransactionId: {
      type: String,
      trim: true,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    paidAt: {
      type: Date,
      default: Date.now,
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

paymentSchema.index({ member: 1, year: 1 });

export const Payment = mongoose.model('Payment', paymentSchema);
