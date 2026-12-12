import React from 'react';
import { cn } from '@/utils/cn';

const badgeVariants = {
  emerald: 'bg-[#ECFDF5] text-[#047857] border-[#047857]/20',
  gold: 'bg-[#D4AF37]/12 text-[#8E6900] border-[#D4AF37]/35',
  neutral: 'bg-gray-100 text-[#4B5563] border-gray-200',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
  danger: 'bg-red-50 text-red-700 border-red-200',
  dark: 'bg-[#064E3B] text-[#F3E5AB] border-[#D4AF37]/30',
};

export function Badge({ children, variant = 'emerald', dot = false, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide',
        badgeVariants[variant],
        className
      )}
    >
      {dot && (
        <span
          className={cn(
            'h-1.5 w-1.5 rounded-full',
            variant === 'warning'
              ? 'bg-amber-500'
              : variant === 'danger'
                ? 'bg-red-500'
                : variant === 'gold'
                  ? 'bg-[#D4AF37]'
                  : 'bg-[#047857]'
          )}
        />
      )}
      {children}
    </span>
  );
}
