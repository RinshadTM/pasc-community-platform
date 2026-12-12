import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Performance-friendly, reduced-motion-aware sports stadium & kinetic motion backdrop
 * for the PASC Hero Section. Uses GPU-composited transforms and low-opacity emerald/gold SVGs.
 */
export function HeroSportsBackdrop() {
  const prefersReduced = useReducedMotion();

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Base architectural pitch grid */}
      <div className="absolute inset-0 bg-pasc-grid opacity-55" />

      {/* Floodlight Beam Left */}
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : { opacity: [0.18, 0.32, 0.18], rotate: [-14, -10, -14] }
        }
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-36 -left-20 h-[520px] w-72 origin-top bg-gradient-to-b from-[#F3E5AB]/25 via-[#D4AF37]/8 to-transparent blur-2xl"
      />

      {/* Floodlight Beam Right */}
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : { opacity: [0.22, 0.38, 0.22], rotate: [16, 12, 16] }
        }
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-40 right-10 h-[540px] w-80 origin-top bg-gradient-to-b from-[#D4AF37]/28 via-emerald-300/10 to-transparent blur-3xl"
      />

      {/* Translucent Stadium Pitch & Track Arcs */}
      <svg
        viewBox="0 0 1440 720"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full opacity-35"
      >
        {/* Outer Pitch / Track Perimeter */}
        <rect
          x="60"
          y="48"
          width="1320"
          height="624"
          rx="120"
          stroke="#D4AF37"
          strokeOpacity="0.16"
          strokeWidth="1.5"
        />
        <rect
          x="96"
          y="80"
          width="1248"
          height="560"
          rx="96"
          stroke="#34D399"
          strokeOpacity="0.14"
          strokeWidth="1"
          strokeDasharray="8 8"
        />

        {/* Midfield Line & Center Circle */}
        <line
          x1="720"
          y1="48"
          x2="720"
          y2="672"
          stroke="#D4AF37"
          strokeOpacity="0.15"
          strokeWidth="1.2"
        />
        <circle
          cx="720"
          cy="360"
          r="118"
          stroke="#D4AF37"
          strokeOpacity="0.18"
          strokeWidth="1.5"
        />
        <circle
          cx="720"
          cy="360"
          r="6"
          fill="#D4AF37"
          fillOpacity="0.35"
        />

        {/* Animated Kinetic Pass / Sprint Trajectory Arcs */}
        <motion.path
          d="M 110 540 Q 480 180 960 330 T 1360 150"
          stroke="url(#goldTrail)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="12 14"
          animate={
            prefersReduced
              ? undefined
              : { strokeDashoffset: [0, -104] }
          }
          transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
        />

        <motion.path
          d="M 180 180 Q 620 490 1080 260 T 1350 480"
          stroke="url(#emeraldTrail)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="10 16"
          animate={
            prefersReduced
              ? undefined
              : { strokeDashoffset: [0, 104] }
          }
          transition={{ duration: 6.5, repeat: Infinity, ease: 'linear' }}
        />

        <defs>
          <linearGradient id="goldTrail" x1="110" y1="540" x2="1360" y2="150" gradientUnits="userSpaceOnUse">
            <stop stopColor="#D4AF37" stopOpacity="0" />
            <stop offset="0.45" stopColor="#F3E5AB" stopOpacity="0.65" />
            <stop offset="1" stopColor="#D4AF37" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="emeraldTrail" x1="180" y1="180" x2="1350" y2="480" gradientUnits="userSpaceOnUse">
            <stop stopColor="#34D399" stopOpacity="0" />
            <stop offset="0.5" stopColor="#6EE7B7" stopOpacity="0.5" />
            <stop offset="1" stopColor="#34D399" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      {/* Floating Animated Football Emblem */}
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : {
                x: [0, 48, 12, 0],
                y: [0, -28, 18, 0],
                rotate: [0, 180, 360],
              }
        }
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-24 left-[48%] hidden md:flex h-20 w-20 items-center justify-center opacity-20"
      >
        <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
          <circle cx="32" cy="32" r="28" stroke="#F3E5AB" strokeWidth="2" />
          <polygon
            points="32,16 44,25 39,39 25,39 20,25"
            stroke="#D4AF37"
            strokeWidth="1.8"
            fill="#D4AF37"
            fillOpacity="0.18"
          />
          <line x1="32" y1="4" x2="32" y2="16" stroke="#F3E5AB" strokeWidth="1.5" />
          <line x1="58" y1="22" x2="44" y2="25" stroke="#F3E5AB" strokeWidth="1.5" />
          <line x1="49" y1="54" x2="39" y2="39" stroke="#F3E5AB" strokeWidth="1.5" />
          <line x1="15" y1="54" x2="25" y2="39" stroke="#F3E5AB" strokeWidth="1.5" />
          <line x1="6" y1="22" x2="20" y2="25" stroke="#F3E5AB" strokeWidth="1.5" />
        </svg>
      </motion.div>

      {/* Subtle Secondary Kinetic Pulse Ring (Athletics / Sports Energy) */}
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : { scale: [0.92, 1.12, 0.92], opacity: [0.12, 0.25, 0.12] }
        }
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-14 left-[36%] h-64 w-64 rounded-full border border-[#D4AF37]/25"
      />

      {/* Contrast Scrim for Crisp Text Readability */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#022C22]/75 via-[#022C22]/25 to-[#022C22]/60" />
    </div>
  );
}
