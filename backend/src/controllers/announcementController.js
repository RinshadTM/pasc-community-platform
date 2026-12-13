import { Announcement } from '../models/Announcement.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { recordActivity } from '../utils/activityLogger.js';

export const listAnnouncements = asyncHandler(async (req, res) => {
  const isAdmin = req.user && (req.user.role === 'Admin' || req.user.role === 'Super Admin');
  const { category = 'All', includeUnpublished = 'false' } = req.query;

  const query = {};
  if (!isAdmin || includeUnpublished !== 'true') {
    query.isPublished = true;
  }
  if (category && category !== 'All') {
    query.category = category;
  }

  const announcements = await Announcement.find(query)
    .sort({ pinned: -1, publishedAt: -1, createdAt: -1 })
    .lean();

  return sendSuccess(res, 200, 'Announcements fetched.', {
    announcements: announcements.map((a) => ({ ...a, id: a._id.toString() })),
  });
});

export const createAnnouncement = asyncHandler(async (req, res) => {
  const { title, content, category = 'General', pinned = false, isPublished = true, expiresAt = null } = req.body;

  const created = await Announcement.create({
    title: title.trim(),
    content: content.trim(),
    category,
    pinned: Boolean(pinned),
    isPublished: Boolean(isPublished),
    expiresAt: expiresAt ? new Date(expiresAt) : null,
    createdBy: req.user._id,
  });

  await recordActivity(`Published announcement "${created.title}"`, 'announcement', req.user._id);

  return sendSuccess(res, 201, 'Announcement created.', {
    announcement: { ...created.toObject(), id: created._id.toString() },
  });
});

export const updateAnnouncement = asyncHandler(async (req, res) => {
  const item = await Announcement.findById(req.params.id);
  if (!item) {
    throw new ApiError(404, 'Announcement not found.');
  }

  const fields = ['title', 'content', 'category', 'pinned', 'isPublished', 'expiresAt'];
  for (const field of fields) {
    if (req.body[field] !== undefined) item[field] = req.body[field];
  }
  await item.save();

  await recordActivity(`Updated announcement "${item.title}"`, 'announcement', req.user._id);

  return sendSuccess(res, 200, 'Announcement updated.', {
    announcement: { ...item.toObject(), id: item._id.toString() },
  });
});

export const deleteAnnouncement = asyncHandler(async (req, res) => {
  const deleted = await Announcement.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw new ApiError(404, 'Announcement not found.');
  }

  await recordActivity(`Deleted announcement "${deleted.title}"`, 'announcement', req.user._id);
  return sendSuccess(res, 200, 'Announcement deleted.');
});
