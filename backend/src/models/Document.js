import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema(
  {
    docId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Document title is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: ['Financial', 'Governance', 'Events', 'Forms', 'Sports'],
      default: 'Governance',
      index: true,
    },
    format: {
      type: String,
      trim: true,
      default: 'PDF',
    },
    size: {
      type: String,
      trim: true,
      default: '520 KB',
    },
    fileName: {
      type: String,
      trim: true,
      default: '',
    },
    fileUrl: {
      type: String,
      trim: true,
      default: '',
    },
    uploadedBy: {
      type: String,
      trim: true,
      default: 'Committee Desk',
    },
    uploadedAt: {
      type: Date,
      default: Date.now,
    },
    downloads: {
      type: Number,
      default: 0,
    },
    access: {
      type: String,
      enum: ['Public', 'All Members', 'Committee Only'],
      default: 'All Members',
      index: true,
    },
    summary: {
      type: String,
      trim: true,
      default: '',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

export const Document = mongoose.model('Document', documentSchema);
