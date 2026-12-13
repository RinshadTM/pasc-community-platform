import { User } from '../models/User.js';
import { Member } from '../models/Member.js';
import { Payment } from '../models/Payment.js';
import { ClubSettings } from '../models/ClubSettings.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { clearAuthCookie, setAuthCookie, signAccessToken } from '../utils/jwt.js';
import { recordActivity } from '../utils/activityLogger.js';

export async function generateNextMemberId(year = new Date().getFullYear()) {
  const prefix = `PASC-${year}-`;
  const existing = await Member.find({ memberId: new RegExp(`^${prefix}\\d+$`) })
    .select('memberId')
    .lean();

  let maxNum = 0;
  for (const doc of existing) {
    const num = Number.parseInt(doc.memberId.replace(prefix, ''), 10);
    if (!Number.isNaN(num) && num > maxNum) maxNum = num;
  }
  return `${prefix}${String(maxNum + 1).padStart(3, '0')}`;
}

export async function generateNextReceiptId(year = new Date().getFullYear()) {
  const prefix = `RCP-${year}-`;
  const existing = await Payment.find({ receiptId: new RegExp(`^${prefix}\\d+$`) })
    .select('receiptId')
    .lean();

  let maxNum = 400;
  for (const doc of existing) {
    const num = Number.parseInt(doc.receiptId.replace(prefix, ''), 10);
    if (!Number.isNaN(num) && num > maxNum) maxNum = num;
  }
  return `${prefix}${maxNum + 1}`;
}

function sanitizeUser(user, memberProfile = null) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isActive: user.isActive,
    lastLoginAt: user.lastLoginAt,
    memberProfile: memberProfile
      ? {
          id: memberProfile._id,
          memberId: memberProfile.memberId,
          name: memberProfile.name,
          phone: memberProfile.phone,
          email: memberProfile.email,
          ward: memberProfile.ward,
          wing: memberProfile.wing,
          clubRole: memberProfile.clubRole,
          status: memberProfile.status,
          isActive: memberProfile.isActive,
          membershipYear: memberProfile.membershipYear,
          joinedAt: memberProfile.joinedAt,
          hasDigitalId: memberProfile.status === 'Approved' && memberProfile.isActive && Boolean(memberProfile.qrToken),
        }
      : null,
  };
}

export const register = asyncHandler(async (req, res) => {
  const fullName = (req.body.fullName || req.body.name || '').trim();
  const { phone, email, password, ward, paymentMethod = 'UPI', notes = '', upiTransactionId = '' } = req.body;
  const wing = (req.body.wing || req.body.interest || 'Arts & Cultural Wing').trim();

  if (!fullName || fullName.length < 2) {
    throw new ApiError(400, 'Full name is required (at least 2 characters).');
  }

  const normalizedPhone = phone.trim();
  const normalizedEmail = email ? email.trim().toLowerCase() : undefined;

  if (normalizedEmail) {
    const existingEmail = await User.findOne({ email: normalizedEmail });
    if (existingEmail) {
      throw new ApiError(409, 'An account with this email already exists.');
    }
  }

  const existingPhone = await User.findOne({ phone: normalizedPhone });
  if (existingPhone) {
    throw new ApiError(409, 'An account with this phone number already exists.');
  }

  const settings = await ClubSettings.findOne({ key: 'default' });
  const annualFee = settings?.annualFee || 300;
  const currentYear = new Date().getFullYear();
  const memberId = await generateNextMemberId(currentYear);

  const user = await User.create({
    name: fullName,
    ...(normalizedEmail ? { email: normalizedEmail } : {}),
    phone: normalizedPhone,
    passwordHash: password,
    role: 'Member',
    isActive: true,
  });

  // New registrations always enter Pending status until approved by an authorized Admin
  const member = await Member.create({
    user: user._id,
    memberId,
    name: fullName,
    phone: normalizedPhone,
    email: normalizedEmail || '',
    ward: ward.trim(),
    wing,
    clubRole: 'Applicant',
    status: 'Pending',
    isActive: true,
    membershipYear: currentYear,
    preferredPaymentMethod: paymentMethod,
    notes: notes.trim(),
  });

  user.memberProfile = member._id;
  await user.save();

  // Create pending unverified fee record — UPI is NEVER marked verified without admin verification
  const receiptId = await generateNextReceiptId(currentYear);
  await Payment.create({
    receiptId,
    member: member._id,
    memberId: member.memberId,
    memberName: member.name,
    year: currentYear,
    amount: annualFee,
    method: paymentMethod,
    status: 'Pending',
    verificationStatus: 'Unverified',
    upiTransactionId: paymentMethod === 'UPI' ? upiTransactionId.trim() : '',
    reference:
      paymentMethod === 'UPI'
        ? upiTransactionId.trim() || 'Awaiting UPI Verification'
        : 'Due at Club Office',
    recordedBy: user._id,
  });

  await recordActivity(
    `New membership application submitted by ${member.name} (${member.memberId})`,
    'member',
    user._id
  );

  const token = signAccessToken(user);
  setAuthCookie(res, token);

  return sendSuccess(
    res,
    201,
    'Membership application submitted! Your account is pending committee approval.',
    {
      token,
      user: sanitizeUser(user, member),
      applicationRef: member.memberId,
    }
  );
});

export const login = asyncHandler(async (req, res) => {
  const { identifier, password } = req.body;
  const trimmed = identifier.trim();

  let user = await User.findOne({
    $or: [
      { email: trimmed.toLowerCase() },
      { phone: trimmed },
    ],
  }).select('+passwordHash');

  if (!user) {
    const memberById = await Member.findOne({ memberId: trimmed.toUpperCase() });
    if (memberById?.user) {
      user = await User.findById(memberById.user).select('+passwordHash');
    }
  }

  if (!user) {
    throw new ApiError(401, 'Invalid credentials.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid credentials.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Please contact PASC Admin.');
  }

  user.lastLoginAt = new Date();
  await user.save();

  const memberProfile = user.memberProfile
    ? await Member.findById(user.memberProfile)
    : await Member.findOne({ user: user._id });

  const token = signAccessToken(user);
  setAuthCookie(res, token);

  return sendSuccess(res, 200, 'Logged in successfully.', {
    token,
    user: sanitizeUser(user, memberProfile),
  });
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  return sendSuccess(res, 200, 'Logged out successfully.');
});

export const getMe = asyncHandler(async (req, res) => {
  return sendSuccess(res, 200, 'Authenticated profile fetched.', {
    user: sanitizeUser(req.user, req.memberProfile),
  });
});
