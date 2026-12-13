import fs from 'node:fs';
import path from 'node:path';
import { MeetingMinutes } from '../models/MeetingMinutes.js';
import { formatBytes, uploadsRoot } from '../config/upload.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { recordActivity } from '../utils/activityLogger.js';

function formatMinutes(item) {
  const obj = typeof item.toObject === 'function' ? item.toObject() : { ...item };
  return {
    ...obj,
    id: obj.minutesId,
    mongoId: obj._id.toString(),
    date: obj.date instanceof Date ? obj.date.toISOString().slice(0, 10) : String(obj.date).slice(0, 10),
  };
}

export const listMinutes = asyncHandler(async (req, res) => {
  const isAdmin = req.user && (req.user.role === 'Admin' || req.user.role === 'Super Admin');
  const { status = 'All', search = '' } = req.query;

  const query = {};
  if (!isAdmin) {
    query.isPublished = true;
    query.status = 'Approved';
  } else if (status && status !== 'All') {
    query.status = status;
  }

  if (search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [{ title: regex }, { summary: regex }, { chairperson: regex }];
  }

  const list = await MeetingMinutes.find(query).sort({ date: -1, createdAt: -1 });
  return sendSuccess(res, 200, 'Meeting minutes fetched.', {
    minutes: list.map(formatMinutes),
  });
});

export const createMinutes = asyncHandler(async (req, res) => {
  const {
    title,
    date = new Date().toISOString().slice(0, 10),
    chairperson = 'Abdul Rasheed K.P.',
    attendeesCount = 12,
    status = 'Approved',
    summary,
    resolutions,
    resolutionsText = '',
    fileName: bodyFileName = 'PASC_Meeting_Minutes.pdf',
  } = req.body;

  if (!title?.trim() || !summary?.trim()) {
    throw new ApiError(400, 'Title and executive summary are required.');
  }

  let parsedResolutions = [];
  if (Array.isArray(resolutions)) {
    parsedResolutions = resolutions.map((r) => String(r).trim()).filter(Boolean);
  } else if (typeof resolutions === 'string' && resolutions.trim()) {
    try {
      const json = JSON.parse(resolutions);
      if (Array.isArray(json)) parsedResolutions = json;
    } catch {
      parsedResolutions = resolutions.split('\n').map((s) => s.trim()).filter(Boolean);
    }
  } else if (resolutionsText) {
    parsedResolutions = resolutionsText.split('\n').map((s) => s.trim()).filter(Boolean);
  }

  const count = await MeetingMinutes.countDocuments();
  const year = new Date(date).getFullYear() || new Date().getFullYear();
  const minutesId = `MIN-${year}-${String(count + 11).padStart(2, '0')}`;

  const fileName = req.file ? req.file.originalname : bodyFileName;
  const fileSize = req.file ? formatBytes(req.file.size) : '340 KB';
  const fileUrl = req.file ? `/uploads/minutes/${req.file.filename}` : '';

  const created = await MeetingMinutes.create({
    minutesId,
    title: title.trim(),
    date: new Date(date),
    chairperson: chairperson.trim(),
    attendeesCount: Number(attendeesCount) || 12,
    quorum: `Met (${Number(attendeesCount) || 12}/15)`,
    status,
    fileName,
    fileSize,
    fileUrl,
    summary: summary.trim(),
    resolutions:
      parsedResolutions.length > 0
        ? parsedResolutions
        : ['Minutes recorded and archived by Secretary.'],
    isPublished: status === 'Approved',
    createdBy: req.user._id,
  });

  await recordActivity(`Published meeting minutes "${created.title}"`, 'document', req.user._id);

  return sendSuccess(res, 201, 'Meeting minutes uploaded and published!', {
    minutes: formatMinutes(created),
  });
});

export const updateMinutes = asyncHandler(async (req, res) => {
  const item = await MeetingMinutes.findById(req.params.id);
  if (!item) {
    throw new ApiError(404, 'Meeting minutes record not found.');
  }

  const fields = ['title', 'chairperson', 'attendeesCount', 'status', 'summary', 'resolutions', 'isPublished'];
  for (const field of fields) {
    if (req.body[field] !== undefined) item[field] = req.body[field];
  }
  if (req.body.date !== undefined) item.date = new Date(req.body.date);
  if (req.file) {
    item.fileName = req.file.originalname;
    item.fileSize = formatBytes(req.file.size);
    item.fileUrl = `/uploads/minutes/${req.file.filename}`;
  }

  await item.save();
  return sendSuccess(res, 200, 'Meeting minutes updated.', { minutes: formatMinutes(item) });
});

export const deleteMinutes = asyncHandler(async (req, res) => {
  const deleted = await MeetingMinutes.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw new ApiError(404, 'Meeting minutes record not found.');
  }
  return sendSuccess(res, 200, 'Meeting minutes deleted.');
});

export const downloadMinutesFile = asyncHandler(async (req, res) => {
  const item = await MeetingMinutes.findById(req.params.id);
  if (!item) {
    throw new ApiError(404, 'Meeting minutes record not found.');
  }

  if (item.fileUrl) {
    const absPath = path.join(uploadsRoot, item.fileUrl.replace(/^\/uploads\//, ''));
    if (fs.existsSync(absPath)) {
      return res.download(absPath, item.fileName || 'PASC_Minutes.pdf');
    }
  }

  // Fallback: generate clean downloadable text/summary record when no binary PDF was attached in seed data
  const content = [
    `PASC PARAKKALMUKKU - OFFICIAL MEETING MINUTES`,
    `Reference: ${item.minutesId}`,
    `Title: ${item.title}`,
    `Date: ${item.date.toISOString().slice(0, 10)}`,
    `Chairperson: ${item.chairperson}`,
    `Quorum: ${item.quorum}`,
    `Status: ${item.status}`,
    '',
    'EXECUTIVE SUMMARY:',
    item.summary,
    '',
    'PASSED RESOLUTIONS:',
    ...(item.resolutions || []).map((r, i) => `${i + 1}. ${r}`),
  ].join('\n');

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${item.minutesId}.txt"`);
  return res.send(content);
});
