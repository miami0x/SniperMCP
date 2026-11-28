'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const SniperBustCanvas = dynamic(() => import('./SniperBustCanvas'), {
  ssr: false,
});

const HEADLINE_LINES = ['Your AI sniper,', 'on Robinhood', 'Chain.'] as const;
const TOTAL_HEADLINE_CHARS = HEADLINE_LINES.reduce((sum, line) => sum + line.length, 0);

function sliceHeadline(charCount: number): [string, string, string] {
  const l1 = HEADLINE_LINES[0].slice(0, charCount);
  const rem1 = Math.max(0, charCount - HEADLINE_LINES[0].length);
  const l2 = HEADLINE_LINES[1].slice(0, rem1);
  const rem2 = Math.max(0, rem1 - HEADLINE_LINES[1].length);
  const l3 = HEADLINE_LINES[2].slice(0, rem2);
  return [l1, l2, l3];
}

export function HeroPortalDive() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const heroCopyRef = useRef<HTMLDivElement | null>(null);
  const descBlockRef = useRef<HTMLDivElement | null>(null);
  const diveOverlayRef = useRef<HTMLDivElement | null>(null);
  const leftScrimRef = useRef<HTMLDivElement | null>(null);
  const diveProgressBarRef = useRef<HTMLDivElement | null>(null);
  const divePercentTextRef = useRef<HTMLSpanElement | null>(null);

  const scrollProgressRef = useRef<number>(0);
  const isActiveRef = useRef<boolean>(true);

  const [loadPercent, setLoadPercent] = useState<number>(12);
  const [modelReady, setModelReady] = useState<boolean>(false);
  const [webglFallback, setWebglFallback] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  // Fast character-by-character typewriter state (~0.95s total for 33 chars)
  const [typedCount, setTypedCount] = useState<number>(0);
  const [cursorVisible, setCursorVisible] = useState<boolean>(true);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Fast snappy typewriter reveal on initial page load (~0.95s total, cursor fades out cleanly)
  useEffect(() => {
    if (reducedMotion) {
      const raf = window.requestAnimationFrame(() => {
        setTypedCount(TOTAL_HEADLINE_CHARS);
        setCursorVisible(false);
      });
      return () => window.cancelAnimationFrame(raf);
    }

    let current = 0;
    let intervalId: number | null = null;
    let fadeTimerId: number | null = null;

    const startTimerId = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        current += 1;
        setTypedCount(current);
        if (current >= TOTAL_HEADLINE_CHARS) {
          if (intervalId !== null) window.clearInterval(intervalId);
          fadeTimerId = window.setTimeout(() => {
            setCursorVisible(false);
          }, 420);
        }
      }, 28);
    }, 80);

    return () => {
      window.clearTimeout(startTimerId);
      if (intervalId !== null) window.clearInterval(intervalId);
      if (fadeTimerId !== null) window.clearTimeout(fadeTimerId);
    };
  }, [reducedMotion]);

  // Hard timeout safety so the minimal loading hairline never stalls
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setModelReady(true);
    }, 6000);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      if (!reducedMotion && descBlockRef.current) {
        gsap.fromTo(
          descBlockRef.current,
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', delay: 0.35 }
        );
      }

      // Main scrubbed portal-dive timeline across the 260vh hero runway
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: reducedMotion ? false : 0.6,
          onUpdate: (self) => {
            scrollProgressRef.current = self.progress;
            if (diveProgressBarRef.current) {
              diveProgressBarRef.current.style.transform = `scaleY(${self.progress.toFixed(3)})`;
            }
            if (divePercentTextRef.current) {
              const pct = String(Math.round(self.progress * 100)).padStart(2, '0');
              divePercentTextRef.current.textContent = `${pct}%`;
            }
          },
          onLeave: () => {
            isActiveRef.current = false;
          },
          onEnterBack: () => {
            isActiveRef.current = true;
            window.dispatchEvent(new Event('sniper-bust-wake'));
          },
        },
      });

      if (!reducedMotion) {
        // 0.03 -> 0.34: Lift and dissolve foreground editorial copy so the 3D bust owns center stage
        if (heroCopyRef.current) {
          tl.to(
            heroCopyRef.current,
            {
              y: -80,
              opacity: 0,
              ease: 'power2.inOut',
              duration: 0.31,
            },
            0.03
          );
        }

        if (leftScrimRef.current) {
          tl.to(
            leftScrimRef.current,
            {
              opacity: 0.28,
              ease: 'power1.inOut',
              duration: 0.35,
            },
            0.12
          );
        }

        if (diveOverlayRef.current) {
          tl.fromTo(
            diveOverlayRef.current,
            { opacity: 0, scale: 0.96, y: 14 },
            { opacity: 1, scale: 1, y: 0, ease: 'power2.out', duration: 0.14 },
            0.36
          ).to(
            diveOverlayRef.current,
            { opacity: 0, scale: 1.08, ease: 'power2.in', duration: 0.14 },
            0.72
          );
        }
      }
    }, section);

    return () => {
      ctx.revert();
    };
  }, [reducedMotion]);

  const [typedLine1, typedLine2, typedLine3] = sliceHeadline(typedCount);
  const activeLine =
    typedCount <= HEADLINE_LINES[0].length
      ? 0
      : typedCount <= HEADLINE_LINES[0].length + HEADLINE_LINES[1].length
        ? 1
        : 2;

  const caretEl = (
    <span
      aria-hidden="true"
      className={`ml-1.5 inline-block h-[0.78em] w-[3px] align-[-0.04em] bg-white transition-opacity duration-500 ${
        cursorVisible ? 'animate-pulse opacity-100' : 'opacity-0'
      }`}
    />
  );

  return (
    <section
      ref={sectionRef}
      id="home-screen"
      className="relative h-[220dvh] min-h-[1440px] w-full overflow-x-clip bg-transparent md:h-[260vh] md:min-h-[1680px]"
    >
      {/* Pinned 100dvh Portal-Dive Stage */}
      <div className="sticky top-0 flex h-[100dvh] min-h-[100dvh] w-full flex-col justify-between overflow-hidden bg-transparent">
        {/* Subtle studio radial aura without darkening the fluid background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              'radial-gradient(50% 48% at 66% 48%, rgba(56, 189, 248, 0.09) 0%, rgba(52, 211, 153, 0.03) 34%, rgba(0, 0, 0, 0) 74%)',
          }}
        />

        {/* 3D Sniper Bust WebGL Canvas (always pointer-events-none) */}
        <div className="pointer-events-none absolute inset-0 z-0">
          {!webglFallback && (
            <SniperBustCanvas
              scrollProgressRef={scrollProgressRef}
              isActiveRef={isActiveRef}
              reducedMotion={reducedMotion}
              onLoadProgress={setLoadPercent}
              onReady={() => {
                setLoadPercent(100);
                setModelReady(true);
              }}
              onFallback={() => {
                setWebglFallback(true);
                setModelReady(true);
              }}
            />
          )}
        </div>

        {/* Minimal left-edge readability scrim only */}
        <div
          ref={leftScrimRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-full bg-gradient-to-t from-black/45 via-transparent to-transparent md:w-[42%] md:bg-gradient-to-r md:from-black/45 md:to-transparent"
        />

        {/* Minimal Obsidian Loading Hairline (fades cleanly on first rendered WebGL frame) */}
        <div
          aria-hidden={modelReady}
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-30 transition-opacity duration-500 ${
            modelReady ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <div className="adv-wrap mb-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500">
            <span>Initializing 3D Optics</span>
            <span className="tabular-nums text-sky-300/80">{loadPercent}%</span>
          </div>
          <div className="h-[2px] w-full bg-white/[0.06]">
            <div
              className="h-full origin-left bg-gradient-to-r from-sky-300 via-white to-emerald-400 transition-transform duration-200 ease-out"
              style={{ transform: `scaleX(${Math.max(0.06, loadPercent / 100)})` }}
            />
          </div>
        </div>

        {/* Editorial Hero Copy — Mirrors reference-ui/advanced.team .home-screen__content */}
        <div
          ref={heroCopyRef}
          className="adv-wrap relative z-20 flex h-full w-full flex-col justify-between pb-6 pt-20 sm:pb-9 md:pb-10 md:pt-24"
        >
          {/* Top-left monumental 3-line HelveticaNeueCyr display headline with fast typewriter reveal */}
          <div className="relative max-w-full sm:max-w-[92%] md:max-w-[44rem]">
            {/* Invisible height-preserving ghost so there is zero layout shift while typing */}
            <div
              aria-hidden="true"
              className="invisible select-none text-[clamp(2.35rem,10.2vw,5.85rem)] font-normal leading-[0.95] tracking-[-0.032em]"
            >
              <span className="block">{HEADLINE_LINES[0]}</span>
              <span className="block">{HEADLINE_LINES[1]}</span>
              <span className="block">{HEADLINE_LINES[2]}</span>
            </div>

            <h1
              aria-label="Your AI sniper, on Robinhood Chain."
              className="absolute inset-0 text-[clamp(2.35rem,10.2vw,5.85rem)] font-normal leading-[0.95] tracking-[-0.032em] text-white"
            >
              <span className="block">
                {typedLine1}
                {activeLine === 0 && caretEl}
              </span>
              <span className="block text-white/95">
                {typedLine2}
                {activeLine === 1 && caretEl}
              </span>
              <span className="block text-white/95">
                {typedLine3}
                {activeLine === 2 && caretEl}
              </span>
            </h1>
          </div>

          {/* Flush-left compact editorial sub-block aligned with SniperMCP & headline */}
          <div ref={descBlockRef} className="max-w-[21.5rem] sm:max-w-[23rem]">
            <div className="mb-2 flex items-center gap-2 text-[10px] font-normal uppercase tracking-[0.2em] text-white/55">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
              <span>Natural-Language Trigger</span>
            </div>

            <div className="border-y border-white/15 bg-black/45 py-2 font-mono text-[11px] leading-[1.45] text-zinc-200 backdrop-blur-sm">
              <span className="text-emerald-400">&gt;</span> Snipe new{' '}
              <span className="font-medium text-white">$TTEQ</span> pairs under{' '}
              <span className="font-medium text-white">$100K</span> cap, top 10 holders &lt;15%, buy{' '}
              <span className="font-medium text-white">0.05 ETH</span>, auto-TP 2x
            </div>

            <p className="mt-3 text-[0.84rem] font-light leading-[1.52] text-white/70">
              No local CLI, no MCP config files, no subscription. Reads, radar scans, and pre-flight
              simulations are free—just open the terminal and snipe Robinhood Chain&apos;s
              stock-paired markets.
            </p>
          </div>
        </div>

        {/* Mid-Dive Minimalist Optical Lock Overlay (36% -> 84% scroll) */}
        <div
          ref={diveOverlayRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center opacity-0"
        >
          <div className="relative flex flex-col items-center text-center">
            <div className="h-44 w-44 rounded-full border border-white/12 shadow-[0_0_60px_rgba(125,211,252,0.1)] sm:h-56 sm:w-56">
              <div className="flex h-full w-full items-center justify-center">
                <div className="h-2 w-2 rounded-full border border-emerald-400/80" />
              </div>
            </div>
            <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.34em] text-white/70">
              Pre-Flight Bytecode Lock · Chain 4663
            </p>
          </div>
        </div>

        {/* Right-Edge Minimal Hairline Dive Meter */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-9 right-[var(--adv-wrap)] z-20 hidden flex-col items-center gap-2 md:flex"
        >
          <span
            ref={divePercentTextRef}
            className="font-mono text-[10px] tabular-nums tracking-widest text-white/45"
          >
            00%
          </span>
          <div className="h-14 w-px overflow-hidden bg-white/15">
            <div
              ref={diveProgressBarRef}
              className="h-full w-full origin-top bg-gradient-to-b from-sky-300 to-emerald-400"
              style={{ transform: 'scaleY(0)' }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
