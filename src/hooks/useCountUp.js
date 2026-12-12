import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * Smoothly counts from 0 to target over durationMs when enabled is true.
 * Immediately returns target if prefers-reduced-motion is active.
 */
export function useCountUp(target, { enabled = true, durationMs = 1400 } = {}) {
  const prefersReducedMotion = useReducedMotion();
  const [count, setCount] = useState(prefersReducedMotion ? target : 0);

  useEffect(() => {
    if (!enabled) return;
    if (prefersReducedMotion) {
      setCount(target);
      return;
    }

    let animationFrameId = null;
    const startTime = performance.now();

    const step = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(step);
      }
    };

    animationFrameId = requestAnimationFrame(step);

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [target, enabled, durationMs, prefersReducedMotion]);

  return count;
}
