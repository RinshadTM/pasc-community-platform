import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, TrendingUp, Users, Wallet } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { AnimatedCounter } from '@/components/ui/AnimatedCounter';
import { PageTransition } from '@/components/motion/MotionPrimitives';
import { api, getApiErrorMessage } from '@/services/api';
import { formatCurrency } from '@/utils/formatters';

export function ReportsPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api
      .get('/dashboard/admin')
      .then((res) => setData(res.data?.data || null))
      .catch((err) => toast.error(getApiErrorMessage(err)));
  }, []);

  const paymentCollectionSeries = data?.charts?.paymentCollectionSeries || [];
  const expenseBreakdownSeries = data?.charts?.expenseBreakdownSeries || [];
  const wardDistributionSeries = data?.charts?.wardDistributionSeries || [];
  const totals = data?.charts?.totals || { totalCollectedAllTime: 0, upiTotal: 0, cashTotal: 0 };
  const totalActiveMembers = data?.kpis?.totalActiveMembers || 0;

  const totalExpenses = expenseBreakdownSeries.reduce((sum, e) => sum + e.value, 0);
  const upiPct = totals.totalCollectedAllTime
    ? Math.round((totals.upiTotal / totals.totalCollectedAllTime) * 100)
    : 0;
  const cashPct = totals.totalCollectedAllTime ? 100 - upiPct : 0;

  const handleExportCsv = () => {
    const csvRows = [
      ['Month', 'UPI (INR)', 'Cash (INR)', 'Total (INR)'],
      ...paymentCollectionSeries.map((r) => [r.month, r.upi, r.cash, r.upi + r.cash]),
    ];
    const csvContent = csvRows.map((row) => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'PASC_Fee_Analytics.csv';
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Exported PASC_Fee_Analytics.csv!');
  };

  return (
    <AdminLayout>
      <PageTransition className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-[#064E3B]">Reports &amp; Analytics</h2>
            <p className="text-sm text-[#6B7280]">
              Financial transparency, UPI vs Cash split, and ward-level membership analytics.
            </p>
          </div>
          <Button variant="primary" onClick={handleExportCsv}>
            <Download className="h-4 w-4" />
            Export CSV Report
          </Button>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                Total Verified Collections
              </span>
              <TrendingUp className="h-5 w-5 text-[#047857]" />
            </div>
            <p className="mt-2 font-mono text-3xl font-bold text-[#064E3B]">
              <AnimatedCounter value={totals.totalCollectedAllTime} prefix="₹" />
            </p>
            <p className="mt-1 text-xs text-[#6B7280]">
              {upiPct}% via UPI • {cashPct}% via Cash
            </p>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                Annual Program Spend
              </span>
              <Wallet className="h-5 w-5 text-[#D4AF37]" />
            </div>
            <p className="mt-2 font-mono text-3xl font-bold text-[#064E3B]">
              <AnimatedCounter value={totalExpenses} prefix="₹" />
            </p>
            <p className="mt-1 text-xs text-[#6B7280]">
              Across {expenseBreakdownSeries.length} club budget categories
            </p>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                Active Wards Covered
              </span>
              <Users className="h-5 w-5 text-[#047857]" />
            </div>
            <p className="mt-2 font-mono text-3xl font-bold text-[#064E3B]">
              <AnimatedCounter value={wardDistributionSeries.length} suffix=" Wards" />
            </p>
            <p className="mt-1 text-xs text-[#6B7280]">{totalActiveMembers} verified members total</p>
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Expense Breakdown Pie */}
          <Card className="lg:col-span-5">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Program Expenditure Mix</CardTitle>
                  <CardDescription>Annual allocation by club wing</CardDescription>
                </div>
                <Badge variant="gold">Audited</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseBreakdownSeries}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={88}
                      paddingAngle={3}
                    >
                      {expenseBreakdownSeries.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => formatCurrency(v)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 space-y-2">
                {expenseBreakdownSeries.map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-2 text-[#374151]">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.name}
                    </span>
                    <span className="font-mono font-semibold text-[#064E3B]">
                      {formatCurrency(item.value)}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Ward Distribution Bar */}
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>Membership by Ward</CardTitle>
              <CardDescription>Geographic reach across Parakkalmukku wards</CardDescription>
            </CardHeader>
            <CardContent className="h-80 pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={wardDistributionSeries}
                  margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5ECE9" vertical={false} />
                  <XAxis
                    dataKey="ward"
                    tick={{ fontSize: 12, fill: '#6B7280' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: '#6B7280' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E5ECE9',
                    }}
                  />
                  <Bar
                    dataKey="members"
                    name="Members"
                    fill="#047857"
                    radius={[8, 8, 0, 0]}
                    barSize={38}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </PageTransition>
    </AdminLayout>
  );
}
