import React from 'react';
import { cn } from '@/utils/cn';

export function Table({ children, className }) {
  return (
    <div className={cn('w-full overflow-x-auto rounded-2xl border border-[#E5ECE9] bg-white shadow-[var(--shadow-card)]', className)}>
      <table className="w-full border-collapse text-left text-sm">{children}</table>
    </div>
  );
}

export function TableHeader({ children, className }) {
  return (
    <thead className={cn('border-b border-[#E5ECE9] bg-[#F8FAF9] text-xs font-semibold uppercase tracking-wider text-[#4B5563]', className)}>
      {children}
    </thead>
  );
}

export function TableBody({ children, className }) {
  return <tbody className={cn('divide-y divide-[#E5ECE9]', className)}>{children}</tbody>;
}

export function TableRow({ children, className, onClick }) {
  return (
    <tr
      onClick={onClick}
      className={cn(
        'transition-colors hover:bg-[#ECFDF5]/45',
        onClick && 'cursor-pointer',
        className
      )}
    >
      {children}
    </tr>
  );
}

export function TableHead({ children, className }) {
  return <th className={cn('px-5 py-3.5 font-semibold whitespace-nowrap', className)}>{children}</th>;
}

export function TableCell({ children, className }) {
  return <td className={cn('px-5 py-4 text-[#1F2937] align-middle', className)}>{children}</td>;
}
