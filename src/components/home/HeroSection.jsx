import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  QrCode,
  Sparkles,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { clubInfo } from '@/data/clubData';
import { PASC_EASE } from '@/components/motion/MotionPrimitives';

export function HeroSection({ onOpenRegister }) {
  const prefersReduced = useReducedMotion();

  const scrollToEvents = () => {
    const el = document.querySelector('#events');
    if (el) el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-gradient-to-br from-[#022C22] via-[#064E3B] to-[#047857] pt-28 pb-28 sm:pt-36 sm:pb-36 text-white"
    >
      {/* Subtle architectural grid & ambient glow */}
      <div className="pointer-events-none absolute inset-0 bg-pasc-grid opacity-70" />
      <motion.div
        aria-hidden="true"
        animate={
          prefersReduced
            ? undefined
            : { scale: [1, 1.08, 1], opacity: [0.22, 0.34, 0.22] }
        }
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-[#D4AF37]/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-emerald-400/15 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Editorial Content */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: PASC_EASE }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex flex-wrap items-center gap-2.5 rounded-full border border-[#D4AF37]/35 bg-[#022C22]/60 px-4 py-1.5 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F3E5AB]">
                Parakkalmukku • Kerala • Est. {clubInfo.establishedYear}
              </span>
            </div>

            <div className="space-y-3">
              <p className="text-sm font-medium tracking-wide text-emerald-200/90">
                {clubInfo.malayalamSubtitle}
              </p>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] text-white">
                Where Culture, Youth &amp;{' '}
                <span className="font-[family-name:var(--font-display)] italic font-semibold text-[#F3E5AB]">
                  Community
                </span>{' '}
                Thrive Together.
              </h1>
            </div>

            <p className="max-w-xl text-base sm:text-lg leading-relaxed text-emerald-100/85">
              Welcome to <strong className="text-white font-semibold">PASC Parakkalmukku</strong> — a
              modern home for arts, sports, transparent club governance, and collective social
              progress across Kozhikode.
            </p>

            {/* Primary Actions */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Button variant="gold" size="lg" onClick={onOpenRegister}>
                Join PASC Membership
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={scrollToEvents}
                className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white hover:border-white/40 backdrop-blur-sm"
              >
                <Calendar className="h-4 w-4 text-[#F3E5AB]" />
                Upcoming Events
              </Button>
            </div>

            {/* Trust Highlights */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs sm:text-sm text-emerald-100/80">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#D4AF37]" />
                ₹{clubInfo.annualFee}/Year Transparent Membership
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#D4AF37]" />
                Digital QR ID Card Included
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#D4AF37]" />
                Cash &amp; UPI Verified
              </span>
            </div>
          </motion.div>

          {/* Right Signature Digital Member Pass & Live Club Card */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.15, ease: PASC_EASE }}
            className="lg:col-span-5"
          >
            <div className="relative mx-auto max-w-md">
              {/* Decorative Gold Frame Halo */}
              <div
                aria-hidden="true"
                className="absolute -inset-1 rounded-3xl bg-gradient-to-br from-[#D4AF37]/50 via-emerald-400/20 to-[#D4AF37]/20 blur-md opacity-75"
              />

              <div className="relative rounded-3xl border border-white/15 bg-[#022C22]/90 p-6 shadow-2xl backdrop-blur-xl">
                {/* Pass Header */}
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D4AF37]">
                      Official Digital ID Preview
                    </p>
                    <h2 className="mt-0.5 text-base font-bold text-white">
                      PASC Member Pass 2026
                    </h2>
                  </div>
                  <Badge variant="gold" dot>
                    Active
                  </Badge>
                </div>

                {/* Member Identity Block */}
                <div className="mt-5 flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#047857] to-[#D4AF37]/80 text-sm font-bold text-white ring-1 ring-[#D4AF37]/40">
                      AM
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">Arjun Menon</p>
                      <p className="font-mono text-xs text-emerald-200/80">ID: PASC-2026-001</p>
                      <p className="mt-0.5 text-[11px] text-[#F3E5AB]">Ward 4 • East Wing</p>
                    </div>
                  </div>
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white p-1.5 text-[#064E3B] shadow-inner">
                    <QrCode className="h-10 w-10" />
                  </div>
                </div>

                {/* Fee & Event Snapshot */}
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
                    <p className="text-[11px] uppercase tracking-wider text-emerald-200/70">
                      Annual Fee (2026)
                    </p>
                    <p className="mt-1 font-mono text-lg font-bold text-white">₹300</p>
                    <p className="mt-0.5 text-[11px] text-emerald-300">Paid via UPI</p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
                    <p className="text-[11px] uppercase tracking-wider text-emerald-200/70">
                      Next Gathering
                    </p>
                    <p className="mt-1 text-sm font-bold text-white">Kalotsavam ’26</p>
                    <p className="mt-0.5 text-[11px] text-[#F3E5AB]">Dec 27 • 5:30 PM</p>
                  </div>
                </div>

                {/* Community Strip */}
                <div className="mt-4 flex items-center justify-between rounded-xl bg-[#047857]/35 px-4 py-2.5 text-xs text-emerald-100">
                  <span className="inline-flex items-center gap-2">
                    <Users className="h-4 w-4 text-[#D4AF37]" />
                    248 Verified Members
                  </span>
                  <span className="font-mono text-[11px] text-[#F3E5AB]">100% Audited</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
