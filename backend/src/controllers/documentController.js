import fs from 'node:fs';
import path from 'node:path';
import { Document } from '../models/Document.js';
import { formatBytes, uploadsRoot } from '../config/upload.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { recordActivity } from '../utils/activityLogger.js';

function formatDoc(doc) {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  return {
    ...obj,
    id: obj.docId,
    mongoId: obj._id.toString(),
    uploadedAt: (obj.uploadedAt || obj.createdAt || new Date()).toISOString().slice(0, 10),
  };
}

export const listDocuments = asyncHandler(async (req, res) => {
  const { category = 'All', search = '' } = req.query;
  const isAdmin = req.user && (req.user.role === 'Admin' || req.user.role === 'Super Admin');
  const isApprovedMember =
    isAdmin || (req.user && req.memberProfile && req.memberProfile.status === 'Approved');

  const query = {};
  if (!isAdmin) {
    if (isApprovedMember) {
      query.access = { $in: ['Public', 'All Members'] };
    } else {
      query.access = 'Public';
    }
  }
  if (category && category !== 'All') {
    query.category = category;
  }
  if (search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [{ title: regex }, { summary: regex }];
  }

  const docs = await Document.find(query).sort({ uploadedAt: -1, createdAt: -1 });
  return sendSuccess(res, 200, 'Documents fetched.', {
    documents: docs.map(formatDoc),
  });
});

export const createDocument = asyncHandler(async (req, res) => {
  const {
    title,
    category = 'Governance',
    format = 'PDF',
    access = 'All Members',
    summary = '',
    fileName: bodyFileName = 'Club_Document.pdf',
  } = req.body;

  if (!title?.trim()) {
    throw new ApiError(400, 'Document title is required.');
  }

  const count = await Document.countDocuments();
  const docId = `DOC-${String(count + 1).padStart(3, '0')}`;

  const fileName = req.file ? req.file.originalname : bodyFileName;
  const detectedFormat = req.file
    ? req.file.originalname.split('.').pop()?.toUpperCase() || format
    : format;
  const size = req.file ? formatBytes(req.file.size) : '520 KB';
  const fileUrl = req.file ? `/uploads/documents/${req.file.filename}` : '';

  const created = await Document.create({
    docId,
    title: title.trim(),
    category: category === 'Circulars' ? 'Governance' : category,
    format: detectedFormat,
    size,
    fileName,
    fileUrl,
    uploadedBy: req.user.name,
    uploadedAt: new Date(),
    access,
    summary: summary.trim() || `Shared ${detectedFormat} document (${fileName}).`,
    createdBy: req.user._id,
  });

  await recordActivity(`Uploaded document "${created.title}"`, 'document', req.user._id);

  return sendSuccess(res, 201, 'Document uploaded to sharing vault!', {
    document: formatDoc(created),
  });
});

export const downloadDocument = asyncHandler(async (req, res) => {
  const doc = await Document.findById(req.params.id);
  if (!doc) {
    throw new ApiError(404, 'Document not found.');
  }

  const isAdmin = req.user && (req.user.role === 'Admin' || req.user.role === 'Super Admin');
  const isApprovedMember =
    isAdmin || (req.user && req.memberProfile && req.memberProfile.status === 'Approved');

  if (doc.access === 'Committee Only' && !isAdmin) {
    throw new ApiError(403, 'Committee authorization required for this document.');
  }
  if (doc.access === 'All Members' && !isApprovedMember) {
    throw new ApiError(403, 'Approved member authentication required to download this document.');
  }

  doc.downloads += 1;
  await doc.save();

  if (doc.fileUrl) {
    const absPath = path.join(uploadsRoot, doc.fileUrl.replace(/^\/uploads\//, ''));
    if (fs.existsSync(absPath)) {
      return res.download(absPath, doc.fileName || `${doc.docId}.${doc.format.toLowerCase()}`);
    }
  }

  const fallbackText = [
    `PASC PARAKKALMUKKU - DOCUMENT VAULT RECORD`,
    `Document ID: ${doc.docId}`,
    `Title: ${doc.title}`,
    `Category: ${doc.category}`,
    `Uploaded By: ${doc.uploadedBy}`,
    '',
    doc.summary,
  ].join('\n');

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${doc.docId}.txt"`);
  return res.send(fallbackText);
});

export const deleteDocument = asyncHandler(async (req, res) => {
  const deleted = await Document.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw new ApiError(404, 'Document not found.');
  }
  return sendSuccess(res, 200, 'Document deleted.');
});
