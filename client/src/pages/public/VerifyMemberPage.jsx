import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, ShieldAlert, ShieldCheck } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { PageHero } from '@/components/ui/PageHero';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { PageTransition } from '@/components/motion/MotionPrimitives';
import { api } from '@/services/api';

export function VerifyMemberPage() {
  const { token } = useParams();
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get(`/verify/${encodeURIComponent(token || '')}`)
      .then((res) => {
        if (active) setResult(res.data?.data || { valid: false });
      })
      .catch(() => {
        if (active) setResult({ valid: false });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  return (
    <PublicLayout>
      <PageTransition>
        <PageHero
          eyebrow="Digital ID Verification"
          title="PASC Member Credential Verification"
          description="Live verification of official Parakkalmukku Arts & Cultural Club QR Membership Passes."
        />

        <section className="py-16 bg-[#F8FAF9]">
          <div className="mx-auto max-w-xl px-4 sm:px-6">
            <Card className="p-8 text-center space-y-5">
              {loading ? (
                <p className="text-sm text-[#6B7280]">Verifying digital membership pass...</p>
              ) : result?.valid && result?.member ? (
                <>
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#ECFDF5] text-[#047857]">
                    <CheckCircle2 className="h-9 w-9" />
                  </div>
                  <div>
                    <Badge variant="success" dot>
                      Verified Active Member
                    </Badge>
                    <h2 className="mt-3 text-2xl font-extrabold text-[#064E3B]">
                      {result.member.name}
                    </h2>
                    <p className="mt-1 font-mono text-sm font-semibold text-[#047857]">
                      {result.member.memberId}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-left text-xs">
                    <div className="rounded-xl bg-[#F8FAF9] p-3 border border-[#E5ECE9]">
                      <p className="text-[#6B7280]">Ward</p>
                      <p className="font-semibold text-[#1F2937] mt-0.5">{result.member.ward}</p>
                    </div>
                    <div className="rounded-xl bg-[#F8FAF9] p-3 border border-[#E5ECE9]">
                      <p className="text-[#6B7280]">Wing</p>
                      <p className="font-semibold text-[#1F2937] mt-0.5">{result.member.wing}</p>
                    </div>
                    <div className="rounded-xl bg-[#F8FAF9] p-3 border border-[#E5ECE9]">
                      <p className="text-[#6B7280]">Membership Year</p>
                      <p className="font-mono font-semibold text-[#1F2937] mt-0.5">
                        {result.member.membershipYear}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#F8FAF9] p-3 border border-[#E5ECE9]">
                      <p className="text-[#6B7280]">Annual Fee Status</p>
                      <p className="font-semibold text-[#047857] mt-0.5">
                        {result.member.feePaidForCurrentYear ? 'Paid (₹300)' : 'Pending'}
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                    <ShieldAlert className="h-9 w-9" />
                  </div>
                  <div>
                    <Badge variant="danger">Unverified / Inactive Pass</Badge>
                    <h2 className="mt-3 text-xl font-bold text-[#1F2937]">
                      This Digital Membership Pass is not active.
                    </h2>
                    <p className="mt-1 text-sm text-[#6B7280]">
                      {result?.reason || 'The QR code may be invalid, pending approval, or deactivated.'}
                    </p>
                  </div>
                </>
              )}

              <div className="pt-2">
                <Link to="/">
                  <Button variant="outline" size="sm">
                    <ShieldCheck className="h-4 w-4" />
                    Return to PASC Home
                  </Button>
                </Link>
              </div>
            </Card>
          </div>
        </section>
      </PageTransition>
    </PublicLayout>
  );
}
