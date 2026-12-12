import React from 'react';
import { cn } from '@/utils/cn';

const baseFieldStyles =
  'w-full rounded-xl border border-[#D1DDD8] bg-white px-3.5 py-2.5 text-sm text-[#1F2937] placeholder:text-[#9CA3AF] transition-colors focus:border-[#047857] focus:outline-none focus:ring-2 focus:ring-[#047857]/15 disabled:bg-gray-50 disabled:text-gray-500';

export function Input({ label, error, hint, id, className, ...props }) {
  const inputId = id || props.name;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-semibold uppercase tracking-wider text-[#374151]">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={cn(baseFieldStyles, error && 'border-red-500 focus:border-red-500 focus:ring-red-500/15', className)}
        {...props}
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
      {!error && hint && <p className="text-xs text-[#6B7280]">{hint}</p>}
    </div>
  );
}

export function Select({ label, error, id, children, className, ...props }) {
  const selectId = id || props.name;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={selectId} className="block text-xs font-semibold uppercase tracking-wider text-[#374151]">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={cn(baseFieldStyles, error && 'border-red-500', className)}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

export function Textarea({ label, error, id, className, rows = 3, ...props }) {
  const textareaId = id || props.name;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={textareaId} className="block text-xs font-semibold uppercase tracking-wider text-[#374151]">
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        rows={rows}
        className={cn(baseFieldStyles, 'resize-y', error && 'border-red-500', className)}
        {...props}
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
