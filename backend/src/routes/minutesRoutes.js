import { Router } from 'express';
import {
  listMinutes,
  createMinutes,
  updateMinutes,
  deleteMinutes,
  downloadMinutesFile,
} from '../controllers/minutesController.js';
import { protect, optionalAuth, authorize } from '../middleware/authMiddleware.js';
import { uploadMinutesFile } from '../config/upload.js';
import { objectIdParam } from '../validators/schemas.js';
import { validate } from '../validators/validate.js';

const router = Router();

router.get('/', optionalAuth, listMinutes);
router.get('/:id/download', optionalAuth, objectIdParam, validate, downloadMinutesFile);
router.post('/', protect, authorize('Super Admin', 'Admin'), uploadMinutesFile.single('file'), createMinutes);
router.put(
  '/:id',
  protect,
  authorize('Super Admin', 'Admin'),
  objectIdParam,
  validate,
  uploadMinutesFile.single('file'),
  updateMinutes
);
router.delete('/:id', protect, authorize('Super Admin', 'Admin'), objectIdParam, validate, deleteMinutes);

export default router;
