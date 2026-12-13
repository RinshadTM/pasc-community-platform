import { Router } from 'express';
import {
  listMembers,
  getMember,
  createMember,
  updateMember,
  updateMemberStatus,
  toggleMemberActive,
  deleteMember,
  getDigitalId,
} from '../controllers/memberController.js';
import { protect, authorize, requireApprovedMember } from '../middleware/authMiddleware.js';
import { createMemberValidation } from '../validators/schemas.js';
import { validate } from '../validators/validate.js';

const router = Router();

router.get('/me/digital-id', protect, requireApprovedMember, (req, res, next) => {
  req.params.id = 'me';
  return getDigitalId(req, res, next);
});

router.get('/', protect, authorize('Super Admin', 'Admin'), listMembers);
router.post('/', protect, authorize('Super Admin', 'Admin'), createMemberValidation, validate, createMember);

router.get('/:id/digital-id', protect, getDigitalId);
router.get('/:id', protect, getMember);
router.put('/:id', protect, authorize('Super Admin', 'Admin'), updateMember);
router.patch('/:id/status', protect, authorize('Super Admin', 'Admin'), updateMemberStatus);
router.patch('/:id/active', protect, authorize('Super Admin', 'Admin'), toggleMemberActive);
router.delete('/:id', protect, authorize('Super Admin', 'Admin'), deleteMember);

export default router;
