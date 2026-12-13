import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/settingsController.js';
import { createInquiry, listInquiries, updateInquiryStatus } from '../controllers/inquiryController.js';
import { getPublicStats, getAdminDashboard } from '../controllers/dashboardController.js';
import { verifyMemberQr } from '../controllers/memberController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { inquiryValidation, objectIdParam } from '../validators/schemas.js';
import { validate } from '../validators/validate.js';

import authRoutes from './authRoutes.js';
import memberRoutes from './memberRoutes.js';
import paymentRoutes from './paymentRoutes.js';
import committeeRoutes from './committeeRoutes.js';
import eventRoutes from './eventRoutes.js';
import announcementRoutes from './announcementRoutes.js';
import galleryRoutes from './galleryRoutes.js';
import rulesRoutes from './rulesRoutes.js';
import minutesRoutes from './minutesRoutes.js';
import documentRoutes from './documentRoutes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'PASC Backend API is healthy',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/members', memberRoutes);
router.use('/payments', paymentRoutes);
router.use('/committee', committeeRoutes);
router.use('/events', eventRoutes);
router.use('/announcements', announcementRoutes);
router.use('/gallery', galleryRoutes);
router.use('/rules', rulesRoutes);
router.use('/minutes', minutesRoutes);
router.use('/documents', documentRoutes);

router.get('/verify/:token', verifyMemberQr);

router.get('/dashboard/public', getPublicStats);
router.get('/dashboard/admin', protect, authorize('Super Admin', 'Admin'), getAdminDashboard);

router.get('/settings', getSettings);
router.put('/settings', protect, authorize('Super Admin', 'Admin'), updateSettings);

router.post('/inquiries', inquiryValidation, validate, createInquiry);
router.get('/inquiries', protect, authorize('Super Admin', 'Admin'), listInquiries);
router.patch('/inquiries/:id', protect, authorize('Super Admin', 'Admin'), objectIdParam, validate, updateInquiryStatus);

export default router;
