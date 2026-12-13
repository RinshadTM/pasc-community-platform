import { Router } from 'express';
import {
  listDocuments,
  createDocument,
  downloadDocument,
  deleteDocument,
} from '../controllers/documentController.js';
import { protect, optionalAuth, authorize } from '../middleware/authMiddleware.js';
import { uploadDocumentFile } from '../config/upload.js';
import { objectIdParam } from '../validators/schemas.js';
import { validate } from '../validators/validate.js';

const router = Router();

router.get('/', optionalAuth, listDocuments);
router.get('/:id/download', optionalAuth, objectIdParam, validate, downloadDocument);
router.post('/', protect, authorize('Super Admin', 'Admin'), uploadDocumentFile.single('file'), createDocument);
router.delete('/:id', protect, authorize('Super Admin', 'Admin'), objectIdParam, validate, deleteDocument);

export default router;
