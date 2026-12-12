import React from 'react';
import { Award, CalendarCheck, ShieldCheck, Users } from 'lucide-react';
import { AnimatedCounter } from '@/components/ui/AnimatedCounter';
import { StaggerGrid, StaggerItem } from '@/components/motion/MotionPrimitives';
import { clubStats } from '@/data/clubData';

const iconMap = {
  Users,
  Award,
  CalendarCheck,
  ShieldCheck,
};

export function StatsSection() {
  return (
    <section aria-label="Club Statistics" className="relative z-10 -mt-14 sm:-mt-16 pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <StaggerGrid className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {clubStats.map((stat) => {
            const Icon = iconMap[stat.icon] || Users;
            return (
              <StaggerItem key={stat.id}>
                <div className="group h-full rounded-2xl border border-[#E5ECE9] bg-white p-6 shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:border-[#047857]/30 hover:shadow-[var(--shadow-card-hover)]">
                  <div className="flex items-start justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#047857] ring-1 ring-[#047857]/15 transition-colors group-hover:bg-[#047857] group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="h-2 w-2 rounded-full bg-[#D4AF37]" />
                  </div>

                  <div className="mt-5">
                    <p className="font-mono text-3xl font-bold tracking-tight text-[#064E3B]">
                      <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#1F2937]">{stat.label}</p>
                    <p className="mt-1 text-xs text-[#6B7280]">{stat.detail}</p>
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </div>
    </section>
  );
}
