import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/utils/cn';

const variantStyles = {
  primary:
    'bg-[#047857] text-white hover:bg-[#064E3B] shadow-sm shadow-[#047857]/20 focus-visible:ring-[#047857]',
  secondary:
    'bg-[#ECFDF5] text-[#064E3B] hover:bg-[#D1FAE5] border border-[#047857]/15 focus-visible:ring-[#047857]',
  gold:
    'bg-[#D4AF37] text-[#022C22] font-semibold hover:bg-[#C59E27] shadow-sm shadow-[#D4AF37]/25 focus-visible:ring-[#D4AF37]',
  outline:
    'bg-white text-[#1F2937] border border-[#D1DDD8] hover:border-[#047857] hover:text-[#047857] hover:bg-[#F8FAF9] focus-visible:ring-[#047857]',
  ghost:
    'bg-transparent text-[#1F2937] hover:bg-[#047857]/8 hover:text-[#047857] focus-visible:ring-[#047857]',
  danger:
    'bg-red-600 text-white hover:bg-red-700 shadow-sm focus-visible:ring-red-600',
};

const sizeStyles = {
  sm: 'h-9 px-3.5 text-xs rounded-lg gap-1.5',
  md: 'h-11 px-5 text-sm rounded-xl gap-2',
  lg: 'h-12 px-6 text-base rounded-xl gap-2.5',
};

export const Button = React.forwardRef(function Button(
  {
    children,
    variant = 'primary',
    size = 'md',
    className,
    disabled = false,
    type = 'button',
    ...props
  },
  ref
) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      whileHover={disabled || prefersReduced ? undefined : { y: -1.5 }}
      whileTap={disabled || prefersReduced ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.16, ease: 'easeOut' }}
      className={cn(
        'inline-flex items-center justify-center font-medium transition-colors duration-200 cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none',
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {children}
    </motion.button>
  );
});
