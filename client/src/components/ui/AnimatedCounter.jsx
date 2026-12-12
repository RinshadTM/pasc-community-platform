import React, { useRef } from 'react';
import { useInView } from 'framer-motion';
import { useCountUp } from '@/hooks/useCountUp';

export function AnimatedCounter({ value, prefix = '', suffix = '', durationMs = 1400, className }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const current = useCountUp(value, { enabled: inView, durationMs });

  return (
    <span ref={ref} className={className}>
      {prefix}
      {current.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}
