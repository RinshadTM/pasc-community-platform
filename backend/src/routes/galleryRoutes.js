import { Router } from 'express';
import {
  listGallery,
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
} from '../controllers/galleryController.js';
import { protect, optionalAuth, authorize } from '../middleware/authMiddleware.js';
import { uploadGalleryFile } from '../config/upload.js';
import { objectIdParam } from '../validators/schemas.js';
import { validate } from '../validators/validate.js';

const router = Router();

router.get('/', optionalAuth, listGallery);
router.post(
  '/',
  protect,
  authorize('Super Admin', 'Admin'),
  uploadGalleryFile.single('imageFile'),
  createGalleryItem
);
router.put(
  '/:id',
  protect,
  authorize('Super Admin', 'Admin'),
  objectIdParam,
  validate,
  uploadGalleryFile.single('imageFile'),
  updateGalleryItem
);
router.delete('/:id', protect, authorize('Super Admin', 'Admin'), objectIdParam, validate, deleteGalleryItem);

export default router;
