import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowRight, KeyRound, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { PageHero } from '@/components/ui/PageHero';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { PageTransition } from '@/components/motion/MotionPrimitives';
import { useAuth } from '@/context/AuthContext';
import { getApiErrorMessage } from '@/services/api';

export function LoginPage() {
  const { login, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const searchParams = new URLSearchParams(location.search);
  const redirectTarget = searchParams.get('redirect');

  useEffect(() => {
    if (isAuthenticated) {
      if (redirectTarget) {
        navigate(redirectTarget, { replace: true });
      } else {
        navigate(isAdmin ? '/admin/dashboard' : '/member', { replace: true });
      }
    }
  }, [isAuthenticated, isAdmin, navigate, redirectTarget]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      toast.error('Please enter your email/phone/ID and password.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await login(identifier.trim(), password);
      toast.success(`Welcome back, ${user.name}!`);
      if (redirectTarget) {
        navigate(redirectTarget, { replace: true });
      } else {
        const admin = user.role === 'Super Admin' || user.role === 'Admin';
        navigate(admin ? '/admin/dashboard' : '/member', { replace: true });
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Invalid login credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <PageTransition>
        <PageHero
          eyebrow="Portal Access"
          title="Sign in to PASC Member & Admin Portal."
          description="Access your Digital QR Membership Card, ₹300 annual fee receipts, or Executive Committee administration console."
        />

        <section className="py-16 bg-[#F8FAF9]">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
              <Card className="lg:col-span-7 p-6 sm:p-8">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xl font-bold text-[#064E3B]">Account Sign In</h2>
                  <Badge variant="emerald">JWT Protected</Badge>
                </div>
                <p className="mt-1 text-sm text-[#6B7280]">
                  Sign in with your registered Email, Phone Number, or Member ID (e.g. PASC-2026-001).
                </p>

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <Input
                    label="Email, Phone, or Member ID"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="e.g., arjun.menon@example.com or PASC-2026-001"
                    required
                  />
                  <Input
                    label="Password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                  />

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <Button type="submit" variant="primary" size="lg" disabled={submitting}>
                      <Lock className="h-4 w-4" />
                      {submitting ? 'Signing In...' : 'Sign In'}
                    </Button>

                    <Link
                      to="/register"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#047857] hover:underline"
                    >
                      New to PASC? Apply for Membership
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </form>
              </Card>

              <div className="lg:col-span-5 space-y-4">
                <Card className="p-6 bg-gradient-to-br from-[#022C22] via-[#064E3B] to-[#047857] text-white border-none">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#F3E5AB]">
                    <ShieldCheck className="h-4 w-4 text-[#D4AF37]" />
                    Role-Based Access
                  </div>
                  <h3 className="mt-3 text-lg font-bold">Unified Member &amp; Committee Portal</h3>
                  <ul className="mt-4 space-y-3 text-xs text-emerald-100/85">
                    <li className="flex items-start gap-2.5">
                      <UserCheck className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-white">Members:</strong> View approval status,
                        download your verified Digital QR ID card, and track ₹300 annual fee receipts.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <KeyRound className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-white">Admins &amp; Super Admins:</strong> Manage
                        applications, verify UPI &amp; Cash fees, events, committee, minutes, and rules.
                      </span>
                    </li>
                  </ul>
                </Card>
              </div>
            </div>
          </div>
        </section>
      </PageTransition>
    </PublicLayout>
  );
}
