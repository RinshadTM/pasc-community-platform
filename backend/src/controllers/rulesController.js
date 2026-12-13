import { ClubRules } from '../models/ClubRules.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { recordActivity } from '../utils/activityLogger.js';

function formatChapter(ch) {
  const obj = typeof ch.toObject === 'function' ? ch.toObject() : { ...ch };
  return {
    ...obj,
    id: obj._id.toString(),
    updatedAt: (obj.updatedAt || new Date()).toISOString().slice(0, 10),
  };
}

export const listRules = asyncHandler(async (req, res) => {
  const isAdmin = req.user && (req.user.role === 'Admin' || req.user.role === 'Super Admin');
  const query = isAdmin ? {} : { isPublished: true };
  const chapters = await ClubRules.find(query).sort({ order: 1, createdAt: 1 });
  return sendSuccess(res, 200, 'Club rules fetched.', {
    chapters: chapters.map(formatChapter),
  });
});

export const createChapter = asyncHandler(async (req, res) => {
  const { chapter, title, order = 10, articles = [], isPublished = true } = req.body;
  if (!chapter?.trim() || !title?.trim()) {
    throw new ApiError(400, 'Chapter label and title are required.');
  }

  const created = await ClubRules.create({
    chapter: chapter.trim(),
    title: title.trim(),
    order: Number(order) || 10,
    articles,
    isPublished,
    updatedBy: req.user._id,
  });

  await recordActivity(`Created constitution chapter "${created.chapter}"`, 'rules', req.user._id);

  return sendSuccess(res, 201, 'Chapter created.', { chapter: formatChapter(created) });
});

export const updateChapter = asyncHandler(async (req, res) => {
  const ch = await ClubRules.findById(req.params.id);
  if (!ch) {
    throw new ApiError(404, 'Rule chapter not found.');
  }

  const fields = ['chapter', 'title', 'order', 'articles', 'isPublished'];
  for (const field of fields) {
    if (req.body[field] !== undefined) ch[field] = req.body[field];
  }
  ch.updatedBy = req.user._id;
  await ch.save();

  await recordActivity(`Updated constitution chapter "${ch.chapter}"`, 'rules', req.user._id);
  return sendSuccess(res, 200, 'Chapter updated.', { chapter: formatChapter(ch) });
});

export const addArticle = asyncHandler(async (req, res) => {
  const ch = await ClubRules.findById(req.params.id);
  if (!ch) {
    throw new ApiError(404, 'Rule chapter not found.');
  }

  const { code = 'Art. New', heading, text } = req.body;
  if (!heading?.trim() || !text?.trim()) {
    throw new ApiError(400, 'Article heading and text are required.');
  }

  ch.articles.push({
    code: code.trim(),
    heading: heading.trim(),
    text: text.trim(),
  });
  ch.updatedBy = req.user._id;
  await ch.save();

  await recordActivity(`Added bylaw ${code.trim()} to ${ch.chapter}`, 'rules', req.user._id);
  return sendSuccess(res, 201, 'New bylaw article added to Niyamavali!', {
    chapter: formatChapter(ch),
  });
});

export const deleteArticle = asyncHandler(async (req, res) => {
  const ch = await ClubRules.findById(req.params.id);
  if (!ch) {
    throw new ApiError(404, 'Rule chapter not found.');
  }

  ch.articles = ch.articles.filter((a) => a._id.toString() !== req.params.articleId);
  ch.updatedBy = req.user._id;
  await ch.save();

  return sendSuccess(res, 200, 'Article removed.', { chapter: formatChapter(ch) });
});

export const deleteChapter = asyncHandler(async (req, res) => {
  const deleted = await ClubRules.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw new ApiError(404, 'Rule chapter not found.');
  }
  return sendSuccess(res, 200, 'Chapter deleted.');
});
