import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';

export const uploadsRoot = path.resolve(process.cwd(), 'uploads');
const subdirs = ['documents', 'minutes', 'gallery'];

for (const dir of subdirs) {
  fs.mkdirSync(path.join(uploadsRoot, dir), { recursive: true });
}

const allowedMimeByFolder = {
  documents: new Set([
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain',
    'text/csv',
  ]),
  minutes: new Set(['application/pdf']),
  gallery: new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
};

function createUploader(folder, maxSizeMb = 10) {
  const storage = multer.diskStorage({
    destination(_req, _file, cb) {
      cb(null, path.join(uploadsRoot, folder));
    },
    filename(_req, file, cb) {
      const ext = path.extname(file.originalname).toLowerCase().replace(/[^a-z0-9.]/g, '');
      const unique = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
      cb(null, unique);
    },
  });

  const fileFilter = (_req, file, cb) => {
    const allowed = allowedMimeByFolder[folder];
    if (!allowed || allowed.has(file.mimetype)) {
      return cb(null, true);
    }
    return cb(new ApiError(400, `Unsupported file type "${file.mimetype}" for ${folder}.`));
  };

  return multer({
    storage,
    fileFilter,
    limits: { fileSize: maxSizeMb * 1024 * 1024 },
  });
}

export const uploadDocumentFile = createUploader('documents', 10);
export const uploadMinutesFile = createUploader('minutes', 10);
export const uploadGalleryFile = createUploader('gallery', 8);

export function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}
