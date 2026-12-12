import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/utils/cn';
import { PASC_EASE } from '@/components/motion/MotionPrimitives';

export function Card({ children, className, hoverable = false, ...props }) {
  const prefersReduced = useReducedMotion();

  if (hoverable) {
    return (
      <motion.div
        whileHover={prefersReduced ? undefined : { y: -4 }}
        transition={{ duration: 0.25, ease: PASC_EASE }}
        className={cn(
          'rounded-2xl bg-white border border-[#E5ECE9] shadow-[var(--shadow-card)] transition-shadow duration-300 hover:shadow-[var(--shadow-card-hover)] hover:border-[#047857]/25',
          className
        )}
        {...props}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div
      className={cn(
        'rounded-2xl bg-white border border-[#E5ECE9] shadow-[var(--shadow-card)]',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className }) {
  return <div className={cn('p-6 pb-3', className)}>{children}</div>;
}

export function CardTitle({ children, className }) {
  return (
    <h3 className={cn('text-lg font-bold text-[#1F2937] tracking-tight', className)}>
      {children}
    </h3>
  );
}

export function CardDescription({ children, className }) {
  return <p className={cn('mt-1 text-sm text-[#6B7280] leading-relaxed', className)}>{children}</p>;
}

export function CardContent({ children, className }) {
  return <div className={cn('p-6 pt-2', className)}>{children}</div>;
}

export function CardFooter({ children, className }) {
  return (
    <div className={cn('px-6 py-4 border-t border-[#E5ECE9] bg-[#F8FAF9]/60 rounded-b-2xl', className)}>
      {children}
    </div>
  );
}
