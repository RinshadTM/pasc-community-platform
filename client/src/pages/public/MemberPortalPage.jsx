import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  CreditCard,
  LogOut,
  ShieldCheck,
  Wallet,
  XCircle,
} from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { PageHero } from '@/components/ui/PageHero';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { PageTransition } from '@/components/motion/MotionPrimitives';
import { useAuth } from '@/context/AuthContext';
import { api, getApiErrorMessage } from '@/services/api';
import { formatCurrency, formatDate } from '@/utils/formatters';

export function MemberPortalPage() {
  const { user, isAdmin, logout, refreshUser } = useAuth();
  const [digitalId, setDigitalId] = useState(null);
  const [payments, setPayments] = useState([]);
  const [paymentMeta, setPaymentMeta] = useState({
    currentYear: new Date().getFullYear(),
    annualFee: 300,
    currentYearPaid: false,
    upiId: 'pascparakkalmukku@okaxis',
  });
  const [loading, setLoading] = useState(true);
  const [submittingPay, setSubmittingPay] = useState(false);
  const [payForm, setPayForm] = useState({
    year: new Date().getFullYear(),
    method: 'UPI',
    upiTransactionId: '',
  });

  const member = user?.memberProfile;
  const isApproved = member?.status === 'Approved' && member?.isActive;

  const loadMemberData = async () => {
    setLoading(true);
    try {
      const [payRes] = await Promise.all([api.get('/payments/my')]);
      const pData = payRes.data?.data;
      if (pData) {
        setPayments(pData.payments || []);
        setPaymentMeta({
          currentYear: pData.currentYear || new Date().getFullYear(),
          annualFee: pData.annualFee || 300,
          currentYearPaid: Boolean(pData.currentYearPaid),
          upiId: pData.upiId || 'pascparakkalmukku@okaxis',
        });
      }

      if (isApproved) {
        try {
          const idRes = await api.get('/members/me/digital-id');
          setDigitalId(idRes.data?.data?.digitalId || null);
        } catch {
          setDigitalId(null);
        }
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load member portal data.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    if (user) {
      loadMemberData();
    }
  }, [user?.id, isApproved]);

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    if (payForm.method === 'UPI' && !payForm.upiTransactionId.trim()) {
      toast.error('Please enter your UPI Transaction / UTR reference.');
      return;
    }

    setSubmittingPay(true);
    try {
      const res = await api.post('/payments/submit', payForm);
      toast.success(res.data?.message || 'Payment verification request submitted!');
      setPayForm((prev) => ({ ...prev, upiTransactionId: '' }));
      await loadMemberData();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmittingPay(false);
    }
  };

  return (
    <PublicLayout>
      <PageTransition>
        <PageHero
          eyebrow="Member Portal"
          title={`Welcome, ${user?.name || 'PASC Member'}.`}
          description="View your membership status, active Digital QR ID Card, and ₹300 annual fee history."
        />

        <section className="py-16 bg-[#F8FAF9]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
            {/* Top Status & Quick Navigation */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <Badge variant={isApproved ? 'success' : member?.status === 'Rejected' ? 'danger' : 'warning'} dot>
                  {member ? `Membership: ${member.status}` : `Role: ${user?.role}`}
                </Badge>
                {member?.memberId && <Badge variant="emerald">{member.memberId}</Badge>}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {isAdmin && (
                  <Link to="/admin/dashboard">
                    <Button variant="primary" size="sm">
                      Open Admin Dashboard
                    </Button>
                  </Link>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    await logout();
                    toast.success('Signed out.');
                  }}
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </Button>
              </div>
            </div>

            {/* Pending / Rejected Notice */}
            {member && member.status === 'Pending' && (
              <Card className="p-6 border-amber-200 bg-amber-50/80 flex items-start gap-4">
                <Clock className="h-6 w-6 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-base font-bold text-amber-900">
                    Application Pending Committee Approval
                  </h3>
                  <p className="mt-1 text-sm text-amber-800">
                    Your registration ({member.memberId}) has been received and is awaiting review by
                    an authorized PASC administrator. Your Digital QR Membership ID and member-only
                    benefits will activate automatically upon approval.
                  </p>
                </div>
              </Card>
            )}

            {member && member.status === 'Rejected' && (
              <Card className="p-6 border-red-200 bg-red-50/80 flex items-start gap-4">
                <XCircle className="h-6 w-6 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-base font-bold text-red-900">Membership Application Rejected</h3>
                  <p className="mt-1 text-sm text-red-800">
                    Please contact the PASC Reading Hall helpdesk for clarification or re-verification.
                  </p>
                </div>
              </Card>
            )}

            {member && !member.isActive && (
              <Card className="p-6 border-red-200 bg-red-50/80 flex items-start gap-4">
                <AlertCircle className="h-6 w-6 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-base font-bold text-red-900">Membership Inactive</h3>
                  <p className="mt-1 text-sm text-red-800">
                    Your membership is currently deactivated. Please reach out to the club committee.
                  </p>
                </div>
              </Card>
            )}

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
              {/* Digital Member ID Card */}
              <div className="lg:col-span-5 space-y-5">
                {isApproved && digitalId ? (
                  <div className="rounded-3xl bg-gradient-to-br from-[#022C22] via-[#064E3B] to-[#047857] p-6 text-white shadow-2xl border border-[#D4AF37]/35">
                    <div className="flex items-center justify-between border-b border-white/15 pb-4">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#F3E5AB]">
                          Official Digital Membership ID
                        </p>
                        <h3 className="text-base font-bold">PASC Parakkalmukku</h3>
                      </div>
                      <Badge variant="gold" dot>
                        {digitalId.status}
                      </Badge>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-4 rounded-2xl bg-white/10 p-4">
                      <div>
                        <p className="text-lg font-bold text-white">{digitalId.name}</p>
                        <p className="font-mono text-xs text-[#F3E5AB] mt-0.5">{digitalId.memberId}</p>
                        <p className="text-xs text-emerald-100/85 mt-1">{digitalId.ward}</p>
                        <p className="text-[11px] text-emerald-200/80">{digitalId.wing}</p>
                      </div>
                      <div className="rounded-xl bg-white p-2 shrink-0 shadow-inner">
                        <QRCodeSVG
                          value={digitalId.verificationUrl}
                          size={96}
                          fgColor="#064E3B"
                          bgColor="#FFFFFF"
                          level="M"
                        />
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between text-xs text-emerald-100/85">
                      <span className="inline-flex items-center gap-1.5">
                        <ShieldCheck className="h-3.5 w-3.5 text-[#D4AF37]" />
                        Year: {digitalId.membershipYear}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Wallet className="h-3.5 w-3.5 text-[#D4AF37]" />
                        Fee: {digitalId.feeStatus}
                      </span>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-emerald-100/75">
                      <span>Scan QR to verify live status</span>
                      <Link
                        to={`/verify/${encodeURIComponent(digitalId.qrToken)}`}
                        className="text-[#F3E5AB] font-semibold hover:underline"
                      >
                        Open Verification Page →
                      </Link>
                    </div>
                  </div>
                ) : (
                  <Card className="p-6 space-y-3">
                    <h3 className="text-base font-bold text-[#064E3B]">Digital Membership ID</h3>
                    <p className="text-sm text-[#6B7280]">
                      {loading
                        ? 'Checking membership credentials...'
                        : 'Digital QR Membership IDs are issued exclusively to approved active members.'}
                    </p>
                  </Card>
                )}

                {member && (
                  <Card className="p-6 space-y-3">
                    <h3 className="text-base font-bold text-[#064E3B]">Member Profile</h3>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="rounded-xl bg-[#F8FAF9] p-3 border border-[#E5ECE9]">
                        <p className="text-[#6B7280]">Ward</p>
                        <p className="font-semibold text-[#1F2937] mt-0.5">{member.ward}</p>
                      </div>
                      <div className="rounded-xl bg-[#F8FAF9] p-3 border border-[#E5ECE9]">
                        <p className="text-[#6B7280]">Wing</p>
                        <p className="font-semibold text-[#1F2937] mt-0.5">{member.wing}</p>
                      </div>
                      <div className="rounded-xl bg-[#F8FAF9] p-3 border border-[#E5ECE9]">
                        <p className="text-[#6B7280]">Phone</p>
                        <p className="font-semibold text-[#1F2937] mt-0.5">{member.phone}</p>
                      </div>
                      <div className="rounded-xl bg-[#F8FAF9] p-3 border border-[#E5ECE9]">
                        <p className="text-[#6B7280]">Joined</p>
                        <p className="font-semibold text-[#1F2937] mt-0.5">
                          {formatDate(member.joinedAt)}
                        </p>
                      </div>
                    </div>
                  </Card>
                )}
              </div>

              {/* Fee Submission & Payment History */}
              <div className="lg:col-span-7 space-y-6">
                {member && (
                  <Card className="p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-bold text-[#064E3B]">
                          Annual Membership Fee (₹{paymentMeta.annualFee})
                        </h3>
                        <p className="text-xs text-[#6B7280]">
                          Official UPI ID: <span className="font-mono font-semibold text-[#047857]">{paymentMeta.upiId}</span>
                        </p>
                      </div>
                      <Badge variant={paymentMeta.currentYearPaid ? 'success' : 'warning'} dot>
                        {paymentMeta.currentYear}: {paymentMeta.currentYearPaid ? 'Paid' : 'Unpaid / Pending'}
                      </Badge>
                    </div>

                    {!paymentMeta.currentYearPaid && (
                      <form onSubmit={handlePaymentSubmit} className="mt-5 space-y-4 border-t border-[#E5ECE9] pt-5">
                        <p className="text-xs text-[#4B5563]">
                          Already paid ₹{paymentMeta.annualFee} via UPI? Submit your UTR / Transaction ID below for Treasurer verification. UPI payments remain pending until verified by an admin.
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <Select
                            label="Year"
                            value={payForm.year}
                            onChange={(e) => setPayForm({ ...payForm, year: Number(e.target.value) })}
                          >
                            <option value={paymentMeta.currentYear}>{paymentMeta.currentYear}</option>
                            <option value={paymentMeta.currentYear - 1}>{paymentMeta.currentYear - 1}</option>
                          </Select>
                          <Select
                            label="Method"
                            value={payForm.method}
                            onChange={(e) => setPayForm({ ...payForm, method: e.target.value })}
                          >
                            <option value="UPI">UPI</option>
                            <option value="Cash">Cash at Office</option>
                          </Select>
                          <Input
                            label={payForm.method === 'UPI' ? 'UPI Reference / UTR' : 'Note (Optional)'}
                            value={payForm.upiTransactionId}
                            onChange={(e) => setPayForm({ ...payForm, upiTransactionId: e.target.value })}
                            placeholder={payForm.method === 'UPI' ? 'e.g., 634218990412' : 'Paying at desk'}
                          />
                        </div>
                        <Button type="submit" variant="primary" size="sm" disabled={submittingPay}>
                          <CreditCard className="h-4 w-4" />
                          {submittingPay ? 'Submitting...' : 'Submit Fee Verification'}
                        </Button>
                      </form>
                    )}
                  </Card>
                )}

                <Card className="p-6">
                  <h3 className="text-lg font-bold text-[#064E3B]">Payment History</h3>
                  <div className="mt-4 space-y-3">
                    {payments.length === 0 ? (
                      <p className="text-sm text-[#6B7280]">No payment records yet.</p>
                    ) : (
                      payments.map((p) => (
                        <div
                          key={p.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5ECE9] bg-[#F8FAF9]/60 p-4"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-bold text-[#064E3B]">
                                {p.receiptId}
                              </span>
                              <Badge variant={p.method === 'UPI' ? 'emerald' : 'gold'}>
                                {p.method}
                              </Badge>
                              <span className="font-mono text-xs text-[#6B7280]">Year {p.year}</span>
                            </div>
                            <p className="mt-1 text-xs text-[#6B7280]">
                              Ref: {p.reference || 'N/A'} • {formatDate(p.paidAt)}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-mono text-sm font-bold text-[#064E3B]">
                              {formatCurrency(p.amount)}
                            </p>
                            <Badge
                              variant={
                                p.status === 'Paid'
                                  ? 'success'
                                  : p.status === 'Rejected'
                                    ? 'danger'
                                    : 'warning'
                              }
                            >
                              {p.status === 'Paid' ? (
                                <span className="inline-flex items-center gap-1">
                                  <CheckCircle2 className="h-3 w-3" /> Verified Paid
                                </span>
                              ) : (
                                p.status
                              )}
                            </Badge>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </section>
      </PageTransition>
    </PublicLayout>
  );
}
