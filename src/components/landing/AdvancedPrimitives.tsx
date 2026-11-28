'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Mirrors <split-hover-text>: vertical dual-layer roll on parent hover.
 */
export function SplitHoverText({
  children,
  className = '',
}: {
  children: string;
  className?: string;
}) {
  return (
    <span className={`adv-split-text ${className}`}>
      <span className="adv-split-text__inner">
        <span className="block">{children}</span>
        <span aria-hidden="true" className="adv-split-text__clone">
          {children}
        </span>
      </span>
    </span>
  );
}

/**
 * Mirrors <ellipse-link-hover>: drawn elliptical outline + split-hover roll.
 */
export function EllipseNavLink({
  href,
  label,
  external = false,
  active = false,
}: {
  href: string;
  label: string;
  external?: boolean;
  active?: boolean;
}) {
  const inner = (
    <span
      className={`group relative inline-flex items-center justify-center px-5 py-3 text-[0.95rem] font-light tracking-[-0.01em] text-white/90 transition-colors hover:text-white ${
        active ? 'adv-ellipse-active text-white' : ''
      }`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 140 54"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <ellipse
          cx="70"
          cy="27"
          rx="66"
          ry="23"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          className="adv-ellipse-ring"
        />
      </svg>
      <SplitHoverText>{label}</SplitHoverText>
    </span>
  );

  if (external) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className="block">
        {inner}
      </a>
    );
  }

  if (href.startsWith('#')) {
    return (
      <a href={href} className="block">
        {inner}
      </a>
    );
  }

  return (
    <Link href={href} className="block">
      {inner}
    </Link>
  );
}

/**
 * Mirrors <sticky-mouse-el>: smooth magnetic attraction toward cursor.
 */
export function MagneticWrap({
  children,
  strength = 22,
  className = '',
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * strength;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * strength;
    el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const handleLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = 'translate3d(0, 0, 0)';
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`inline-block transition-transform duration-300 ease-out will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Mirrors .readmore-button.angle-45: circular outline button with rotating SVG text ring,
 * 45-degree arrow, and expanding signature crimson (#c24040) hover fill with white contrast.
 */
export function ReadMoreCircleButton({
  href,
  label,
  ringText = 'LAUNCH TERMINAL • SNIPERMCP • ROBINHOOD CHAIN • ',
  sizeClass = 'h-32 w-32 md:h-44 md:w-44',
}: {
  href: string;
  label: string;
  ringText?: string;
  sizeClass?: string;
}) {
  const rawId = useId();
  const pathId = `readmore-ring-${rawId.replace(/:/g, '')}`;

  return (
    <MagneticWrap strength={24}>
      <Link href={href} aria-label={label} className={`adv-readmore ${sizeClass}`}>
        <span className="sr-only">{label}</span>
        <span className="adv-readmore__outer">
          {/* Rotating circular SVG text ring (fades in smoothly after 0.375s delay on hover) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 200 200"
            className="adv-readmore__ring pointer-events-none"
          >
            <defs>
              <path
                id={pathId}
                d="M 100, 100 m -76, 0 a 76,76 0 1,1 152,0 a 76,76 0 1,1 -152,0"
              />
            </defs>
            <text
              fill="#ffffff"
              fontSize="11.5"
              letterSpacing="3.4"
              className="font-editorial uppercase"
            >
              <textPath href={`#${pathId}`} startOffset="0%">
                {ringText}
              </textPath>
            </text>
          </svg>

          {/* Exact advanced.team 45-degree arrow */}
          <span className="adv-readmore__arrow pointer-events-none">
            <svg
              width="30"
              height="40"
              viewBox="0 0 30 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-8 w-auto rotate-45 md:h-10"
            >
              <path
                d="M15 40C15 40 15 18.9683 15 0M15 0C15 13.7026 1 16.2319 1 16.2319M15 0C15 13.7026 29 16.2319 29 16.2319"
                stroke="#ffffff"
                strokeWidth="2"
              />
            </svg>
          </span>
        </span>
      </Link>
    </MagneticWrap>
  );
}

/**
 * Mirrors <marquee-header marquee-postfix="—">: giant full-bleed looping display marquee.
 */
export function MarqueeHeader({
  items,
  large = false,
  className = '',
  slow = false,
}: {
  items: string[];
  large?: boolean;
  className?: string;
  slow?: boolean;
}) {
  const sizeClass = large
    ? 'text-[clamp(4rem,10vw,9.5rem)]'
    : 'text-[clamp(3.25rem,7.2vw,6.75rem)]';

  return (
    <div className={`w-full overflow-hidden select-none leading-none ${className}`}>
      <div
        className={`flex w-max items-center whitespace-nowrap ${
          slow ? 'editorial-marquee-track--slow' : 'editorial-marquee-track'
        }`}
      >
        {[0, 1].map((dup) => (
          <div key={dup} className="flex items-center">
            {items.map((text, idx) => (
              <span
                key={`${dup}-${idx}`}
                className={`flex items-center font-normal tracking-[-0.025em] text-white ${sizeClass}`}
              >
                <span className="px-6 md:px-10">{text}</span>
                <span className="text-white/45">—</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Mirrors advanced.team .v-view scroll-triggered entrance with GSAP ScrollTrigger.
 */
export function RevealBlock({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const nodes = el.querySelectorAll('[data-adv-reveal]');
      if (nodes.length === 0) return;

      gsap.fromTo(
        nodes,
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.09,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            once: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
