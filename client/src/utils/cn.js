import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merges Tailwind CSS classes safely while preserving conditional class expressions.
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
