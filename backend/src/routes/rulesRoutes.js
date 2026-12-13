import { Router } from 'express';
import {
  listRules,
  createChapter,
  updateChapter,
  addArticle,
  deleteArticle,
  deleteChapter,
} from '../controllers/rulesController.js';
import { protect, optionalAuth, authorize } from '../middleware/authMiddleware.js';
import { objectIdParam } from '../validators/schemas.js';
import { validate } from '../validators/validate.js';

const router = Router();

router.get('/', optionalAuth, listRules);
router.post('/', protect, authorize('Super Admin', 'Admin'), createChapter);
router.put('/:id', protect, authorize('Super Admin', 'Admin'), objectIdParam, validate, updateChapter);
router.delete('/:id', protect, authorize('Super Admin', 'Admin'), objectIdParam, validate, deleteChapter);
router.post('/:id/articles', protect, authorize('Super Admin', 'Admin'), objectIdParam, validate, addArticle);
router.delete('/:id/articles/:articleId', protect, authorize('Super Admin', 'Admin'), deleteArticle);

export default router;
