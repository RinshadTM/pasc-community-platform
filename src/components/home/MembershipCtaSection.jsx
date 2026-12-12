import React from 'react';
import { ArrowRight, CheckCircle2, QrCode, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/motion/MotionPrimitives';
import { clubInfo } from '@/data/clubData';

const perks = [
  'Official Digital QR Member ID Card',
  'Voting Rights in Annual General Body',
  'Priority Entry for Cultural & Sports Meets',
  'Access to Club Library & Digital Archives',
];

export function MembershipCtaSection({ onOpenRegister }) {
  return (
    <section id="register" className="py-20 sm:py-24 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#022C22] via-[#064E3B] to-[#047857] px-6 py-12 sm:px-12 sm:py-16 text-white shadow-2xl">
            <div className="pointer-events-none absolute inset-0 bg-pasc-grid opacity-60" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-[#D4AF37]/20 blur-3xl"
            />

            <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.15em] text-[#F3E5AB]">
                  Membership Open • 2026–2027
                </div>

                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                  Become an official member of{' '}
                  <span className="text-[#F3E5AB]">PASC Parakkalmukku</span>.
                </h2>

                <p className="max-w-xl text-base text-emerald-100/85 leading-relaxed">
                  Join neighbors, artists, and youth leaders shaping our local cultural fabric.
                  Submit your application online—once reviewed by the committee, receive your
                  digital QR membership pass.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {perks.map((perk) => (
                    <div key={perk} className="flex items-center gap-2 text-sm text-emerald-50">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                      <span>{perk}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-white/15 bg-white/10 p-6 sm:p-8 backdrop-blur-md space-y-5">
                  <div className="flex items-baseline justify-between border-b border-white/15 pb-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-widest text-[#F3E5AB]">
                        Annual Fee
                      </p>
                      <div className="mt-1 flex items-baseline gap-1.5">
                        <span className="font-mono text-4xl font-extrabold text-white">
                          ₹{clubInfo.annualFee}
                        </span>
                        <span className="text-sm text-emerald-100/80">/ year</span>
                      </div>
                    </div>
                    <QrCode className="h-9 w-9 text-[#D4AF37]" />
                  </div>

                  <div className="flex items-center gap-2.5 text-xs text-emerald-100/85">
                    <Wallet className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                    <span>Payable via UPI or Cash at Club Office after committee approval</span>
                  </div>

                  <Button variant="gold" size="lg" className="w-full" onClick={onOpenRegister}>
                    Start Membership Application
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
