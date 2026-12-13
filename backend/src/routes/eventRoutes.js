import { Router } from 'express';
import {
  listEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  rsvpEvent,
} from '../controllers/eventController.js';
import { protect, optionalAuth, authorize } from '../middleware/authMiddleware.js';
import { eventValidation, objectIdParam } from '../validators/schemas.js';
import { validate } from '../validators/validate.js';

const router = Router();

router.get('/', optionalAuth, listEvents);
router.get('/:id', objectIdParam, validate, getEvent);
router.post('/:id/rsvp', optionalAuth, objectIdParam, validate, rsvpEvent);

router.post('/', protect, authorize('Super Admin', 'Admin'), eventValidation, validate, createEvent);
router.put('/:id', protect, authorize('Super Admin', 'Admin'), objectIdParam, validate, updateEvent);
router.delete('/:id', protect, authorize('Super Admin', 'Admin'), objectIdParam, validate, deleteEvent);

export default router;
