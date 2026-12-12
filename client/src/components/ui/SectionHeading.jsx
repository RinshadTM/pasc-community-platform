import React from 'react';
import { cn } from '@/utils/cn';
import { Reveal } from '@/components/motion/MotionPrimitives';

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
  dark = false,
  className,
}) {
  const isCenter = align === 'center';

  return (
    <Reveal className={cn(isCenter ? 'mx-auto text-center max-w-2xl' : 'max-w-2xl', className)}>
      {eyebrow && (
        <div
          className={cn(
            'inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em]',
            dark
              ? 'border-[#D4AF37]/35 bg-[#D4AF37]/10 text-[#F3E5AB]'
              : 'border-[#047857]/20 bg-[#ECFDF5] text-[#047857]'
          )}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]" />
          {eyebrow}
        </div>
      )}

      <h2
        className={cn(
          'mt-4 text-3xl sm:text-4xl font-extrabold tracking-tight leading-[1.15]',
          dark ? 'text-white' : 'text-[#064E3B]'
        )}
      >
        {title}
      </h2>

      {description && (
        <p
          className={cn(
            'mt-3.5 text-base sm:text-lg leading-relaxed',
            dark ? 'text-emerald-100/80' : 'text-[#4B5563]'
          )}
        >
          {description}
        </p>
      )}
    </Reveal>
  );
}
