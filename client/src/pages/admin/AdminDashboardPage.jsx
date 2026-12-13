import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  Clock,
  CreditCard,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { AnimatedCounter } from '@/components/ui/AnimatedCounter';
import { PageTransition, StaggerGrid, StaggerItem } from '@/components/motion/MotionPrimitives';
import { api, getApiErrorMessage } from '@/services/api';
import { formatCurrency, formatDate } from '@/utils/formatters';

export function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/dashboard/admin');
      setDashboard(res.data?.data || null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load dashboard overview.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleDecision = async (memberMongoId, status) => {
    try {
      await api.patch(`/members/${memberMongoId}/status`, { status });
      toast.success(`Member ${status.toLowerCase()} successfully.`);
      await fetchDashboard();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const kpiData = dashboard?.kpis || {
    totalActiveMembers: 0,
    feeCollectedCurrentYear: 0,
    paidReceiptsCount: 0,
    pendingApprovalsCount: 0,
    upcomingEventsCount: 0,
    nextEventTitle: 'Upcoming program',
  };

  const pendingApprovals = dashboard?.pendingApprovals || [];
  const recentPayments = dashboard?.recentPayments || [];
  const recentActivities = dashboard?.recentActivities || [];
  const memberGrowthSeries = dashboard?.charts?.memberGrowthSeries || [];
  const paymentCollectionSeries = dashboard?.charts?.paymentCollectionSeries || [];

  const kpis = [
    {
      label: 'Total Active Members',
      value: kpiData.totalActiveMembers,
      suffix: '',
      prefix: '',
      trend: 'Verified active directory',
      icon: Users,
    },
    {
      label: `${new Date().getFullYear()} Fee Collected`,
      value: kpiData.feeCollectedCurrentYear,
      prefix: '₹',
      suffix: '',
      trend: `${kpiData.paidReceiptsCount} × ₹300 settled`,
      icon: CreditCard,
    },
    {
      label: 'Pending Approvals',
      value: kpiData.pendingApprovalsCount,
      prefix: '',
      suffix: '',
      trend: 'Awaiting committee review',
      icon: UserCheck,
    },
    {
      label: 'Upcoming Events',
      value: kpiData.upcomingEventsCount,
      prefix: '',
      suffix: '',
      trend: `Next: ${kpiData.nextEventTitle}`,
      icon: CalendarDays,
    },
  ];

  return (
    <AdminLayout>
      <PageTransition className="space-y-6">
        {/* Welcome Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-[#064E3B]">
              Club Overview &amp; Operations
            </h2>
            <p className="text-sm text-[#6B7280]">
              Real-time snapshot of PASC Parakkalmukku membership, ₹300 fee ledger, and events.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link to="/admin/members">
              <Button variant="outline" size="sm">
                Manage Members
              </Button>
            </Link>
            <Link to="/admin/payments">
              <Button variant="primary" size="sm">
                View Fee Ledger
                <ArrowUpRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>

        {/* KPI Cards */}
        <StaggerGrid className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <StaggerItem key={kpi.label}>
                <Card hoverable className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#047857]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <Badge variant="gold">Live</Badge>
                  </div>
                  <div className="mt-4">
                    <p className="font-mono text-2xl sm:text-3xl font-bold text-[#064E3B]">
                      <AnimatedCounter
                        value={kpi.value}
                        prefix={kpi.prefix}
                        suffix={kpi.suffix}
                      />
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#1F2937]">{kpi.label}</p>
                    <p className="mt-0.5 text-xs text-[#6B7280] truncate">{kpi.trend}</p>
                  </div>
                </Card>
              </StaggerItem>
            );
          })}
        </StaggerGrid>

        {/* Charts Row */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Member Growth (6 Months)</CardTitle>
                  <CardDescription>Cumulative verified members vs monthly target</CardDescription>
                </div>
                <Badge variant="emerald">Live DB</Badge>
              </div>
            </CardHeader>
            <CardContent className="h-72 pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={memberGrowthSeries} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="emeraldGrowth" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#047857" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#047857" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5ECE9" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E5ECE9',
                      boxShadow: '0 8px 24px rgba(6,78,59,0.08)',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="members"
                    name="Active Members"
                    stroke="#047857"
                    strokeWidth={2.5}
                    fill="url(#emeraldGrowth)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Fee Collection (UPI vs Cash)</CardTitle>
                  <CardDescription>Monthly ₹300 membership collections in INR</CardDescription>
                </div>
                <Badge variant="gold">₹300 / yr</Badge>
              </div>
            </CardHeader>
            <CardContent className="h-72 pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={paymentCollectionSeries} margin={{ top: 10, right: 12, left: -8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5ECE9" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(value) => formatCurrency(value)}
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E5ECE9',
                      boxShadow: '0 8px 24px rgba(6,78,59,0.08)',
                    }}
                  />
                  <Bar dataKey="upi" name="UPI" fill="#047857" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="cash" name="Cash" fill="#D4AF37" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Bottom Operational Row */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Pending Member Approvals */}
          <Card className="lg:col-span-5">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Pending Member Approvals</CardTitle>
                  <CardDescription>Quick committee verification</CardDescription>
                </div>
                <Link to="/admin/members" className="text-xs font-semibold text-[#047857] hover:underline">
                  View all
                </Link>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {loading ? (
                <p className="text-xs text-[#6B7280]">Loading pending applications...</p>
              ) : pendingApprovals.length === 0 ? (
                <div className="rounded-xl bg-[#ECFDF5] p-4 text-center text-xs font-medium text-[#064E3B]">
                  All pending membership requests have been reviewed!
                </div>
              ) : (
                pendingApprovals.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#E5ECE9] p-3.5 bg-[#F8FAF9]/60"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#1F2937] truncate">{m.name}</p>
                      <p className="text-xs text-[#6B7280]">
                        {m.ward} • {m.id}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleDecision(m.mongoId, 'Approved')}
                        aria-label={`Approve ${m.name}`}
                        className="rounded-lg bg-[#047857] p-1.5 text-white hover:bg-[#064E3B] cursor-pointer"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDecision(m.mongoId, 'Rejected')}
                        aria-label={`Reject ${m.name}`}
                        className="rounded-lg bg-red-50 p-1.5 text-red-600 hover:bg-red-100 cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Recent Payments */}
          <Card className="lg:col-span-4">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Recent Payments</CardTitle>
                  <CardDescription>Latest ₹300 receipts</CardDescription>
                </div>
                <Link to="/admin/payments" className="text-xs font-semibold text-[#047857] hover:underline">
                  Full ledger
                </Link>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {recentPayments.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#E5ECE9] p-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1F2937] truncate">{p.memberName}</p>
                    <p className="text-xs text-[#6B7280]">
                      {p.method} • {formatDate(p.paidAt)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-sm font-bold text-[#064E3B]">
                      {formatCurrency(p.amount)}
                    </p>
                    <Badge variant={p.status === 'Paid' ? 'success' : 'warning'}>{p.status}</Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Recent Activity Feed */}
          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Audit log highlights</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3.5">
              {recentActivities.map((act) => (
                <div key={act.id} className="flex items-start gap-2.5">
                  <div className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ECFDF5] text-[#047857]">
                    <Clock className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-[#1F2937] leading-snug">{act.title}</p>
                    <p className="mt-0.5 text-[11px] text-[#6B7280]">{formatDate(act.createdAt)}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </PageTransition>
    </AdminLayout>
  );
}
