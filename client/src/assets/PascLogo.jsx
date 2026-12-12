import React from 'react';
import { cn } from '@/utils/cn';

/**
 * Official PASC Parakkalmukku Crest Emblem.
 * Designed in deep emerald & subtle gold to anchor both public & admin branding.
 */
export function PascLogo({ size = 'md', showWordmark = true, dark = false, className }) {
  const dimensions = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12',
  };

  return (
    <div className={cn('inline-flex items-center gap-3 select-none', className)}>
      <div
        className={cn(
          'relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-0.5 shadow-md ring-1 ring-[#D4AF37]/45',
          dimensions[size]
        )}
      >
        <img
          src="/pasc-logo.png"
          alt="PASC Crest Logo"
          className="h-full w-full object-contain"
        />
      </div>

      {showWordmark && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                'text-lg font-extrabold tracking-tight',
                dark ? 'text-white' : 'text-[#064E3B]'
              )}
            >
              PASC
            </span>
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#D4AF37]" />
            <span
              className={cn(
                'font-mono text-[10px] font-semibold uppercase tracking-widest',
                dark ? 'text-[#F3E5AB]' : 'text-[#047857]'
              )}
            >
              EST. 2014
            </span>
          </div>
          <span
            className={cn(
              'mt-0.5 text-[11px] font-medium tracking-wide',
              dark ? 'text-emerald-100/75' : 'text-[#6B7280]'
            )}
          >
            Parakkalmukku Arts &amp; sports Club
          </span>
        </div>
      )}
    </div>
  );
}
