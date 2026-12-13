import { Router } from 'express';
import {
  listAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} from '../controllers/announcementController.js';
import { protect, optionalAuth, authorize } from '../middleware/authMiddleware.js';
import { announcementValidation, objectIdParam } from '../validators/schemas.js';
import { validate } from '../validators/validate.js';

const router = Router();

router.get('/', optionalAuth, listAnnouncements);
router.post('/', protect, authorize('Super Admin', 'Admin'), announcementValidation, validate, createAnnouncement);
router.put('/:id', protect, authorize('Super Admin', 'Admin'), objectIdParam, validate, updateAnnouncement);
router.delete('/:id', protect, authorize('Super Admin', 'Admin'), objectIdParam, validate, deleteAnnouncement);

export default router;
