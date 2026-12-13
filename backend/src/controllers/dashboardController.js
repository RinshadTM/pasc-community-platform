import { Member } from '../models/Member.js';
import { Payment } from '../models/Payment.js';
import { Event } from '../models/Event.js';
import { Announcement } from '../models/Announcement.js';
import { ClubSettings } from '../models/ClubSettings.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function getLastSixMonths() {
  const months = [];
  const now = new Date();
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      year: d.getFullYear(),
      monthIndex: d.getMonth(),
      label: d.toLocaleDateString('en-US', { month: 'short' }),
    });
  }
  return months;
}

export const getPublicStats = asyncHandler(async (_req, res) => {
  const [approvedMembers, upcomingEventsCount, settings, featuredMember, nextEvent] =
    await Promise.all([
      Member.countDocuments({ status: 'Approved', isActive: true }),
      Event.countDocuments({ isPublished: true, status: 'Upcoming' }),
      ClubSettings.findOne({ key: 'default' }).lean(),
      Member.findOne({ status: 'Approved', isActive: true }).sort({ joinedAt: 1 }).lean(),
      Event.findOne({ isPublished: true, status: 'Upcoming' }).sort({ date: 1 }).lean(),
    ]);

  const establishedYear = settings?.establishedYear || 2004;
  const yearsOfFellowship = Math.max(1, new Date().getFullYear() - establishedYear);

  return sendSuccess(res, 200, 'Public club overview fetched.', {
    stats: {
      activeMembers: approvedMembers,
      yearsOfFellowship,
      upcomingEventsCount,
      annualFee: settings?.annualFee || 300,
    },
    settings: settings || null,
    spotlightMember: featuredMember
      ? {
          memberId: featuredMember.memberId,
          name: featuredMember.name,
          ward: featuredMember.ward,
          wing: featuredMember.wing,
        }
      : null,
    nextEvent: nextEvent
      ? {
          id: nextEvent._id,
          title: nextEvent.title,
          date: nextEvent.date,
          time: nextEvent.time,
        }
      : null,
  });
});

export const getAdminDashboard = asyncHandler(async (_req, res) => {
  const currentYear = new Date().getFullYear();

  const [
    totalActiveMembers,
    pendingMembers,
    upcomingEvents,
    allPaidCurrentYear,
    allPayments,
    recentPayments,
    recentActivities,
    allMembers,
    settings,
    unreadAnnouncementsCount,
  ] = await Promise.all([
    Member.countDocuments({ status: 'Approved', isActive: true }),
    Member.find({ status: 'Pending' }).sort({ createdAt: -1 }).lean(),
    Event.find({ status: 'Upcoming' }).sort({ date: 1 }).lean(),
    Payment.find({ year: currentYear, status: 'Paid' }).lean(),
    Payment.find({ status: 'Paid' }).lean(),
    Payment.find().sort({ createdAt: -1 }).limit(5).lean(),
    ActivityLog.find().sort({ createdAt: -1 }).limit(8).lean(),
    Member.find({ status: 'Approved', isActive: true }).lean(),
    ClubSettings.findOne({ key: 'default' }).lean(),
    Announcement.countDocuments({ isPublished: true }),
  ]);

  const feeCollectedCurrentYear = allPaidCurrentYear.reduce((sum, p) => sum + p.amount, 0);

  // Build 6-month series from real DB timestamps
  const months = getLastSixMonths();
  const memberGrowthSeries = months.map((m, idx) => {
    const endOfMonth = new Date(m.year, m.monthIndex + 1, 0, 23, 59, 59);
    const cumulative = allMembers.filter((mem) => new Date(mem.joinedAt) <= endOfMonth).length;
    return {
      month: m.label,
      members: cumulative,
      target: Math.max(cumulative + 2, idx + 5),
    };
  });

  const paymentCollectionSeries = months.map((m) => {
    const monthPayments = allPayments.filter((p) => {
      const d = new Date(p.paidAt || p.createdAt);
      return d.getFullYear() === m.year && d.getMonth() === m.monthIndex;
    });
    const upi = monthPayments
      .filter((p) => p.method === 'UPI')
      .reduce((sum, p) => sum + p.amount, 0);
    const cash = monthPayments
      .filter((p) => p.method === 'Cash')
      .reduce((sum, p) => sum + p.amount, 0);
    return { month: m.label, upi, cash };
  });

  // Ward distribution
  const wardCounts = new Map();
  for (const mem of allMembers) {
    const shortWard = (mem.ward || 'Other').split(' - ')[0];
    wardCounts.set(shortWard, (wardCounts.get(shortWard) || 0) + 1);
  }
  const wardDistributionSeries = Array.from(wardCounts.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([ward, members]) => ({ ward, members }));

  const totalCollectedAllTime = allPayments.reduce((sum, p) => sum + p.amount, 0);
  const upiTotal = allPayments
    .filter((p) => p.method === 'UPI')
    .reduce((sum, p) => sum + p.amount, 0);
  const cashTotal = allPayments
    .filter((p) => p.method === 'Cash')
    .reduce((sum, p) => sum + p.amount, 0);

  return sendSuccess(res, 200, 'Dashboard analytics fetched.', {
    kpis: {
      totalActiveMembers,
      feeCollectedCurrentYear,
      paidReceiptsCount: allPaidCurrentYear.length,
      pendingApprovalsCount: pendingMembers.length,
      upcomingEventsCount: upcomingEvents.length,
      nextEventTitle: upcomingEvents[0]?.title || 'No upcoming events',
      nextEventDate: upcomingEvents[0]?.date || null,
      announcementsCount: unreadAnnouncementsCount,
    },
    pendingApprovals: pendingMembers.map((m) => ({ ...m, id: m.memberId, mongoId: m._id })),
    recentPayments: recentPayments.map((p) => ({ ...p, id: p.receiptId, mongoId: p._id })),
    recentActivities: recentActivities.map((a) => ({
      id: a._id.toString(),
      title: a.title,
      type: a.type,
      createdAt: a.createdAt,
    })),
    charts: {
      memberGrowthSeries,
      paymentCollectionSeries,
      wardDistributionSeries,
      expenseBreakdownSeries: settings?.expenseBreakdown || [],
      totals: {
        totalCollectedAllTime,
        upiTotal,
        cashTotal,
      },
    },
  });
});
