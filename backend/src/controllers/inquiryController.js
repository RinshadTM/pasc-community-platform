import { Inquiry } from '../models/Inquiry.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { recordActivity } from '../utils/activityLogger.js';

export const createInquiry = asyncHandler(async (req, res) => {
  const { name, phone = '', topic = 'Membership Inquiry', message } = req.body;
  const created = await Inquiry.create({
    name: name.trim(),
    phone: phone.trim(),
    topic: topic.trim(),
    message: message.trim(),
  });

  await recordActivity(`New contact inquiry from ${created.name} (${created.topic})`, 'member');

  return sendSuccess(res, 201, 'Message sent! Our Secretary desk will respond shortly.', {
    inquiry: created,
  });
});

export const listInquiries = asyncHandler(async (_req, res) => {
  const inquiries = await Inquiry.find().sort({ createdAt: -1 }).lean();
  return sendSuccess(res, 200, 'Inquiries fetched.', { inquiries });
});

export const updateInquiryStatus = asyncHandler(async (req, res) => {
  const inquiry = await Inquiry.findById(req.params.id);
  if (!inquiry) {
    throw new ApiError(404, 'Inquiry not found.');
  }
  if (!['New', 'Reviewed', 'Resolved'].includes(req.body.status)) {
    throw new ApiError(400, 'Invalid inquiry status.');
  }
  inquiry.status = req.body.status;
  await inquiry.save();
  return sendSuccess(res, 200, 'Inquiry status updated.', { inquiry });
});
