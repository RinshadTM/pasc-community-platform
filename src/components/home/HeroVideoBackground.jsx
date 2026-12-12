import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { HeroSportsBackdrop } from '@/components/home/HeroSportsBackdrop';

const HERO_VIDEO_SRC = '/videos/sports-hero.mp4';
const HERO_POSTER_SRC = '/videos/sports-hero-poster.svg';

/**
 * Full-bleed sports stadium video background for the Hero section.
 * - Accepts MP4 footage at `public/videos/sports-hero.mp4`.
 * - Falls back cleanly to poster + stadium backdrop if the MP4 asset is not yet added or fails.
 * - Applies dark emerald color grading and dark emerald/black readability overlays.
 * - Respects `prefers-reduced-motion` and pauses when off-screen or when the tab is hidden.
 */
export function HeroVideoBackground({ containerRef }) {
  const videoRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const isInViewRef = useRef(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || videoFailed) return undefined;

    video.muted = true;
    video.defaultMuted = true;

    const syncPlayback = () => {
      if (!video) return;
      const shouldPlay = !prefersReduced && isInViewRef.current && !document.hidden;
      if (shouldPlay) {
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            // Browser autoplay policy blocked playback; poster remains visible cleanly.
          });
        }
      } else {
        video.pause();
      }
    };

    const targetEl = containerRef?.current;
    let observer = null;

    if (targetEl && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        ([entry]) => {
          isInViewRef.current = entry.isIntersecting;
          syncPlayback();
        },
        { threshold: 0.15 }
      );
      observer.observe(targetEl);
    }

    const handleVisibilityChange = () => syncPlayback();
    document.addEventListener('visibilitychange', handleVisibilityChange);
    syncPlayback();

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (observer) observer.disconnect();
    };
  }, [containerRef, prefersReduced, videoFailed]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Poster & Stadium Fallback (always rendered behind video until MP4 is ready) */}
      <img
        src={HERO_POSTER_SRC}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
      />
      {(!videoReady || videoFailed) && <HeroSportsBackdrop />}

      {/* Full-bleed MP4 Sports Action Video */}
      {!videoFailed && (
        <video
          ref={videoRef}
          src={HERO_VIDEO_SRC}
          poster={HERO_POSTER_SRC}
          autoPlay={!prefersReduced}
          muted
          loop
          playsInline
          preload="metadata"
          onCanPlay={() => setVideoReady(true)}
          onError={() => setVideoFailed(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 brightness-[0.65] contrast-[1.08] saturate-[0.8] ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Dark Emerald Color Grading Tint */}
      <div className="absolute inset-0 bg-[#064E3B]/45 mix-blend-multiply" />

      {/* Dark Emerald / Black Gradient Overlay for Crisp Text Readability */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#021813]/90 via-[#042E24]/70 to-[#021813]/85" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#022C22]/90 via-transparent to-black/55" />
    </div>
  );
}
