import { getDbStatus } from '../config/db.js';
import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/ApiResponse.js';

export const getHealthStatus = asyncHandler(async (_req, res) => {
  sendResponse(res, 200, 'PASC API is healthy.', {
    service: 'pasc-community-backend',
    environment: env.nodeEnv,
    database: getDbStatus(),
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});
