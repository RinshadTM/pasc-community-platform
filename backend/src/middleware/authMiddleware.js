import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { Member } from '../models/Member.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { verifyAccessToken } from '../utils/jwt.js';

function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies && req.cookies[env.cookieName]) {
    return req.cookies[env.cookieName];
  }
  return null;
}

export const protect = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) {
    throw new ApiError(401, 'Authentication required. Please log in.');
  }

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch {
    throw new ApiError(401, 'Invalid or expired authentication token.');
  }

  const user = await User.findById(decoded.sub);
  if (!user || !user.isActive) {
    throw new ApiError(401, 'Account is inactive or no longer exists.');
  }

  let memberProfile = null;
  if (user.memberProfile) {
    memberProfile = await Member.findById(user.memberProfile);
  } else {
    memberProfile = await Member.findOne({ user: user._id });
  }

  req.user = user;
  req.memberProfile = memberProfile;
  next();
});

export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) return next();

  try {
    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.sub);
    if (user && user.isActive) {
      req.user = user;
      req.memberProfile = user.memberProfile
        ? await Member.findById(user.memberProfile)
        : await Member.findOne({ user: user._id });
    }
  } catch {
    // Ignore invalid optional token
  }
  return next();
});

export function authorize(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required.'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(403, 'You do not have permission to perform this action.')
      );
    }
    return next();
  };
}

export function requireApprovedMember(req, _res, next) {
  if (!req.user) {
    return next(new ApiError(401, 'Authentication required.'));
  }

  // Admins / Super Admins always have portal access
  if (req.user.role === 'Super Admin' || req.user.role === 'Admin') {
    return next();
  }

  if (!req.memberProfile) {
    return next(new ApiError(403, 'No membership profile associated with this account.'));
  }

  if (req.memberProfile.status === 'Pending') {
    return next(
      new ApiError(403, 'Your membership application is pending committee approval.')
    );
  }

  if (req.memberProfile.status === 'Rejected') {
    return next(
      new ApiError(403, 'Your membership application was rejected. Contact the club office.')
    );
  }

  if (!req.memberProfile.isActive) {
    return next(
      new ApiError(403, 'Your membership is currently inactive. Contact an administrator.')
    );
  }

  return next();
}
