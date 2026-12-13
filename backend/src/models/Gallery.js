import mongoose from 'mongoose';

const gallerySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: 140,
    },
    category: {
      type: String,
      enum: ['Festivals', 'Culture', 'Sports', 'Education', 'Welfare'],
      required: true,
      index: true,
    },
    year: {
      type: String,
      required: true,
      trim: true,
      default: () => String(new Date().getFullYear()),
    },
    caption: {
      type: String,
      trim: true,
      default: '',
    },
    image: {
      type: String,
      required: [true, 'Image URL or uploaded file is required'],
      trim: true,
    },
    tone: {
      type: String,
      default: 'from-emerald-900 via-emerald-700 to-amber-600',
    },
    isPublished: {
      type: Boolean,
      default: true,
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

export const Gallery = mongoose.model('Gallery', gallerySchema);
