import { ClubSettings } from '../models/ClubSettings.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { recordActivity } from '../utils/activityLogger.js';

export const getSettings = asyncHandler(async (_req, res) => {
  let settings = await ClubSettings.findOne({ key: 'default' });
  if (!settings) {
    settings = await ClubSettings.create({ key: 'default' });
  }
  return sendSuccess(res, 200, 'Club settings fetched.', { settings });
});

export const updateSettings = asyncHandler(async (req, res) => {
  let settings = await ClubSettings.findOne({ key: 'default' });
  if (!settings) {
    settings = new ClubSettings({ key: 'default' });
  }

  const fields = [
    'clubName',
    'shortName',
    'malayalamName',
    'location',
    'registrationNumber',
    'establishedYear',
    'annualFee',
    'upiId',
    'email',
    'phone',
    'defaultLanguage',
    'requireCommitteeApproval',
    'enableDigitalQrCards',
    'expenseBreakdown',
  ];

  for (const field of fields) {
    if (req.body[field] !== undefined) {
      settings[field] = req.body[field];
    }
  }

  await settings.save();
  await recordActivity('Updated club platform settings', 'settings', req.user._id);

  return sendSuccess(res, 200, 'Club platform settings saved successfully!', { settings });
});
