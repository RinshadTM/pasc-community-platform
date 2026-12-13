import mongoose from 'mongoose';

const articleSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, trim: true },
    heading: { type: String, required: true, trim: true },
    text: { type: String, required: true, trim: true },
  },
  { _id: true }
);

const clubRulesSchema = new mongoose.Schema(
  {
    chapter: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    order: {
      type: Number,
      default: 1,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    articles: {
      type: [articleSchema],
      default: [],
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

export const ClubRules = mongoose.model('ClubRules', clubRulesSchema);
