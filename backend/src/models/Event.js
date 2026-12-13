import mongoose from 'mongoose';

const eventRsvpSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    memberId: { type: String, trim: true, default: '' },
    name: { type: String, trim: true, required: true },
    phone: { type: String, trim: true, default: '' },
    email: { type: String, trim: true, lowercase: true, default: '' },
    reservedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      maxlength: 160,
    },
    category: {
      type: String,
      required: true,
      enum: ['Cultural Festival', 'Governance', 'Sports', 'Workshop', 'Welfare'],
      default: 'Cultural Festival',
    },
    date: {
      type: Date,
      required: [true, 'Event date is required'],
      index: true,
    },
    time: {
      type: String,
      required: true,
      trim: true,
      default: '5:00 PM – 8:00 PM',
    },
    venue: {
      type: String,
      required: [true, 'Venue is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    highlight: {
      type: String,
      trim: true,
      default: 'Club Program',
    },
    capacity: {
      type: Number,
      default: 150,
      min: 1,
    },
    budget: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: ['Upcoming', 'Completed', 'Cancelled'],
      default: 'Upcoming',
      index: true,
    },
    organizer: {
      type: String,
      trim: true,
      default: 'Executive Committee',
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    rsvps: [eventRsvpSchema],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

export const Event = mongoose.model('Event', eventSchema);
