import { Gallery } from '../models/Gallery.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { recordActivity } from '../utils/activityLogger.js';

export const listGallery = asyncHandler(async (req, res) => {
  const isAdmin = req.user && (req.user.role === 'Admin' || req.user.role === 'Super Admin');
  const { category = 'All', includeUnpublished = 'false' } = req.query;

  const query = {};
  if (!isAdmin || includeUnpublished !== 'true') {
    query.isPublished = true;
  }
  if (category && category !== 'All') {
    query.category = category;
  }

  const items = await Gallery.find(query).sort({ year: -1, createdAt: -1 }).lean();
  return sendSuccess(res, 200, 'Gallery items fetched.', {
    items: items.map((i) => ({ ...i, id: i._id.toString() })),
  });
});

export const createGalleryItem = asyncHandler(async (req, res) => {
  const {
    title,
    category = 'Culture',
    year = String(new Date().getFullYear()),
    caption = '',
    image: imageUrlBody = '',
    tone = 'from-emerald-900 via-emerald-700 to-amber-600',
    isPublished = true,
  } = req.body;

  const image = req.file ? `/uploads/gallery/${req.file.filename}` : imageUrlBody.trim();
  if (!title?.trim() || !image) {
    throw new ApiError(400, 'Title and image file or URL are required.');
  }

  const created = await Gallery.create({
    title: title.trim(),
    category,
    year: String(year).trim(),
    caption: caption.trim(),
    image,
    tone,
    isPublished: isPublished !== 'false' && isPublished !== false,
    createdBy: req.user._id,
  });

  await recordActivity(`Added gallery photo "${created.title}"`, 'event', req.user._id);

  return sendSuccess(res, 201, 'Gallery image added.', {
    item: { ...created.toObject(), id: created._id.toString() },
  });
});

export const updateGalleryItem = asyncHandler(async (req, res) => {
  const item = await Gallery.findById(req.params.id);
  if (!item) {
    throw new ApiError(404, 'Gallery item not found.');
  }

  const fields = ['title', 'category', 'year', 'caption', 'tone', 'isPublished'];
  for (const field of fields) {
    if (req.body[field] !== undefined) item[field] = req.body[field];
  }
  if (req.file) {
    item.image = `/uploads/gallery/${req.file.filename}`;
  } else if (req.body.image) {
    item.image = req.body.image.trim();
  }

  await item.save();
  return sendSuccess(res, 200, 'Gallery item updated.', {
    item: { ...item.toObject(), id: item._id.toString() },
  });
});

export const deleteGalleryItem = asyncHandler(async (req, res) => {
  const deleted = await Gallery.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw new ApiError(404, 'Gallery item not found.');
  }
  return sendSuccess(res, 200, 'Gallery item deleted.');
});
