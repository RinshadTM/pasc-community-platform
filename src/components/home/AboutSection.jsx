import React from 'react';
import { Check, Compass, Landmark, ShieldCheck } from 'lucide-react';
import { Reveal, StaggerGrid, StaggerItem } from '@/components/motion/MotionPrimitives';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { aboutContent, clubInfo } from '@/data/clubData';

const pillarIcons = [Landmark, ShieldCheck, Compass];

export function AboutSection() {
  return (
    <section id="about" className="py-20 sm:py-24 bg-[#F8FAF9]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Narrative & Pillars */}
          <div className="lg:col-span-7 space-y-8">
            <SectionHeading
              align="left"
              eyebrow={aboutContent.eyebrow}
              title={aboutContent.title}
              description={aboutContent.description}
            />

            <StaggerGrid className="space-y-4">
              {aboutContent.pillars.map((pillar, idx) => {
                const Icon = pillarIcons[idx] || Check;
                return (
                  <StaggerItem key={pillar.title}>
                    <div className="flex gap-4 rounded-2xl border border-[#E5ECE9] bg-white p-5 shadow-xs transition-colors hover:border-[#047857]/30">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#047857]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-[#064E3B]">{pillar.title}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-[#4B5563]">
                          {pillar.description}
                        </p>
                      </div>
                    </div>
                  </StaggerItem>
                );
              })}
            </StaggerGrid>
          </div>

          {/* Right Heritage Showcase Card */}
          <Reveal delay={0.12} className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#064E3B] via-[#047857] to-[#022C22] p-8 sm:p-10 text-white shadow-2xl">
              <div className="pointer-events-none absolute inset-0 bg-pasc-grid opacity-50" />
              <div className="relative space-y-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-[#F3E5AB]">
                  Since {clubInfo.establishedYear}
                </div>

                <blockquote className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl italic leading-snug text-white">
                  “A community rises when its youth have a stage to create, a library to learn, and
                  a club built on mutual trust.”
                </blockquote>

                <div className="h-px w-16 bg-[#D4AF37]/70" />

                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs uppercase tracking-wider text-emerald-200/75">
                      Annual Subscription
                    </p>
                    <p className="mt-1 font-mono text-2xl font-bold text-[#F3E5AB]">
                      ₹{clubInfo.annualFee}
                    </p>
                    <p className="mt-0.5 text-xs text-emerald-100/80">Per calendar year</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs uppercase tracking-wider text-emerald-200/75">
                      Club Wings
                    </p>
                    <p className="mt-1 font-mono text-2xl font-bold text-white">06</p>
                    <p className="mt-0.5 text-xs text-emerald-100/80">Arts, Sports &amp; Care</p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
