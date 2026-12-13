import { body, param } from 'express-validator';

export const registerValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('Full name must be between 2 and 120 characters'),
  body('fullName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('Full name must be between 2 and 120 characters'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .isLength({ min: 7, max: 20 })
    .withMessage('Please provide a valid phone number'),
  body('email')
    .optional({ checkFalsy: true })
    .trim()
    .isEmail()
    .withMessage('Please enter a valid email address')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6, max: 128 })
    .withMessage('Password must be at least 6 characters long'),
  body('ward').trim().notEmpty().withMessage('Ward / locality is required'),
  body('wing').optional().trim().notEmpty().withMessage('Club wing cannot be empty'),
  body('interest').optional().trim(),
  body('paymentMethod')
    .optional()
    .isIn(['UPI', 'Cash'])
    .withMessage('Payment method must be UPI or Cash'),
];

export const loginValidation = [
  body('identifier')
    .trim()
    .notEmpty()
    .withMessage('Email, phone number, or Member ID is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

export const createMemberValidation = [
  body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Full name is required'),
  body('phone').trim().isLength({ min: 7, max: 20 }).withMessage('Valid phone number is required'),
  body('email')
    .optional({ checkFalsy: true })
    .trim()
    .isEmail()
    .withMessage('Invalid email address')
    .normalizeEmail(),
  body('ward').trim().notEmpty().withMessage('Ward is required'),
  body('wing').optional().trim().notEmpty(),
  body('status').optional().isIn(['Pending', 'Approved', 'Rejected']),
  body('feeStatus').optional().isIn(['Paid', 'Pending', 'Unpaid']),
];

export const paymentValidation = [
  body('memberId').optional().trim(),
  body('memberName').optional().trim(),
  body('year').isInt({ min: 2000, max: 2100 }).withMessage('Valid subscription year is required'),
  body('method').isIn(['UPI', 'Cash']).withMessage('Payment method must be UPI or Cash'),
  body('amount')
    .optional()
    .isFloat({ min: 1 })
    .withMessage('Payment amount must be greater than 0'),
  body('reference').optional().trim().isLength({ max: 120 }),
];

export const eventValidation = [
  body('title').trim().isLength({ min: 2, max: 160 }).withMessage('Event title is required'),
  body('category')
    .optional()
    .isIn(['Cultural Festival', 'Governance', 'Sports', 'Workshop', 'Welfare'])
    .withMessage('Invalid event category'),
  body('date').notEmpty().withMessage('Event date is required'),
  body('venue').trim().notEmpty().withMessage('Venue is required'),
  body('capacity').optional().isInt({ min: 1, max: 10000 }),
  body('budget').optional().isFloat({ min: 0 }),
];

export const announcementValidation = [
  body('title').trim().isLength({ min: 2, max: 160 }).withMessage('Title is required'),
  body('content').trim().isLength({ min: 5, max: 3000 }).withMessage('Content is required'),
  body('category').optional().isIn(['General', 'Event', 'Governance', 'Urgent', 'Welfare']),
];

export const inquiryValidation = [
  body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Your name is required'),
  body('phone').optional().trim().isLength({ max: 25 }),
  body('topic').optional().trim().isLength({ max: 120 }),
  body('message').trim().isLength({ min: 5, max: 2000 }).withMessage('Message must be at least 5 characters'),
];

export const objectIdParam = [
  param('id').isMongoId().withMessage('Invalid resource ID format'),
];
