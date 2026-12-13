import { Router } from 'express';
import {
  listPayments,
  getMyPayments,
  submitMemberPayment,
  recordPayment,
  verifyPayment,
  deletePayment,
} from '../controllers/paymentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { paymentValidation } from '../validators/schemas.js';
import { validate } from '../validators/validate.js';

const router = Router();

router.get('/my', protect, getMyPayments);
router.post('/submit', protect, submitMemberPayment);

router.get('/', protect, authorize('Super Admin', 'Admin'), listPayments);
router.post('/', protect, authorize('Super Admin', 'Admin'), paymentValidation, validate, recordPayment);
router.patch('/:id/verify', protect, authorize('Super Admin', 'Admin'), verifyPayment);
router.delete('/:id', protect, authorize('Super Admin', 'Admin'), deletePayment);

export default router;
