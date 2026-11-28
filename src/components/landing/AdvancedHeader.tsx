'use client';

import { useEffect, useState } from 'react';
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
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
          scrolled
            ? 'border-b border-white/[0.08] bg-black/75 py-3 backdrop-blur-xl'
            : 'bg-transparent py-6'
        }`}
      >
        <div className="adv-wrap flex items-center justify-between">
          {/* Left Brand */}
          <Link
            href="/"
            className="group inline-flex items-center gap-2 text-[1.05rem] font-medium tracking-[-0.02em] text-white"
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
              className="group ml-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-medium tracking-[-0.01em] text-black transition-all duration-300 hover:bg-zinc-200"
            >
              <SplitHoverText>Launch Terminal</SplitHoverText>
              <span aria-hidden="true" className="text-sm leading-none">
                ↗
              </span>
            </Link>
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-3 lg:hidden">
            <Link
              href="/terminal"
              className="rounded-full bg-white px-4 py-1.5 text-xs font-medium text-black"
            >
              Terminal ↗
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="inline-flex items-center gap-2.5 px-2 py-1 text-sm font-light text-white"
            >
              <span>Menu</span>
              <span className="flex flex-col gap-1.5">
                <span className="block h-px w-5 bg-white" />
                <span className="block h-px w-5 bg-white" />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Mobile Popup Menu (mirrors reference-ui .popup-menu) */}
      <div
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-50 flex flex-col justify-between bg-black transition-all duration-500 lg:hidden ${
          menuOpen
            ? 'pointer-events-auto opacity-100'
            : 'pointer-events-none opacity-0'
        }`}
      >
        <div className="adv-wrap flex items-center justify-between py-6">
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
            className="inline-flex items-center gap-2.5 px-2 py-1 text-sm font-light text-white"
          >
            <span>Close</span>
            <span className="text-lg leading-none">×</span>
          </button>
        </div>

        <nav className="adv-wrap flex-1 overflow-y-auto py-8">
          <ul className="space-y-5">
            <li>
              <Link
                href="/terminal"
                onClick={() => setMenuOpen(false)}
                className="flex items-baseline gap-3 text-4xl font-normal leading-none tracking-[-0.03em] text-white"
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
                    className="flex items-baseline gap-3 text-4xl font-normal leading-none tracking-[-0.03em] text-white/90"
                  >
                    <span>{item.label}</span>
                    <sup className="text-xs font-light text-white/45">{item.sup}</sup>
                  </a>
                ) : item.href.startsWith('#') ? (
                  <a
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-baseline gap-3 text-4xl font-normal leading-none tracking-[-0.03em] text-white/90"
                  >
                    <span>{item.label}</span>
                    <sup className="text-xs font-light text-white/45">{item.sup}</sup>
                  </a>
                ) : (
                  <Link
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-baseline gap-3 text-4xl font-normal leading-none tracking-[-0.03em] text-white/90"
                  >
                    <span>{item.label}</span>
                    <sup className="text-xs font-light text-white/45">{item.sup}</sup>
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="adv-wrap border-t border-white/15 py-6 text-xs font-light text-white/60">
          <div className="flex items-center justify-between">
            <span>Robinhood Chain · 4663</span>
            <span>snipe first</span>
          </div>
        </div>
      </div>
    </>
  );
}
