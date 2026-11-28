'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const SniperBustCanvas = dynamic(() => import('./SniperBustCanvas'), {
  ssr: false,
});

export function HeroPortalDive() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const heroCopyRef = useRef<HTMLDivElement | null>(null);
  const headlineLine1Ref = useRef<HTMLSpanElement | null>(null);
  const headlineLine2Ref = useRef<HTMLSpanElement | null>(null);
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

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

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
      // Split-line editorial headline entrance (matching reference-ui animated-header)
      if (!reducedMotion && headlineLine1Ref.current && headlineLine2Ref.current) {
        gsap.fromTo(
          [headlineLine1Ref.current, headlineLine2Ref.current],
          { yPercent: 112, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 1.05,
            stagger: 0.12,
            ease: 'power3.out',
            delay: 0.1,
          }
        );
      }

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

  return (
    <section
      ref={sectionRef}
      id="home-screen"
      className="relative h-[240vh] min-h-[1680px] w-full bg-transparent md:h-[260vh]"
    >
      {/* Pinned 100vh Portal-Dive Stage (transparent so WebGL fluid smoke shows behind the bust) */}
      <div className="sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden bg-transparent">
        {/* Subtle studio radial aura layered gently over the fluid background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              'radial-gradient(58% 52% at 66% 48%, rgba(56, 189, 248, 0.08) 0%, rgba(52, 211, 153, 0.03) 34%, rgba(3, 3, 3, 0.35) 76%, rgba(3, 3, 3, 0.55) 100%)',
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

        {/* Soft contrast scrims (transparent enough for fluid smoke to breathe through) */}
        <div
          ref={leftScrimRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/65 via-black/25 to-transparent md:bg-gradient-to-r md:from-black/65 md:via-black/25 md:to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-28 bg-gradient-to-t from-black/55 to-transparent"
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
          className="adv-wrap relative z-20 flex h-full w-full flex-col justify-between pb-9 pt-20 md:pb-10 md:pt-24"
        >
          {/* Top-left monumental HelveticaNeueCyr display headline */}
          <div className="max-w-[92%] md:max-w-[54rem]">
            <h1 className="text-[clamp(3.15rem,6.5vw,6rem)] font-normal leading-[0.98] tracking-[-0.032em] text-white">
              <span className="split-line-mask block">
                <span ref={headlineLine1Ref} className="block">
                  Your AI sniper,
                </span>
              </span>
              <span className="split-line-mask block">
                <span ref={headlineLine2Ref} className="block text-white/95">
                  on Robinhood Chain.
                </span>
              </span>
            </h1>
          </div>

          {/* Flush-left compact editorial sub-block aligned with SniperMCP & headline */}
          <div
            ref={descBlockRef}
            className="max-w-[21.5rem] sm:max-w-[23rem]"
          >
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
