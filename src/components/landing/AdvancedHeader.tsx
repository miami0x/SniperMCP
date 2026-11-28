'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { EllipseNavLink, SplitHoverText } from './AdvancedPrimitives';

const NAV_ITEMS = [
  { label: 'How it works', href: '#how-it-works', sup: '(Capabilities)', external: false },
  { label: 'Prompts', href: '#prompts', sup: '(Natural Language)', external: false },
  { label: 'Fees', href: '#pricing', sup: '(Architecture)', external: false },
  { label: 'Docs', href: '/docs', sup: '(Guardrails)', external: false },
  { label: 'GitHub', href: 'https://github.com/miami0x/SniperMCP', sup: '(Open Source)', external: true },
] as const;

export function AdvancedHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const lastScrollYRef = useRef(0);
  const idleTimerRef = useRef<number | null>(null);

  // Smart Auto-Hide Topbar (Mobile & Desktop):
  // - Pinned visible when scrollY < 40
  // - Slides up (-translate-y-full) when scrolling down past 40px
  // - Slides back down immediately on scroll up OR after 500ms of scroll inactivity
  // - Never hides while the mobile nav drawer is open
  useEffect(() => {
    lastScrollYRef.current = window.scrollY;

    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);

      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }

      if (menuOpen || y < 40) {
        setHidden(false);
        lastScrollYRef.current = y;
        return;
      }

      const delta = y - lastScrollYRef.current;
      if (delta > 4) {
        setHidden(true);
      } else if (delta < -4) {
        setHidden(false);
      }

      lastScrollYRef.current = y;

      idleTimerRef.current = window.setTimeout(() => {
        setHidden(false);
      }, 500);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const isHeaderHidden = hidden && !menuOpen;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-transform duration-300 ease-out will-change-transform ${
          isHeaderHidden ? '-translate-y-full' : 'translate-y-0'
        } ${
          scrolled
            ? 'border-b border-white/[0.08] bg-[#030303]/85 py-3 backdrop-blur-xl'
            : 'bg-transparent py-4 sm:py-6'
        }`}
      >
        <div className="adv-wrap flex items-center justify-between gap-3">
          {/* Left Brand */}
          <Link
            href="/"
            className="group inline-flex shrink-0 items-center gap-1.5 text-[1rem] font-medium tracking-[-0.02em] text-white sm:text-[1.05rem]"
          >
            <SplitHoverText>SniperMCP</SplitHoverText>
            <sup className="text-[0.65rem] font-light text-white/55">®</sup>
          </Link>

          {/* Desktop Navigation + Pill CTA */}
          <div className="hidden items-center gap-2 lg:flex">
            <nav aria-label="Primary navigation">
              <ul className="flex items-center gap-1 xl:gap-2">
                {NAV_ITEMS.map((item) => (
                  <li key={item.label}>
                    <EllipseNavLink
                      href={item.href}
                      label={item.label}
                      external={item.external}
                    />
                  </li>
                ))}
              </ul>
            </nav>

            <Link
              href="/terminal"
              className="group ml-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-medium tracking-[-0.01em] text-black transition-all duration-300 hover:bg-[#c24040] hover:text-white"
            >
              <SplitHoverText>Launch Terminal</SplitHoverText>
              <span aria-hidden="true" className="text-sm leading-none">
                ↗
              </span>
            </Link>
          </div>

          {/* Mobile Controls: Compact Launch Terminal Pill + Minimal Menu Toggle */}
          <div className="flex items-center gap-2 sm:gap-3 lg:hidden">
            <Link
              href="/terminal"
              className="inline-flex min-h-[40px] items-center gap-1 rounded-full bg-white px-3.5 py-1.5 text-[11px] font-medium tracking-[-0.01em] text-[#030303] transition-colors hover:bg-[#c24040] hover:text-white sm:px-4 sm:text-xs"
            >
              <span>Launch Terminal</span>
              <span aria-hidden="true">↗</span>
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white transition-colors hover:border-white/35"
            >
              <span className="flex flex-col gap-1.5">
                <span className="block h-px w-4 bg-white" />
                <span className="block h-px w-4 bg-white" />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Clean #030303 Mobile Nav Drawer */}
      <div
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-50 flex flex-col justify-between bg-[#030303] transition-all duration-300 ease-out lg:hidden ${
          menuOpen
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none -translate-y-2 opacity-0'
        }`}
      >
        <div className="adv-wrap flex items-center justify-between border-b border-white/[0.08] py-4">
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className="text-[1.05rem] font-medium tracking-[-0.02em] text-white"
          >
            SniperMCP<sup className="ml-0.5 text-[0.65rem] text-white/55">®</sup>
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full border border-white/15 px-3 text-sm font-light text-white"
          >
            <span className="text-xs uppercase tracking-[0.14em]">Close</span>
            <span className="text-base leading-none">×</span>
          </button>
        </div>

        <nav className="adv-wrap flex-1 overflow-y-auto py-8">
          <ul className="space-y-5">
            <li>
              <Link
                href="/terminal"
                onClick={() => setMenuOpen(false)}
                className="flex items-baseline gap-3 text-[2rem] font-normal leading-none tracking-[-0.03em] text-white sm:text-4xl"
              >
                <span>Launch Terminal</span>
                <sup className="text-xs font-light text-emerald-400">(Live 4663)</sup>
              </Link>
            </li>
            {NAV_ITEMS.map((item) => (
              <li key={item.label}>
                {item.external ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-baseline gap-3 text-[2rem] font-normal leading-none tracking-[-0.03em] text-white/90 sm:text-4xl"
                  >
                    <span>{item.label}</span>
                    <sup className="text-xs font-light text-white/45">{item.sup}</sup>
                  </a>
                ) : item.href.startsWith('#') ? (
                  <a
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-baseline gap-3 text-[2rem] font-normal leading-none tracking-[-0.03em] text-white/90 sm:text-4xl"
                  >
                    <span>{item.label}</span>
                    <sup className="text-xs font-light text-white/45">{item.sup}</sup>
                  </a>
                ) : (
                  <Link
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-baseline gap-3 text-[2rem] font-normal leading-none tracking-[-0.03em] text-white/90 sm:text-4xl"
                  >
                    <span>{item.label}</span>
                    <sup className="text-xs font-light text-white/45">{item.sup}</sup>
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="adv-wrap border-t border-white/10 py-5 text-xs font-light text-white/60">
          <div className="flex items-center justify-between">
            <span>Robinhood Chain · 4663</span>
            <span>snipe first</span>
          </div>
        </div>
      </div>
    </>
  );
}
