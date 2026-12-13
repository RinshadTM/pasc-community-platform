import { Committee } from '../models/Committee.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { recordActivity } from '../utils/activityLogger.js';

export const listCommittee = asyncHandler(async (req, res) => {
  const { term = 'All', featured } = req.query;
  const query = {};
  if (term && term !== 'All') query.term = term;
  if (featured === 'true') query.featured = true;

  const roster = await Committee.find(query).sort({ displayOrder: 1, createdAt: 1 }).lean();
  const formatted = roster.map((item) => ({
    ...item,
    id: item._id.toString(),
    bio: item.responsibilities,
  }));

  return sendSuccess(res, 200, 'Committee members fetched.', { committee: formatted });
});

export const createCommitteeMember = asyncHandler(async (req, res) => {
  const {
    name,
    role,
    term = '2025–2027',
    since = `Member since ${new Date().getFullYear()}`,
    phone = '',
    ward = 'Ward 2 - Central',
    wing = 'Executive Board',
    status = 'Active',
    responsibilities = '',
    featured,
    displayOrder = 10,
  } = req.body;

  if (!name?.trim() || !role?.trim()) {
    throw new ApiError(400, 'Name and role are required.');
  }

  const isExecutive =
    typeof featured === 'boolean'
      ? featured
      : ['President', 'General Secretary', 'Treasurer'].includes(role.trim());

  const created = await Committee.create({
    name: name.trim(),
    role: role.trim(),
    term: term.trim(),
    since: since.trim(),
    phone: phone.trim(),
    ward: ward.trim(),
    wing: wing.trim(),
    status,
    responsibilities: responsibilities.trim(),
    featured: isExecutive,
    displayOrder: Number(displayOrder) || 10,
  });

  await recordActivity(`Assigned committee role ${created.role} to ${created.name}`, 'committee', req.user._id);

  return sendSuccess(res, 201, 'Committee office bearer added.', {
    member: { ...created.toObject(), id: created._id.toString(), bio: created.responsibilities },
  });
});

export const updateCommitteeMember = asyncHandler(async (req, res) => {
  const member = await Committee.findById(req.params.id);
  if (!member) {
    throw new ApiError(404, 'Committee member not found.');
  }

  const fields = ['name', 'role', 'term', 'since', 'phone', 'ward', 'wing', 'status', 'responsibilities', 'featured', 'displayOrder'];
  for (const field of fields) {
    if (req.body[field] !== undefined) member[field] = req.body[field];
  }
  await member.save();

  await recordActivity(`Updated committee role for ${member.name}`, 'committee', req.user._id);

  return sendSuccess(res, 200, 'Committee member updated.', {
    member: { ...member.toObject(), id: member._id.toString(), bio: member.responsibilities },
  });
});

export const deleteCommitteeMember = asyncHandler(async (req, res) => {
  const deleted = await Committee.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw new ApiError(404, 'Committee member not found.');
  }

  await recordActivity(`Removed committee member ${deleted.name}`, 'committee', req.user._id);

  return sendSuccess(res, 200, 'Committee member removed.');
});
