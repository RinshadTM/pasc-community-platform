import mongoose from 'mongoose';

const committeeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Committee member name is required'],
      trim: true,
      maxlength: 120,
    },
    role: {
      type: String,
      required: [true, 'Role / designation is required'],
      trim: true,
    },
    term: {
      type: String,
      required: true,
      trim: true,
      default: '2025–2027',
    },
    since: {
      type: String,
      trim: true,
      default: 'Member since 2020',
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    ward: {
      type: String,
      trim: true,
      default: 'Ward 2 - Central',
    },
    wing: {
      type: String,
      trim: true,
      default: 'Executive Board',
    },
    status: {
      type: String,
      enum: ['Active', 'Emeritus', 'Inactive'],
      default: 'Active',
    },
    initials: {
      type: String,
      trim: true,
      maxlength: 4,
    },
    responsibilities: {
      type: String,
      trim: true,
      default: '',
    },
    featured: {
      type: Boolean,
      default: false,
    },
    displayOrder: {
      type: Number,
      default: 10,
    },
    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Member',
      default: null,
    },
  },
  { timestamps: true }
);

committeeSchema.pre('save', function deriveInitials(next) {
  if (!this.initials && this.name) {
    this.initials = this.name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('');
  }
  next();
});

export const Committee = mongoose.model('Committee', committeeSchema);
