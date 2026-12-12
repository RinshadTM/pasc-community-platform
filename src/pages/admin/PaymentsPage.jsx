import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { CheckCircle2, CreditCard, Plus, Receipt, Search, Wallet } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { AnimatedCounter } from '@/components/ui/AnimatedCounter';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table';
import { PageTransition } from '@/components/motion/MotionPrimitives';
import { paymentsLedger } from '@/data/adminData';
import { formatCurrency, formatDate } from '@/utils/formatters';

export function PaymentsPage() {
  const [payments, setPayments] = useState(paymentsLedger);
  const [yearFilter, setYearFilter] = useState('2026');
  const [methodFilter, setMethodFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [receiptModal, setReceiptModal] = useState(null);
  const [addModal, setAddModal] = useState(false);

  const [newPayment, setNewPayment] = useState({
    memberName: '',
    memberId: 'PASC-2026-011',
    year: 2026,
    method: 'UPI',
    reference: '',
  });

  const filtered = payments.filter((p) => {
    const matchesYear = yearFilter === 'All' || String(p.year) === yearFilter;
    const matchesMethod = methodFilter === 'All' || p.method === methodFilter;
    const q = search.toLowerCase();
    const matchesSearch =
      p.memberName.toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q) ||
      p.memberId.toLowerCase().includes(q);
    return matchesYear && matchesMethod && matchesSearch;
  });

  const paidItems = payments.filter((p) => p.status === 'Paid');
  const pendingItems = payments.filter((p) => p.status === 'Pending');
  const totalCollected = paidItems.reduce((sum, p) => sum + p.amount, 0);

  const markAsPaid = (id) => {
    setPayments((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              status: 'Paid',
              paidAt: new Date().toISOString().slice(0, 10),
              reference: p.method === 'UPI' ? `UPI/${Date.now().toString().slice(-10)}` : `CASH-BK-${Math.floor(100 + Math.random() * 899)}`,
            }
          : p
      )
    );
    toast.success('Payment marked as Paid & receipt generated.');
  };

  const handleRecordPayment = (e) => {
    e.preventDefault();
    if (!newPayment.memberName.trim()) {
      toast.error('Please enter member name.');
      return;
    }
    const created = {
      id: `RCP-${newPayment.year}-${Math.floor(500 + Math.random() * 400)}`,
      memberId: newPayment.memberId,
      memberName: newPayment.memberName.trim(),
      year: Number(newPayment.year),
      amount: 300,
      method: newPayment.method,
      status: 'Paid',
      paidAt: new Date().toISOString().slice(0, 10),
      reference:
        newPayment.reference.trim() ||
        (newPayment.method === 'UPI' ? 'UPI/VERIFIED-DESK' : 'CASH-OFFICE-REC'),
    };
    setPayments((prev) => [created, ...prev]);
    setAddModalOpen(false);
    setNewPayment({
      memberName: '',
      memberId: 'PASC-2026-011',
      year: 2026,
      method: 'UPI',
      reference: '',
    });
    toast.success(`₹300 payment recorded for ${created.memberName}.`);
  };

  const setAddModalOpen = setAddModal;

  return (
    <AdminLayout>
      <PageTransition className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-[#064E3B]">
              Membership Fee Management (₹300 / Year)
            </h2>
            <p className="text-sm text-[#6B7280]">
              Track annual Cash &amp; UPI subscriptions, pending dues, and receipts.
            </p>
          </div>
          <Button variant="primary" onClick={() => setAddModal(true)}>
            <Plus className="h-4 w-4" />
            Record ₹300 Payment
          </Button>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                Total Collection (Ledger)
              </span>
              <Wallet className="h-5 w-5 text-[#047857]" />
            </div>
            <p className="mt-2 font-mono text-3xl font-bold text-[#064E3B]">
              <AnimatedCounter value={totalCollected} prefix="₹" />
            </p>
            <p className="mt-1 text-xs text-[#6B7280]">Across Cash &amp; UPI receipts</p>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                Paid Receipts
              </span>
              <CheckCircle2 className="h-5 w-5 text-[#047857]" />
            </div>
            <p className="mt-2 font-mono text-3xl font-bold text-[#064E3B]">
              <AnimatedCounter value={paidItems.length} />
            </p>
            <p className="mt-1 text-xs text-[#6B7280]">Verified ₹300 subscriptions</p>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                Pending Payments
              </span>
              <CreditCard className="h-5 w-5 text-[#D4AF37]" />
            </div>
            <p className="mt-2 font-mono text-3xl font-bold text-amber-700">
              <AnimatedCounter value={pendingItems.length} />
            </p>
            <p className="mt-1 text-xs text-[#6B7280]">
              {formatCurrency(pendingItems.length * 300)} awaiting settlement
            </p>
          </Card>
        </div>

        {/* Filters */}
        <Card className="p-4 grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <div className="md:col-span-2 relative">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#9CA3AF]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search receipt ID or member..."
              className="pl-10"
            />
          </div>
          <Select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)}>
            <option value="All">All Years</option>
            <option value="2026">Year 2026</option>
            <option value="2025">Year 2025</option>
            <option value="2024">Year 2024</option>
          </Select>
          <Select value={methodFilter} onChange={(e) => setMethodFilter(e.target.value)}>
            <option value="All">All Methods (Cash &amp; UPI)</option>
            <option value="UPI">UPI Only</option>
            <option value="Cash">Cash Only</option>
          </Select>
        </Card>

        {/* Ledger Table */}
        <Table>
          <TableHeader>
            <tr>
              <TableHead>Receipt</TableHead>
              <TableHead>Member</TableHead>
              <TableHead>Year</TableHead>
              <TableHead>Method &amp; Ref</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </tr>
          </TableHeader>
          <TableBody>
            {filtered.map((p) => (
              <TableRow key={p.id}>
                <TableCell>
                  <p className="font-mono text-xs font-semibold text-[#064E3B]">{p.id}</p>
                  <p className="text-[11px] text-[#6B7280]">{formatDate(p.paidAt)}</p>
                </TableCell>
                <TableCell>
                  <p className="font-semibold text-[#1F2937]">{p.memberName}</p>
                  <p className="font-mono text-[11px] text-[#6B7280]">{p.memberId}</p>
                </TableCell>
                <TableCell className="font-mono text-xs">{p.year}</TableCell>
                <TableCell>
                  <Badge variant={p.method === 'UPI' ? 'emerald' : 'gold'}>{p.method}</Badge>
                  <p className="mt-1 font-mono text-[11px] text-[#6B7280]">{p.reference}</p>
                </TableCell>
                <TableCell className="font-mono font-bold text-[#064E3B]">
                  {formatCurrency(p.amount)}
                </TableCell>
                <TableCell>
                  <Badge variant={p.status === 'Paid' ? 'success' : 'warning'} dot>
                    {p.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  {p.status === 'Pending' ? (
                    <Button variant="primary" size="sm" onClick={() => markAsPaid(p.id)}>
                      Mark Paid
                    </Button>
                  ) : (
                    <Button variant="outline" size="sm" onClick={() => setReceiptModal(p)}>
                      <Receipt className="h-3.5 w-3.5" />
                      Receipt
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </PageTransition>

      {/* Receipt Preview Modal */}
      <Modal
        open={Boolean(receiptModal)}
        onClose={() => setReceiptModal(null)}
        title="Official Fee Receipt"
        subtitle={receiptModal?.id}
      >
        {receiptModal && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#E5ECE9] bg-[#F8FAF9] p-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Member Name</span>
                <span className="font-bold text-[#064E3B]">{receiptModal.memberName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Member ID</span>
                <span className="font-mono">{receiptModal.memberId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Subscription Year</span>
                <span className="font-mono">{receiptModal.year}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Payment Method</span>
                <span className="font-semibold">{receiptModal.method}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Reference</span>
                <span className="font-mono text-xs">{receiptModal.reference}</span>
              </div>
              <div className="flex justify-between border-t border-[#E5ECE9] pt-3 text-base font-bold text-[#064E3B]">
                <span>Amount Paid</span>
                <span className="font-mono">{formatCurrency(receiptModal.amount)}</span>
              </div>
            </div>
            <div className="flex justify-end">
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  toast.success(`Receipt ${receiptModal.id} downloaded.`);
                  setReceiptModal(null);
                }}
              >
                Download Receipt PDF
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Record Payment Modal */}
      <Modal
        open={addModal}
        onClose={() => setAddModal(false)}
        title="Record Annual Subscription"
        subtitle="Standard PASC Annual Fee: ₹300"
      >
        <form onSubmit={handleRecordPayment} className="space-y-4">
          <Input
            label="Member Name"
            value={newPayment.memberName}
            onChange={(e) => setNewPayment({ ...newPayment, memberName: e.target.value })}
            placeholder="e.g., Arjun Menon"
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Year"
              value={newPayment.year}
              onChange={(e) => setNewPayment({ ...newPayment, year: e.target.value })}
            >
              <option value="2026">2026</option>
              <option value="2025">2025</option>
            </Select>
            <Select
              label="Payment Method"
              value={newPayment.method}
              onChange={(e) => setNewPayment({ ...newPayment, method: e.target.value })}
            >
              <option value="UPI">UPI (₹300)</option>
              <option value="Cash">Cash (₹300)</option>
            </Select>
          </div>
          <Input
            label="Transaction / Book Reference"
            value={newPayment.reference}
            onChange={(e) => setNewPayment({ ...newPayment, reference: e.target.value })}
            placeholder="UPI ID or Cash Receipt Book No."
          />
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="ghost" onClick={() => setAddModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Confirm ₹300 Receipt
            </Button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
}
