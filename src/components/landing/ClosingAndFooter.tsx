'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { MagneticWrap, MarqueeHeader } from './AdvancedPrimitives';

/**
 * Preserves reference-ui/advanced.team's .contact-us-screen (giant marquee + magnetic circular
 * inversion CTA), the multi-column editorial .footer, the subtle floating respect counter
 * (.layout-like-button), and the massive lowercase `snipe first` wordmark sign-off.
 */
export function ClosingAndFooter() {
  const [respectCount, setRespectCount] = useState(4663);
  const [respected, setRespected] = useState(false);
  const [showFloating, setShowFloating] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowFloating(window.scrollY > window.innerHeight * 1.4);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleRespect = () => {
    if (respected) return;
    setRespected(true);
    setRespectCount((c) => c + 1);
  };

  return (
    <>
      {/* Subtle floating bottom-left Respect / Chain Pulse badge (mirrors .layout-like-button) */}
      <div
        className={`fixed bottom-8 left-[var(--adv-wrap)] z-30 hidden transition-all duration-500 xl:block ${
          showFloating ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
        }`}
      >
        <button
          type="button"
          onClick={handleRespect}
          className="group flex items-center gap-3 rounded-full border border-white/15 bg-black/75 px-4 py-2.5 text-xs font-light text-white/80 backdrop-blur-xl transition-colors hover:border-white/40 hover:text-white"
        >
          <span
            className={`h-2 w-2 rounded-full transition-transform duration-300 ${
              respected
                ? 'scale-125 bg-emerald-400 shadow-[0_0_10px_#34d399]'
                : 'bg-white/70 group-hover:bg-emerald-400'
            }`}
          />
          <span>{respected ? 'Locked in' : 'Show respect'}</span>
          <span className="font-mono text-[11px] tabular-nums text-white/55">{respectCount}</span>
        </button>
      </div>

      {/* CLOSING FULL-SCREEN PORTAL CTA (mirrors .contact-us-screen + .mail-button) */}
      <section className="relative flex min-h-[54vh] w-full flex-col items-center justify-center overflow-x-clip bg-transparent pt-20 md:min-h-[82vh] md:pt-36">
        {/* Subtle moody cyan/emerald studio aura echoing gl-hand stage */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(45% 45% at 50% 50%, rgba(125, 211, 252, 0.1) 0%, rgba(52, 211, 153, 0.04) 40%, rgba(0, 0, 0, 0) 76%)',
          }}
        />

        <MarqueeHeader
          items={['Enter the trenches', 'Launch Terminal', 'Enter the trenches', 'Launch Terminal']}
          large
          className="relative z-10"
        />

        {/* Exact advanced.team .mail-button (white base + #c24040 scale-in + dual-layer crossfade) */}
        <div className="absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2">
          <MagneticWrap strength={32}>
            <Link
              href="/terminal"
              aria-label="Launch SniperMCP Terminal"
              className="adv-mail-button h-28 w-28 sm:h-40 sm:w-40"
            >
              <span className="adv-mail-button__layer adv-mail-button__layer--default text-black">
                <svg
                  width="30"
                  height="40"
                  viewBox="0 0 30 40"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-8 w-auto rotate-45 sm:h-9"
                >
                  <path
                    d="M15 40C15 40 15 18.9683 15 0M15 0C15 13.7026 1 16.2319 1 16.2319M15 0C15 13.7026 29 16.2319 29 16.2319"
                    stroke="#000000"
                    strokeWidth="2.2"
                  />
                </svg>
                <span className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.16em]">
                  Terminal
                </span>
              </span>

              <span
                aria-hidden="true"
                className="adv-mail-button__layer adv-mail-button__layer--hover text-white"
              >
                <svg
                  width="30"
                  height="40"
                  viewBox="0 0 30 40"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-8 w-auto rotate-45 sm:h-9"
                >
                  <path
                    d="M15 40C15 40 15 18.9683 15 0M15 0C15 13.7026 1 16.2319 1 16.2319M15 0C15 13.7026 29 16.2319 29 16.2319"
                    stroke="#ffffff"
                    strokeWidth="2.2"
                  />
                </svg>
                <span className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.16em]">
                  Terminal
                </span>
              </span>
            </Link>
          </MagneticWrap>
        </div>
      </section>

      {/* EDITORIAL FOOTER (mirrors .footer + .footer__wrap + massive bottom wordmark) */}
      <footer className="relative overflow-x-clip bg-transparent pb-12 pt-16 text-white md:pb-16 md:pt-20">
        <div className="adv-wrap">
          <div className="grid grid-cols-1 gap-10 text-[0.98rem] font-light leading-[1.45] sm:grid-cols-2 lg:flex lg:flex-row lg:items-start lg:justify-between">
            {/* Column 1: Network */}
            <div className="space-y-2">
              <div className="text-white/45">Network</div>
              <div>Robinhood Chain</div>
              <div className="font-mono text-sm text-white/80">Chain ID 4663</div>
            </div>

            {/* Column 2: Architecture */}
            <div className="space-y-2">
              <div className="text-white/45">Architecture</div>
              <div>Browser-Native</div>
              <div className="text-white/80">Zero CLI · Zero Config</div>
            </div>

            {/* Column 3: Access */}
            <div className="space-y-2">
              <div className="text-white/45">Access</div>
              <div>Free Reads &amp; Sims</div>
              <div className="text-white/80">Pay Only on Execution</div>
            </div>

            {/* Column 4: Links */}
            <ul className="space-y-2">
              <li>
                <Link href="/terminal" className="adv-underline-link">
                  Terminal
                </Link>
              </li>
              <li>
                <Link href="/docs" className="adv-underline-link">
                  Docs
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com/miami0x/SniperMCP"
                  target="_blank"
                  rel="noreferrer"
                  className="adv-underline-link"
                >
                  GitHub
                </a>
              </li>
              <li>
                <a
                  href="https://x.com"
                  target="_blank"
                  rel="noreferrer"
                  className="adv-underline-link"
                >
                  X / Twitter
                </a>
              </li>
            </ul>

            {/* Column 5: Direct launch + sign-off tag */}
            <div className="space-y-2">
              <div className="text-white/45">Non-Custodial Terminal</div>
              <div>
                <Link href="/terminal" className="adv-underline-link">
                  Launch Terminal ↗
                </Link>
              </div>
              <div className="pt-2 text-white/60">snipe first</div>
            </div>
          </div>

          {/* Massive Editorial Bottom Wordmark (replacing `be advanced`) */}
          <div className="mt-16 border-t border-white/15 pt-8 md:mt-24 md:pt-10">
            <div className="overflow-x-clip select-none">
              <div className="whitespace-nowrap text-[clamp(2.85rem,16.2vw,17.5rem)] font-normal leading-[0.88] tracking-[-0.045em] text-white">
                snipe first
              </div>
            </div>

            <div className="mt-8 flex flex-col items-start justify-between gap-4 text-xs font-light text-white/45 sm:flex-row sm:items-center">
              <p>
                Independent software for Robinhood Chain (Chain ID 4663). Not affiliated with
                Robinhood Markets. Always verify contracts before signing.
              </p>
              <span className="flex-shrink-0 font-mono text-[11px] uppercase tracking-[0.2em] text-white/40">
                SniperMCP ®
              </span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
