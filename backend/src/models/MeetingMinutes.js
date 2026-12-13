import mongoose from 'mongoose';

const meetingMinutesSchema = new mongoose.Schema(
  {
    minutesId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Meeting title is required'],
      trim: true,
    },
    date: {
      type: Date,
      required: true,
      index: true,
    },
    chairperson: {
      type: String,
      required: true,
      trim: true,
    },
    attendeesCount: {
      type: Number,
      default: 12,
      min: 1,
    },
    quorum: {
      type: String,
      trim: true,
      default: 'Met (12/15)',
    },
    status: {
      type: String,
      enum: ['Approved', 'Draft'],
      default: 'Approved',
      index: true,
    },
    fileName: {
      type: String,
      trim: true,
      default: 'PASC_Minutes.pdf',
    },
    fileSize: {
      type: String,
      trim: true,
      default: '320 KB',
    },
    fileUrl: {
      type: String,
      trim: true,
      default: '',
    },
    summary: {
      type: String,
      required: [true, 'Executive summary is required'],
      trim: true,
    },
    resolutions: {
      type: [String],
      default: [],
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

export const MeetingMinutes = mongoose.model('MeetingMinutes', meetingMinutesSchema);
