import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CheckCircle2, QrCode, ShieldCheck, Wallet } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { PageHero } from '@/components/ui/PageHero';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { PageTransition } from '@/components/motion/MotionPrimitives';
import { clubInfo } from '@/data/clubData';
import { useAuth } from '@/context/AuthContext';
import { getApiErrorMessage } from '@/services/api';

const initialState = {
  fullName: '',
  phone: '',
  email: '',
  password: '',
  ward: 'Ward 2 - Central',
  wing: 'Arts & Cultural Wing',
  paymentMethod: 'UPI',
  upiTransactionId: '',
  notes: '',
};

export function RegisterPage() {
  const { register } = useAuth();
  const [form, setForm] = useState(initialState);
  const [submitting, setSubmitting] = useState(false);
  const [submittedApplicant, setSubmittedApplicant] = useState(null);

  const initials = (form.fullName || 'New Member')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.phone.trim() || !form.password) {
      toast.error('Full name, phone number, and password are required.');
      return;
    }
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await register({
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || undefined,
        password: form.password,
        ward: form.ward,
        wing: form.wing,
        paymentMethod: form.paymentMethod,
        upiTransactionId: form.upiTransactionId.trim(),
        notes: form.notes.trim(),
      });
      setSubmittedApplicant({
        fullName: form.fullName.trim(),
        paymentMethod: form.paymentMethod,
        refId: result.applicationRef,
      });
      toast.success(result.message || `Application submitted for ${form.fullName}!`);
      setForm(initialState);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to submit membership application.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <PageTransition>
        <PageHero
          eyebrow="Membership Registration"
          title="Join PASC Parakkalmukku for ₹300/year."
          description="Complete your membership form below. Live preview your Digital QR Member Card as you type."
        />

        <section className="py-16 bg-[#F8FAF9]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
              {/* Form Column */}
              <Card className="lg:col-span-7 p-6 sm:p-8">
                <h2 className="text-xl font-bold text-[#064E3B]">Applicant Details</h2>
                <p className="mt-1 text-sm text-[#6B7280]">
                  Executive committee reviews new requests weekly.
                </p>

                {submittedApplicant && (
                  <div className="mt-5 rounded-2xl border border-[#047857]/30 bg-[#ECFDF5] p-4 flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-[#047857] shrink-0 mt-0.5" />
                    <div className="text-sm text-[#064E3B]">
                      <p className="font-bold">
                        Application Logged ({submittedApplicant.refId})
                      </p>
                      <p className="mt-0.5 text-xs">
                        Thank you, {submittedApplicant.fullName}. Status: Pending Admin Approval •
                        Method: {submittedApplicant.paymentMethod} (₹{clubInfo.annualFee}).{' '}
                        <Link to="/member" className="font-semibold underline">
                          Track status in Member Portal →
                        </Link>
                      </p>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Full Name"
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      placeholder="e.g., Ananya Krishnan"
                      required
                    />
                    <Input
                      label="Phone / WhatsApp"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+91 98470 XXXXX"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Email Address (Optional)"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="name@example.com"
                    />
                    <Input
                      label="Portal Password"
                      type="password"
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      placeholder="Minimum 6 characters"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Select
                      label="Ward / Locality"
                      value={form.ward}
                      onChange={(e) => setForm({ ...form, ward: e.target.value })}
                    >
                      <option value="Ward 1 - Market">Ward 1 - Market</option>
                      <option value="Ward 2 - Central">Ward 2 - Central</option>
                      <option value="Ward 3 - South">Ward 3 - South</option>
                      <option value="Ward 4 - East">Ward 4 - East</option>
                      <option value="Ward 5 - West">Ward 5 - West</option>
                      <option value="Ward 6 - North">Ward 6 - North</option>
                    </Select>
                    <Select
                      label="Club Wing Interest"
                      value={form.wing}
                      onChange={(e) => setForm({ ...form, wing: e.target.value })}
                    >
                      <option value="Arts & Cultural Wing">Arts &amp; Cultural Wing</option>
                      <option value="Youth Sports Wing">Youth Sports Wing</option>
                      <option value="Library & Literacy">Library &amp; Literacy</option>
                      <option value="Social Welfare & Care">Social Welfare &amp; Care</option>
                    </Select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Select
                      label="Annual Fee Payment Method"
                      value={form.paymentMethod}
                      onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                    >
                      <option value="UPI">UPI (₹300 / Year)</option>
                      <option value="Cash">Cash at Club Office (₹300)</option>
                    </Select>
                    {form.paymentMethod === 'UPI' && (
                      <Input
                        label="UPI Ref / UTR (Optional)"
                        value={form.upiTransactionId}
                        onChange={(e) => setForm({ ...form, upiTransactionId: e.target.value })}
                        placeholder="Enter UTR if already paid"
                      />
                    )}
                  </div>

                  <Textarea
                    label="Talents or Volunteer Interests"
                    rows={3}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Share any artistic, sports, or community volunteer interests..."
                  />

                  <Button type="submit" variant="primary" size="lg" className="w-full sm:w-auto" disabled={submitting}>
                    {submitting ? 'Submitting Application...' : 'Submit Membership Application'}
                  </Button>
                </form>
              </Card>

              {/* Live Digital QR Card Preview */}
              <div className="lg:col-span-5 space-y-5">
                <div className="rounded-3xl bg-gradient-to-br from-[#022C22] via-[#064E3B] to-[#047857] p-6 text-white shadow-2xl border border-[#D4AF37]/30">
                  <div className="flex items-center justify-between border-b border-white/15 pb-4">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#F3E5AB]">
                        Live Member Pass Preview
                      </p>
                      <h3 className="text-base font-bold">PASC Parakkalmukku</h3>
                    </div>
                    <Badge variant="gold">Pending Review</Badge>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-4 rounded-2xl bg-white/10 p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#D4AF37] text-sm font-extrabold text-[#022C22]">
                        {initials || 'PM'}
                      </div>
                      <div>
                        <p className="font-bold text-white">
                          {form.fullName.trim() || 'Your Full Name'}
                        </p>
                        <p className="text-xs text-emerald-100/80">{form.ward}</p>
                        <p className="text-[11px] text-[#F3E5AB]">{form.wing}</p>
                      </div>
                    </div>
                    <div className="rounded-xl bg-white p-1.5 text-[#064E3B]">
                      <QrCode className="h-10 w-10" />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-xs text-emerald-100/80">
                    <span className="inline-flex items-center gap-1.5">
                      <Wallet className="h-3.5 w-3.5 text-[#D4AF37]" />
                      Fee: ₹{clubInfo.annualFee} ({form.paymentMethod})
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#D4AF37]" />
                      2026–2027
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </PageTransition>
    </PublicLayout>
  );
}
