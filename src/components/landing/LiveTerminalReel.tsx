'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const CHART_BARS = [
  28, 36, 32, 44, 52, 48, 61, 56, 70, 65, 78, 74, 88, 82, 92, 76, 84, 96, 89, 94,
  72, 68, 79, 86,
];

/**
 * Immediate post-dive full-bleed showcase replacing advanced.team's .home-showreel.
 * Auto-plays `/videos/reel.mp4` when present, seamlessly falling back to an atmospheric
 * dark telemetry grid/chart stage until the video file is dropped into `public/videos/reel.mp4`.
 */
export function LiveTerminalReel() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const ctaRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [videoReady, setVideoReady] = useState(false);
  const [videoMissing, setVideoMissing] = useState(false);

  // Guarantee muted autoplay starts immediately when metadata/buffer is available
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
  }, []);

  // Subtle advanced.team showreel appear scale/tilt on scroll
  useEffect(() => {
    const section = sectionRef.current;
    const frame = frameRef.current;
    if (!section || !frame) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        frame,
        { scale: 0.92, y: 40, opacity: 0.72 },
        {
          scale: 1,
          y: 0,
          opacity: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 92%',
            end: 'top 25%',
            scrub: 0.65,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  // Magnetic pointer drift for the oversized circular Launch Terminal CTA inside the reel frame
  const handleFrameMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const cta = ctaRef.current;
    if (!cta) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 90;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 65;
    cta.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const handleFrameLeave = () => {
    const cta = ctaRef.current;
    if (!cta) return;
    cta.style.transform = 'translate3d(0, 0, 0)';
  };

  return (
    <section
      ref={sectionRef}
      className="relative z-10 -mt-[12vh] w-full bg-transparent pb-16 pt-8 md:-mt-[16vh] md:pb-24"
    >
      <div className="adv-wrap-1 relative">
        <div
          ref={frameRef}
          onPointerMove={handleFrameMove}
          onPointerLeave={handleFrameLeave}
          className="group relative aspect-video w-full overflow-hidden border border-white/12 bg-[#050708]"
        >
          {/* Always-present dark atmospheric chart/grid fallback (visible until /videos/reel.mp4 plays) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden bg-[#040607]"
          >
            {/* Subtle architectural radar grid */}
            <div
              className="absolute inset-0 opacity-35"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
                backgroundSize: '48px 48px',
              }}
            />
            {/* Radial cool cyan + emerald depth vignette */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(65% 60% at 50% 45%, rgba(56, 189, 248, 0.12) 0%, rgba(52, 211, 153, 0.06) 38%, rgba(3, 3, 3, 0.92) 85%)',
              }}
            />

            {/* Minimal dark telemetry chrome & stylized candlestick pulse */}
            <div className="absolute inset-x-6 top-6 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.24em] text-white/45 sm:inset-x-10 sm:top-8">
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                SniperMCP · Robinhood Chain 4663
              </span>
              <span className="hidden sm:inline">$TTEQ / WETH · BYTECODE VERIFIED</span>
            </div>

            <div className="absolute inset-x-8 bottom-14 flex h-2/5 items-end gap-2 opacity-35 sm:inset-x-14 sm:gap-3">
              {CHART_BARS.map((h, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t-xs bg-gradient-to-t from-white/5 via-sky-300/25 to-emerald-400/55"
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
          </div>

          {/* Auto-Playing Muted Looping Stock Market Reel (/videos/reel.mp4) */}
          {!videoMissing && (
            <video
              ref={videoRef}
              src="/videos/reel.mp4"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              onLoadedData={() => setVideoReady(true)}
              onCanPlay={() => setVideoReady(true)}
              onError={() => setVideoMissing(true)}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                videoReady ? 'opacity-90' : 'opacity-0'
              }`}
            />
          )}

          {/* Subtle dark veil so center CTA and marquee stay razor crisp */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/35"
          />

          {/* Exact advanced.team .play-video-button (solid #c24040 circle scaling 1 -> 1.1 on hover) */}
          <div className="absolute inset-0 z-20 flex items-center justify-center">
            <div
              ref={ctaRef}
              className="transition-transform duration-300 ease-out will-change-transform"
            >
              <Link
                href="/terminal"
                className="adv-play-button h-32 w-32 text-center text-xs font-normal tracking-[-0.01em] sm:h-40 sm:w-40 sm:text-sm"
              >
                <span className="leading-tight">Launch</span>
                <span className="mt-0.5 leading-tight">Terminal ↗</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Overlapping Giant Looping Marquee Text across bottom of video (replaces SHOWREEL) */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-30 -mt-10 w-full overflow-hidden select-none sm:-mt-16 md:-mt-20"
      >
        <div className="editorial-marquee-track flex w-max items-center whitespace-nowrap">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center">
              {['LIVE TERMINAL', 'LIVE TERMINAL', 'LIVE TERMINAL'].map((word, idx) => (
                <span
                  key={`${dup}-${idx}`}
                  className="flex items-center text-[clamp(3.75rem,11.5vw,10.5rem)] font-normal leading-none tracking-[-0.03em] text-white mix-blend-difference"
                >
                  <span className="px-6 md:px-10">{word}</span>
                  <span className="text-white/40">—</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
