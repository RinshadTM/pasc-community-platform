import { Router } from 'express';
import {
  listCommittee,
  createCommitteeMember,
  updateCommitteeMember,
  deleteCommitteeMember,
} from '../controllers/committeeController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { objectIdParam } from '../validators/schemas.js';
import { validate } from '../validators/validate.js';

const router = Router();

router.get('/', listCommittee);
router.post('/', protect, authorize('Super Admin', 'Admin'), createCommitteeMember);
router.put('/:id', protect, authorize('Super Admin', 'Admin'), objectIdParam, validate, updateCommitteeMember);
router.delete('/:id', protect, authorize('Super Admin', 'Admin'), objectIdParam, validate, deleteCommitteeMember);

export default router;
