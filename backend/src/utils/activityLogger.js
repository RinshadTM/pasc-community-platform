import { ActivityLog } from '../models/ActivityLog.js';

export async function recordActivity(title, type = 'member', actorId = null) {
  try {
    await ActivityLog.create({ title, type, actor: actorId });
  } catch {
    // Audit logging should never crash primary business flow
  }
}
