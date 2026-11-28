'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ReadMoreCircleButton, RevealBlock } from './AdvancedPrimitives';

interface FeatureCardItem {
  index: string;
  title: string;
  subtitle: string;
  video: string;
  poster: string;
  tiltDeg: number;
}

const FEATURES: FeatureCardItem[] = [
  {
    index: '01',
    title: 'Trade at Your Comfort',
    subtitle: 'Browser-Native · Zero CLI',
    video: '/features/feature-01.mp4',
    poster: '/features/feature-01.jpg',
    tiltDeg: -2.2,
  },
  {
    index: '02',
    title: 'Sub-Second Execution',
    subtitle: 'Robinhood Chain L2',
    video: '/features/feature-02.mp4',
    poster: '/features/feature-02.jpg',
    tiltDeg: 2.5,
  },
  {
    index: '03',
    title: 'Natural-Language Triggers',
    subtitle: 'Plain-English Sniping',
    video: '/features/feature-03.mp4',
    poster: '/features/feature-03.jpg',
    tiltDeg: -2.4,
  },
  {
    index: '04',
    title: 'Pre-Flight Simulation',
    subtitle: 'Zero-Surprise Guardrails',
    video: '/features/feature-04.mp4',
    poster: '/features/feature-04.jpg',
    tiltDeg: 2.1,
  },
  {
    index: '05',
    title: 'Auto-TP / Auto-SL',
    subtitle: '24/7 Automated Exits',
    video: '/features/feature-05.mp4',
    poster: '/features/feature-05.jpg',
    tiltDeg: -2.5,
  },
  {
    index: '06',
    title: 'Free Reads & Radar',
    subtitle: 'Pay Only on Execution',
    video: '/features/feature-06.mp4',
    poster: '/features/feature-06.jpg',
    tiltDeg: 2.3,
  },
];

function FeatureVideoCard({ item, offsetRight }: { item: FeatureCardItem; offsetRight: boolean }) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaWrapRef = useRef<HTMLDivElement | null>(null);

  const [playing, setPlaying] = useState(false);
  const [isTouchOrMobile, setIsTouchOrMobile] = useState(false);

  useEffect(() => {
    const mqTouch = window.matchMedia('(hover: none), (pointer: coarse)');
    const mqMobile = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsTouchOrMobile(mqTouch.matches || mqMobile.matches);
    sync();
    mqTouch.addEventListener('change', sync);
    mqMobile.addEventListener('change', sync);
    return () => {
      mqTouch.removeEventListener('change', sync);
      mqMobile.removeEventListener('change', sync);
    };
  }, []);

  const startPlayback = useCallback((withZoom: boolean) => {
    setPlaying(true);
    const wrap = mediaWrapRef.current;
    if (wrap) {
      wrap.style.transition = 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1)';
      wrap.style.transform = withZoom
        ? 'translate3d(0px, 0px, 0) scale(1.10)'
        : 'translate3d(0px, 0px, 0) scale(1.04)';
    }
    const video = videoRef.current;
    if (video) {
      video.muted = true;
      try {
        video.currentTime = 0;
      } catch {
        // Ignore if metadata hasn't finished loading yet
      }
      const p = video.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    }
  }, []);

  const stopPlayback = useCallback(() => {
    setPlaying(false);
    const wrap = mediaWrapRef.current;
    if (wrap) {
      wrap.style.transition = 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1)';
      wrap.style.transform = 'translate3d(0px, 0px, 0) scale(1)';
    }
    const video = videoRef.current;
    if (video) {
      video.pause();
    }
  }, []);

  // Touch / Mobile viewport autoplay: plays from 0:00 when centered in view, returns to 10/10 poster when scrolled away
  useEffect(() => {
    if (!isTouchOrMobile) return;
    const node = cardRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          startPlayback(false);
        } else {
          stopPlayback();
        }
      },
      {
        rootMargin: '-22% 0px -22% 0px',
        threshold: 0.45,
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isTouchOrMobile, startPlayback, stopPlayback]);

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || isTouchOrMobile) return;
    startPlayback(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || isTouchOrMobile) return;
    const wrap = mediaWrapRef.current;
    if (!wrap) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
    const tx = (-nx * 10).toFixed(1);
    const ty = (-ny * 12).toFixed(1);
    wrap.style.transition = 'transform 220ms ease-out';
    wrap.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(1.10)`;
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || isTouchOrMobile) return;
    stopPlayback();
  };

  const handleTapToggle = () => {
    if (!isTouchOrMobile) return;
    if (playing) {
      stopPlayback();
    } else {
      startPlayback(false);
    }
  };

  const restingTilt = isTouchOrMobile ? Math.sign(item.tiltDeg) * 1 : item.tiltDeg;

  return (
    <article
      className={`w-full max-w-[270px] justify-self-center sm:max-w-[300px] ${
        offsetRight ? 'md:translate-y-44 lg:translate-y-56' : ''
      }`}
    >
      {/* Opposing editorial tilt wrapper (softened to ±1deg on mobile, straightens when active) */}
      <div
        className="transition-transform duration-700 ease-out will-change-transform"
        style={{ transform: `rotate(${playing ? 0 : restingTilt}deg)` }}
      >
        {/* Vertical 9:16 portrait frame */}
        <div
          ref={cardRef}
          onPointerEnter={handlePointerEnter}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onClick={handleTapToggle}
          className="relative aspect-[9/16] w-full cursor-default overflow-hidden border border-white/12 bg-[#050607] shadow-[0_24px_70px_rgba(0,0,0,0.65)]"
        >
          <div
            ref={mediaWrapRef}
            className="relative h-full w-full will-change-transform"
            style={{ transform: 'translate3d(0px, 0px, 0) scale(1)' }}
          >
            {/* Resting 10/10 Final-Frame Poster */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.poster}
              alt={item.title}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />

            {/* Video (plays from 0:00 on desktop hover or mobile viewport center / tap) */}
            <video
              ref={videoRef}
              src={item.video}
              poster={item.poster}
              muted
              loop
              playsInline
              preload="metadata"
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ease-out ${
                playing ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </div>
        </div>
      </div>

      {/* Crisp Editorial Metadata Underneath */}
      <div className="mt-5 grid grid-cols-1 gap-1.5 sm:mt-6">
        <h3 className="text-[1.3rem] font-normal leading-tight tracking-[-0.02em] text-white md:text-[1.65rem]">
          {item.title}
        </h3>
        <div className="flex items-start justify-between gap-4 text-[0.9rem] font-light leading-[1.55] text-white">
          <span className="opacity-60">{item.subtitle}</span>
          <span className="flex-shrink-0 font-mono text-xs tabular-nums text-white/60">
            {item.index}
          </span>
        </div>
      </div>
    </article>
  );
}

export function RecentWorksShowcase() {
  return (
    <section className="relative overflow-x-clip bg-transparent pb-20 pt-24 text-white md:pb-28 md:pt-48">
      <RevealBlock>
        {/* Massive centered heading */}
        <h2
          data-adv-reveal
          className="adv-wrap text-center text-[clamp(3rem,10.2vw,9.875rem)] font-normal leading-none tracking-[-0.03em] text-white"
        >
          Features
        </h2>
      </RevealBlock>

      {/* Mobile single-column stack (gap-y-14) -> Desktop staggered asymmetric 2-column grid */}
      <div className="adv-wrap mt-14 md:mt-28">
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-y-14 md:grid-cols-2 md:gap-x-16 md:gap-y-56 md:pb-64 lg:gap-x-28 lg:gap-y-64">
          {FEATURES.map((item, idx) => (
            <FeatureVideoCard key={item.index} item={item} offsetRight={idx % 2 === 1} />
          ))}
        </div>
      </div>

      {/* Bottom Circular CTA */}
      <div className="adv-wrap mt-16 flex justify-center md:mt-24">
        <ReadMoreCircleButton
          href="/terminal"
          label="Open Live Terminal"
          ringText="OPEN TERMINAL • LIVE ROBINHOOD RADAR • SNIPERMCP • "
        />
      </div>

      {/* Bottom architectural hairline */}
      <div className="adv-wrap mt-16 md:mt-28">
        <span aria-hidden="true" className="block h-px w-full bg-white/85" />
      </div>
    </section>
  );
}
