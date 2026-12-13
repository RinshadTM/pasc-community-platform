import mongoose from 'mongoose';
import { Payment } from '../models/Payment.js';
import { Member } from '../models/Member.js';
import { ClubSettings } from '../models/ClubSettings.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateNextReceiptId } from './authController.js';
import { recordActivity } from '../utils/activityLogger.js';

export const listPayments = asyncHandler(async (req, res) => {
  const { year = 'All', method = 'All', status = 'All', search = '' } = req.query;
  const query = {};

  if (year !== 'All') {
    query.year = Number(year);
  }
  if (method !== 'All') {
    query.method = method;
  }
  if (status !== 'All') {
    query.status = status;
  }
  if (search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [
      { receiptId: regex },
      { memberName: regex },
      { memberId: regex },
      { reference: regex },
      { upiTransactionId: regex },
    ];
  }

  const payments = await Payment.find(query).sort({ year: -1, paidAt: -1, createdAt: -1 }).lean();
  const formatted = payments.map((p) => ({
    ...p,
    id: p.receiptId,
    mongoId: p._id,
  }));

  const allPayments = await Payment.find().lean();
  const totalCollected = allPayments
    .filter((p) => p.status === 'Paid')
    .reduce((sum, p) => sum + p.amount, 0);
  const paidCount = allPayments.filter((p) => p.status === 'Paid').length;
  const pendingCount = allPayments.filter((p) => p.status === 'Pending').length;

  return sendSuccess(res, 200, 'Payments fetched successfully.', {
    payments: formatted,
    summary: {
      totalCollected,
      paidCount,
      pendingCount,
    },
  });
});

export const getMyPayments = asyncHandler(async (req, res) => {
  if (!req.memberProfile) {
    return sendSuccess(res, 200, 'No member profile found.', {
      payments: [],
      currentYearPaid: false,
      annualFee: 300,
    });
  }

  const settings = await ClubSettings.findOne({ key: 'default' }).lean();
  const annualFee = settings?.annualFee || 300;
  const currentYear = new Date().getFullYear();

  const payments = await Payment.find({ member: req.memberProfile._id })
    .sort({ year: -1, createdAt: -1 })
    .lean();

  const currentYearPaid = payments.some((p) => p.year === currentYear && p.status === 'Paid');

  return sendSuccess(res, 200, 'Member payment history fetched.', {
    payments: payments.map((p) => ({ ...p, id: p.receiptId, mongoId: p._id })),
    currentYearPaid,
    currentYear,
    annualFee,
    upiId: settings?.upiId || 'pascparakkalmukku@okaxis',
  });
});

export const submitMemberPayment = asyncHandler(async (req, res) => {
  if (!req.memberProfile) {
    throw new ApiError(403, 'No membership profile linked to this account.');
  }

  const settings = await ClubSettings.findOne({ key: 'default' }).lean();
  const annualFee = settings?.annualFee || 300;
  const year = Number(req.body.year || new Date().getFullYear());
  const method = req.body.method === 'Cash' ? 'Cash' : 'UPI';
  const upiTransactionId = (req.body.upiTransactionId || req.body.reference || '').trim();

  if (method === 'UPI' && !upiTransactionId) {
    throw new ApiError(400, 'Please enter your UPI Transaction ID / UTR for verification.');
  }

  const alreadyPaid = await Payment.findOne({
    member: req.memberProfile._id,
    year,
    status: 'Paid',
  });
  if (alreadyPaid) {
    throw new ApiError(409, `Membership fee for ${year} is already paid and verified.`);
  }

  const existingPending = await Payment.findOne({
    member: req.memberProfile._id,
    year,
    status: 'Pending',
  });

  if (existingPending) {
    existingPending.method = method;
    existingPending.upiTransactionId = upiTransactionId;
    existingPending.reference =
      method === 'UPI' ? upiTransactionId : 'Due at Club Office';
    existingPending.verificationStatus = 'Unverified';
    existingPending.paidAt = new Date();
    await existingPending.save();

    return sendSuccess(
      res,
      200,
      'Payment verification request updated. Awaiting Treasurer/Admin verification.',
      {
        payment: { ...existingPending.toObject(), id: existingPending.receiptId, mongoId: existingPending._id },
      }
    );
  }

  const receiptId = await generateNextReceiptId(year);
  // NEVER mark UPI payment as Verified/Paid automatically without actual admin verification
  const created = await Payment.create({
    receiptId,
    member: req.memberProfile._id,
    memberId: req.memberProfile.memberId,
    memberName: req.memberProfile.name,
    year,
    amount: annualFee,
    method,
    status: 'Pending',
    verificationStatus: 'Unverified',
    upiTransactionId: method === 'UPI' ? upiTransactionId : '',
    reference: method === 'UPI' ? upiTransactionId : 'Due at Club Office',
    recordedBy: req.user._id,
  });

  await recordActivity(
    `${method} fee verification requested by ${req.memberProfile.name} (${year})`,
    'payment',
    req.user._id
  );

  return sendSuccess(
    res,
    201,
    'Payment submitted for verification. An admin will verify your receipt shortly.',
    {
      payment: { ...created.toObject(), id: created.receiptId, mongoId: created._id },
    }
  );
});

export const recordPayment = asyncHandler(async (req, res) => {
  const { memberId, memberName, year, method, reference = '', verifyNow = true } = req.body;
  const settings = await ClubSettings.findOne({ key: 'default' }).lean();
  const annualFee = Number(req.body.amount) || settings?.annualFee || 300;
  const targetYear = Number(year);

  let member = null;
  if (memberId) {
    member = mongoose.isValidObjectId(memberId)
      ? await Member.findById(memberId)
      : await Member.findOne({ memberId: memberId.trim() });
  }
  if (!member && memberName) {
    member = await Member.findOne({
      name: new RegExp(`^${memberName.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
    });
  }

  if (!member) {
    throw new ApiError(404, 'Matching member not found. Please select a valid member or Member ID.');
  }

  const existingPaid = await Payment.findOne({
    member: member._id,
    year: targetYear,
    status: 'Paid',
  });
  if (existingPaid) {
    throw new ApiError(409, `${member.name} already has a Paid receipt for ${targetYear}.`);
  }

  // Enforce UPI verification rule:
  // If method is UPI, require a transaction reference when verifying immediately; otherwise keep Pending/Unverified
  const trimmedRef = reference.trim();
  const canVerifyImmediately =
    method === 'Cash'
      ? Boolean(verifyNow)
      : Boolean(verifyNow) && trimmedRef.length >= 4;

  if (method === 'UPI' && verifyNow && trimmedRef.length < 4) {
    throw new ApiError(
      400,
      'UPI payments cannot be marked verified without a valid UPI Transaction ID / Reference.'
    );
  }

  const receiptId = await generateNextReceiptId(targetYear);
  const created = await Payment.create({
    receiptId,
    member: member._id,
    memberId: member.memberId,
    memberName: member.name,
    year: targetYear,
    amount: annualFee,
    method,
    status: canVerifyImmediately ? 'Paid' : 'Pending',
    verificationStatus: canVerifyImmediately ? 'Verified' : 'Unverified',
    upiTransactionId: method === 'UPI' ? trimmedRef : '',
    reference:
      trimmedRef ||
      (method === 'Cash' ? `CASH-BK-${receiptId.slice(-3)}` : 'Awaiting UPI Verification'),
    paidAt: new Date(),
    ...(canVerifyImmediately ? { verifiedBy: req.user._id, verifiedAt: new Date() } : {}),
    recordedBy: req.user._id,
  });

  await recordActivity(
    `${method} payment (${canVerifyImmediately ? 'verified' : 'logged pending'}) for ${member.name} (₹${annualFee})`,
    'payment',
    req.user._id
  );

  return sendSuccess(res, 201, `₹${annualFee} payment recorded for ${member.name}.`, {
    payment: { ...created.toObject(), id: created.receiptId, mongoId: created._id },
  });
});

export const verifyPayment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { action = 'verify', reference = '' } = req.body;

  const payment = mongoose.isValidObjectId(id)
    ? await Payment.findById(id)
    : await Payment.findOne({ receiptId: id });

  if (!payment) {
    throw new ApiError(404, 'Payment record not found.');
  }

  if (action === 'reject') {
    payment.status = 'Rejected';
    payment.verificationStatus = 'Rejected';
    if (reference.trim()) payment.reference = reference.trim();
    payment.verifiedBy = req.user._id;
    payment.verifiedAt = new Date();
    await payment.save();

    await recordActivity(
      `Payment ${payment.receiptId} rejected for ${payment.memberName}`,
      'payment',
      req.user._id
    );

    return sendSuccess(res, 200, 'Payment marked as rejected.', {
      payment: { ...payment.toObject(), id: payment.receiptId, mongoId: payment._id },
    });
  }

  // Verify / Mark Paid
  const duplicatePaid = await Payment.findOne({
    _id: { $ne: payment._id },
    member: payment.member,
    year: payment.year,
    status: 'Paid',
  });
  if (duplicatePaid) {
    throw new ApiError(409, `Member already has a verified payment for ${payment.year}.`);
  }

  const effectiveRef = (reference || payment.upiTransactionId || payment.reference || '').trim();
  if (payment.method === 'UPI' && (!effectiveRef || effectiveRef === 'Awaiting Confirmation' || effectiveRef === 'Awaiting UPI Verification')) {
    throw new ApiError(
      400,
      'Please supply a verified UPI transaction reference before confirming a UPI payment.'
    );
  }

  payment.status = 'Paid';
  payment.verificationStatus = 'Verified';
  payment.paidAt = new Date();
  payment.verifiedBy = req.user._id;
  payment.verifiedAt = new Date();
  if (payment.method === 'UPI') {
    payment.upiTransactionId = effectiveRef;
    payment.reference = effectiveRef;
  } else {
    payment.reference = effectiveRef || `CASH-BK-${payment.receiptId.slice(-3)}`;
  }

  await payment.save();

  await recordActivity(
    `${payment.method} payment verified for ${payment.memberName} (₹${payment.amount})`,
    'payment',
    req.user._id
  );

  return sendSuccess(res, 200, 'Payment verified and marked as Paid.', {
    payment: { ...payment.toObject(), id: payment.receiptId, mongoId: payment._id },
  });
});

export const deletePayment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const payment = mongoose.isValidObjectId(id)
    ? await Payment.findById(id)
    : await Payment.findOne({ receiptId: id });

  if (!payment) {
    throw new ApiError(404, 'Payment record not found.');
  }

  await Payment.findByIdAndDelete(payment._id);
  return sendSuccess(res, 200, 'Payment record deleted.');
});
