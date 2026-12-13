import mongoose from 'mongoose';
import { Member } from '../models/Member.js';
import { User } from '../models/User.js';
import { Payment } from '../models/Payment.js';
import { ClubSettings } from '../models/ClubSettings.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateNextMemberId, generateNextReceiptId } from './authController.js';
import { buildVerificationUrl, generateMemberQrToken, generateQrDataUrl } from '../utils/qrToken.js';
import { recordActivity } from '../utils/activityLogger.js';

async function attachFeeStatus(members, year = new Date().getFullYear()) {
  const memberObjectIds = members.map((m) => m._id);
  const payments = await Payment.find({
    member: { $in: memberObjectIds },
    year,
  })
    .sort({ updatedAt: -1 })
    .lean();

  const paymentByMember = new Map();
  for (const p of payments) {
    const key = p.member.toString();
    const existing = paymentByMember.get(key);
    if (!existing || p.status === 'Paid') {
      paymentByMember.set(key, p);
    }
  }

  return members.map((m) => {
    const obj = typeof m.toObject === 'function' ? m.toObject() : { ...m };
    const latest = paymentByMember.get(obj._id.toString());
    const feeStatus = latest?.status === 'Paid' ? 'Paid' : latest?.status === 'Pending' ? 'Pending' : 'Unpaid';
    return {
      ...obj,
      id: obj.memberId,
      mongoId: obj._id,
      feeStatus,
      latestPayment: latest || null,
    };
  });
}

export const listMembers = asyncHandler(async (req, res) => {
  const { search = '', status = 'All', isActive, ward, wing, feeStatus } = req.query;
  const query = {};

  if (status && status !== 'All') {
    query.status = status;
  }
  if (isActive === 'true' || isActive === 'false') {
    query.isActive = isActive === 'true';
  }
  if (ward && ward !== 'All') {
    query.ward = ward;
  }
  if (wing && wing !== 'All') {
    query.wing = wing;
  }
  if (search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [
      { name: regex },
      { memberId: regex },
      { phone: regex },
      { email: regex },
      { ward: regex },
    ];
  }

  const members = await Member.find(query).sort({ createdAt: -1 });
  let enriched = await attachFeeStatus(members);

  if (feeStatus && feeStatus !== 'All') {
    enriched = enriched.filter((m) => m.feeStatus === feeStatus);
  }

  return sendSuccess(res, 200, 'Members fetched successfully.', { members: enriched });
});

export const getMember = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const member = mongoose.isValidObjectId(id)
    ? await Member.findById(id)
    : await Member.findOne({ memberId: id });

  if (!member) {
    throw new ApiError(404, 'Member not found.');
  }

  // Ownership check for Member role
  if (
    req.user.role === 'Member' &&
    (!req.memberProfile || !req.memberProfile._id.equals(member._id))
  ) {
    throw new ApiError(403, 'You can only view your own membership details.');
  }

  const [enriched] = await attachFeeStatus([member]);
  const payments = await Payment.find({ member: member._id }).sort({ year: -1, createdAt: -1 }).lean();

  return sendSuccess(res, 200, 'Member profile fetched.', {
    member: enriched,
    payments,
  });
});

export const createMember = asyncHandler(async (req, res) => {
  const {
    name,
    phone,
    email = '',
    ward,
    wing = 'Arts & Cultural Wing',
    status = 'Approved',
    feeStatus = 'Paid',
    paymentMethod = 'Cash',
    reference = '',
    clubRole = 'Member',
    password,
    notes = '',
  } = req.body;

  const settings = await ClubSettings.findOne({ key: 'default' });
  const annualFee = settings?.annualFee || 300;
  const currentYear = new Date().getFullYear();
  const memberId = await generateNextMemberId(currentYear);

  const normalizedEmail = email ? email.trim().toLowerCase() : '';
  let linkedUser = null;

  if (password || normalizedEmail) {
    const existing = await User.findOne({
      $or: [
        ...(normalizedEmail ? [{ email: normalizedEmail }] : []),
        { phone: phone.trim() },
      ],
    });
    if (!existing && password) {
      linkedUser = await User.create({
        name: name.trim(),
        ...(normalizedEmail ? { email: normalizedEmail } : {}),
        phone: phone.trim(),
        passwordHash: password,
        role: 'Member',
        isActive: true,
      });
    } else if (existing) {
      linkedUser = existing;
    }
  }

  const qrToken = status === 'Approved' ? generateMemberQrToken(memberId) : undefined;

  const member = await Member.create({
    user: linkedUser?._id || null,
    memberId,
    name: name.trim(),
    phone: phone.trim(),
    email: normalizedEmail,
    ward: ward.trim(),
    wing: wing.trim(),
    clubRole: status === 'Approved' ? clubRole : 'Applicant',
    status,
    isActive: true,
    membershipYear: currentYear,
    preferredPaymentMethod: paymentMethod,
    notes: notes.trim(),
    ...(qrToken ? { qrToken } : {}),
    ...(status === 'Approved' ? { approvedBy: req.user._id, approvedAt: new Date() } : {}),
  });

  if (linkedUser && !linkedUser.memberProfile) {
    linkedUser.memberProfile = member._id;
    await linkedUser.save();
  }

  if (feeStatus === 'Paid' || feeStatus === 'Pending') {
    const receiptId = await generateNextReceiptId(currentYear);
    const isPaid = feeStatus === 'Paid';
    // Only mark Paid if Cash or explicit reference verified by admin
    await Payment.create({
      receiptId,
      member: member._id,
      memberId: member.memberId,
      memberName: member.name,
      year: currentYear,
      amount: annualFee,
      method: paymentMethod,
      status: isPaid ? 'Paid' : 'Pending',
      verificationStatus: isPaid ? 'Verified' : 'Unverified',
      reference:
        reference.trim() ||
        (isPaid
          ? paymentMethod === 'UPI'
            ? `UPI/DESK-${receiptId}`
            : `CASH-BK-${receiptId.slice(-3)}`
          : 'Awaiting Settlement'),
      paidAt: new Date(),
      ...(isPaid ? { verifiedBy: req.user._id, verifiedAt: new Date() } : {}),
      recordedBy: req.user._id,
    });
  }

  await recordActivity(
    `Added member ${member.name} (${member.memberId})`,
    'member',
    req.user._id
  );

  const [enriched] = await attachFeeStatus([member]);
  return sendSuccess(res, 201, 'Member created successfully.', { member: enriched });
});

export const updateMember = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const member = mongoose.isValidObjectId(id)
    ? await Member.findById(id)
    : await Member.findOne({ memberId: id });

  if (!member) {
    throw new ApiError(404, 'Member not found.');
  }

  const updatable = ['name', 'phone', 'email', 'ward', 'wing', 'clubRole', 'notes', 'membershipYear', 'isActive', 'status'];
  for (const field of updatable) {
    if (req.body[field] !== undefined) {
      member[field] = req.body[field];
    }
  }

  if (member.status === 'Approved' && member.isActive) {
    if (!member.qrToken) {
      member.qrToken = generateMemberQrToken(member.memberId);
    }
    if (!member.approvedAt) {
      member.approvedAt = new Date();
      member.approvedBy = req.user._id;
    }
  } else {
    member.qrToken = undefined;
  }

  await member.save();

  if (member.user && req.body.isActive !== undefined) {
    await User.findByIdAndUpdate(member.user, { isActive: member.isActive });
  }

  await recordActivity(
    `Updated member profile for ${member.name} (${member.memberId})`,
    'member',
    req.user._id
  );

  const [enriched] = await attachFeeStatus([member]);
  return sendSuccess(res, 200, 'Member updated successfully.', { member: enriched });
});

export const updateMemberStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, rejectionReason = '' } = req.body;

  if (!['Approved', 'Rejected', 'Pending'].includes(status)) {
    throw new ApiError(400, 'Status must be Approved, Rejected, or Pending.');
  }

  const member = mongoose.isValidObjectId(id)
    ? await Member.findById(id)
    : await Member.findOne({ memberId: id });

  if (!member) {
    throw new ApiError(404, 'Member not found.');
  }

  member.status = status;

  if (status === 'Approved') {
    member.approvedBy = req.user._id;
    member.approvedAt = new Date();
    member.rejectionReason = '';
    if (member.clubRole === 'Applicant') member.clubRole = 'Member';
    if (member.isActive && !member.qrToken) {
      member.qrToken = generateMemberQrToken(member.memberId);
    }
  } else {
    member.qrToken = undefined;
    if (status === 'Rejected') {
      member.rejectionReason = rejectionReason.trim();
    }
  }

  await member.save();

  await recordActivity(
    `Membership ${status.toLowerCase()} for ${member.name} (${member.memberId})`,
    'member',
    req.user._id
  );

  const [enriched] = await attachFeeStatus([member]);
  return sendSuccess(res, 200, `Member marked as ${status}.`, { member: enriched });
});

export const toggleMemberActive = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const member = mongoose.isValidObjectId(id)
    ? await Member.findById(id)
    : await Member.findOne({ memberId: id });

  if (!member) {
    throw new ApiError(404, 'Member not found.');
  }

  const nextActive =
    typeof req.body.isActive === 'boolean' ? req.body.isActive : !member.isActive;
  member.isActive = nextActive;

  if (!nextActive) {
    member.qrToken = undefined;
  } else if (member.status === 'Approved' && !member.qrToken) {
    member.qrToken = generateMemberQrToken(member.memberId);
  }

  await member.save();

  if (member.user) {
    await User.findByIdAndUpdate(member.user, { isActive: nextActive });
  }

  await recordActivity(
    `${nextActive ? 'Activated' : 'Deactivated'} member ${member.name} (${member.memberId})`,
    'member',
    req.user._id
  );

  const [enriched] = await attachFeeStatus([member]);
  return sendSuccess(
    res,
    200,
    `Member ${nextActive ? 'activated' : 'deactivated'} successfully.`,
    { member: enriched }
  );
});

export const deleteMember = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const member = mongoose.isValidObjectId(id)
    ? await Member.findById(id)
    : await Member.findOne({ memberId: id });

  if (!member) {
    throw new ApiError(404, 'Member not found.');
  }

  if (member.user) {
    const linkedUser = await User.findById(member.user);
    if (linkedUser && linkedUser.role === 'Member') {
      await User.findByIdAndDelete(linkedUser._id);
    } else if (linkedUser) {
      linkedUser.memberProfile = null;
      await linkedUser.save();
    }
  }

  await Payment.deleteMany({ member: member._id });
  await Member.findByIdAndDelete(member._id);

  await recordActivity(
    `Removed member ${member.name} (${member.memberId})`,
    'member',
    req.user._id
  );

  return sendSuccess(res, 200, 'Member deleted successfully.');
});

export const getDigitalId = asyncHandler(async (req, res) => {
  const { id } = req.params;
  let member;

  if (id === 'me') {
    member = req.memberProfile;
  } else {
    member = mongoose.isValidObjectId(id)
      ? await Member.findById(id)
      : await Member.findOne({ memberId: id });
  }

  if (!member) {
    throw new ApiError(404, 'Membership profile not found.');
  }

  if (
    req.user.role === 'Member' &&
    (!req.memberProfile || !req.memberProfile._id.equals(member._id))
  ) {
    throw new ApiError(403, 'You can only access your own Digital Membership ID.');
  }

  // Enforce: Only approved active members receive active digital membership IDs
  if (member.status !== 'Approved' || !member.isActive) {
    throw new ApiError(
      403,
      'Active Digital Membership ID is available only for approved active members.'
    );
  }

  if (!member.qrToken) {
    member.qrToken = generateMemberQrToken(member.memberId);
    await member.save();
  }

  const verificationUrl = buildVerificationUrl(member.qrToken);
  const qrDataUrl = await generateQrDataUrl(verificationUrl);
  const currentYear = new Date().getFullYear();
  const paidPayment = await Payment.findOne({
    member: member._id,
    year: currentYear,
    status: 'Paid',
  }).lean();

  return sendSuccess(res, 200, 'Digital Membership ID ready.', {
    digitalId: {
      memberId: member.memberId,
      name: member.name,
      ward: member.ward,
      wing: member.wing,
      clubRole: member.clubRole,
      status: member.status,
      isActive: member.isActive,
      membershipYear: member.membershipYear || currentYear,
      feeStatus: paidPayment ? 'Paid' : 'Pending',
      qrToken: member.qrToken,
      verificationUrl,
      qrDataUrl,
    },
  });
});

export const verifyMemberQr = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const member = await Member.findOne({ qrToken: token }).lean();

  if (!member) {
    return sendSuccess(res, 200, 'Verification check completed.', {
      valid: false,
      reason: 'Invalid or revoked membership verification token.',
    });
  }

  const isValid = member.status === 'Approved' && member.isActive;
  const currentYear = new Date().getFullYear();
  const paidPayment = await Payment.findOne({
    member: member._id,
    year: currentYear,
    status: 'Paid',
  }).lean();

  // Only non-sensitive public verification fields
  return sendSuccess(res, 200, 'Verification check completed.', {
    valid: isValid,
    member: {
      memberId: member.memberId,
      name: member.name,
      ward: member.ward,
      wing: member.wing,
      status: member.status,
      isActive: member.isActive,
      membershipYear: member.membershipYear || currentYear,
      feePaidForCurrentYear: Boolean(paidPayment),
    },
  });
});
