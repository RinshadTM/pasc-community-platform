import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { PASC_EASE } from '@/components/motion/MotionPrimitives';

export function PageHero({ eyebrow, title, description, children }) {
  const prefersReduced = useReducedMotion();

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#022C22] via-[#064E3B] to-[#047857] pt-32 pb-16 sm:pt-36 sm:pb-20 text-white">
      <div className="pointer-events-none absolute inset-0 bg-pasc-grid opacity-60" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#D4AF37]/20 blur-3xl"
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: PASC_EASE }}
          className="max-w-3xl"
        >
          {eyebrow && (
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#022C22]/60 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.15em] text-[#F3E5AB]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]" />
              {eyebrow}
            </div>
          )}
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            {title}
          </h1>
          {description && (
            <p className="mt-4 text-base sm:text-lg leading-relaxed text-emerald-100/85">
              {description}
            </p>
          )}
          {children && <div className="mt-6">{children}</div>}
        </motion.div>
      </div>
    </section>
  );
}
