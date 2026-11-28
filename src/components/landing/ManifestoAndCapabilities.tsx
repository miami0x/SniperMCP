'use client';

import Link from 'next/link';
import { ReadMoreCircleButton, RevealBlock } from './AdvancedPrimitives';

const CAPABILITIES = [
  'Natural-Language Triggers',
  'Pre-Flight Simulation',
  'Radar & Holder Scans',
  'Auto-TP / Auto-SL',
];

const MARQUEE_STRIP_IMAGES = [
  '/showcase/01-alef-estate.jpg',
  '/showcase/02-gapsy-studio.jpg',
  '/showcase/03-radabank.jpg',
  '/showcase/04-vendome-clinique.jpg',
  '/showcase/05-ms-capital.jpg',
  '/showcase/06-prilutska.jpg',
  '/showcase/07-mr-pops.jpg',
];

const EXAMPLE_PROMPTS = [
  'Snipe new $TTEQ pairs under $100K cap, top 10 holders <15%, buy 0.05 ETH, auto-TP 2x',
  'Alert on $NVDA-paired launches with >$25K liquidity and safety score above 80',
  'Snipe $META pairs under $250K cap, stop-loss -30%, take profit 50% at 2.5x',
  'Simulate bytecode and gas on 0x... before quoting a 0.1 ETH swap route',
];

export function ManifestoAndCapabilities() {
  return (
    <div className="overflow-x-clip bg-transparent text-white">
      {/* 4A. EDITORIAL MANIFESTO (replaces .home-page__about .home-info.larger) */}
      <section className="adv-wrap-1 pt-24 md:pt-40">
        <RevealBlock>
          <h2
            data-adv-reveal
            className="text-[clamp(2.25rem,5vw,4.5rem)] font-normal leading-[1.02] tracking-[-0.025em] text-white"
          >
            Every trade executed by SniperMCP is compiled at the intersection of plain English and
            on-chain bytecode verification — turning intent into speed on Robinhood Chain
          </h2>

          <div
            data-adv-reveal
            className="mt-16 flex flex-col gap-12 md:mt-32 md:flex-row md:items-start md:justify-between"
          >
            {/* Left Circular Rotating CTA */}
            <div className="order-2 md:order-1 md:w-1/2 md:pl-[var(--adv-wrap)]">
              <ReadMoreCircleButton
                href="/terminal"
                label="Launch SniperMCP Terminal"
                ringText="LAUNCH TERMINAL • SNIPERMCP • ROBINHOOD CHAIN • "
              />
            </div>

            {/* Right Supporting Editorial Copy + 1px bottom hairline (.home-info__content:after) */}
            <div className="relative order-1 pb-10 md:order-2 md:w-1/2 md:pb-14">
              <p className="text-[1rem] font-light leading-[1.65] text-white/75">
                Built specifically for Robinhood Chain&apos;s stock-paired trenches, SniperMCP
                replaces fragile local CLIs and manual block-explorer checks with a browser-native
                execution workspace. Write your cap ceiling, holder concentration limit, and
                take-profit rules once—our compiler checks live liquidity and contract bytecode
                before a single wei is signed.
              </p>
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 block h-px w-full bg-white/85"
              />
            </div>
          </div>
        </RevealBlock>
      </section>

      {/* 4B. CORE CAPABILITIES + FULL-BLEED BACKGROUND IMAGE MARQUEE (replaces .home-services) */}
      <section id="how-it-works" className="relative overflow-hidden pt-28 md:pt-52">
        <div className="adv-wrap-1 relative pb-16 md:pb-24">
          <RevealBlock>
            <p
              data-adv-reveal
              className="text-[1rem] font-light leading-[1.6] text-white/65"
            >
              Core capabilities:
            </p>

            <div className="relative mt-4 md:mt-6">
              {/* Background drifting image marquee strip (mirrors .home-services__portfolio) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 z-0 w-screen -translate-x-1/2 -translate-y-1/2 overflow-hidden opacity-30"
              >
                <div className="editorial-marquee-track--reverse flex w-max items-center gap-6">
                  {[0, 1].map((dup) => (
                    <div key={dup} className="flex items-center gap-6 pr-6">
                      {MARQUEE_STRIP_IMAGES.map((src, idx) => (
                        <div
                          key={`${dup}-${idx}`}
                          className="h-36 w-60 flex-shrink-0 overflow-hidden bg-zinc-900 sm:h-48 sm:w-80 md:h-60 md:w-96"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={src}
                            alt=""
                            loading="lazy"
                            className="h-full w-full object-cover grayscale contrast-125"
                          />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-black via-black/30 to-black" />
              </div>

              {/* 4-Item Giant Vertical Stack (mirrors .home-services__list at 6rem desktop) */}
              <ul className="relative z-10 grid grid-cols-1 gap-3 md:gap-2.5">
                {CAPABILITIES.map((cap) => (
                  <li
                    key={cap}
                    data-adv-reveal
                    className="text-[clamp(2.35rem,6vw,5.75rem)] font-normal leading-[1.02] tracking-[-0.03em] text-white"
                  >
                    {cap}
                  </li>
                ))}
              </ul>
            </div>
          </RevealBlock>

          {/* Bottom architectural 1px divider (.home-services:after) */}
          <span
            aria-hidden="true"
            className="mt-16 block h-px w-full bg-white/85 md:mt-20"
          />
        </div>
      </section>

      {/* 5. EDITORIAL PHILOSOPHY + EXAMPLE PROMPTS (replaces second .home-info) */}
      <section id="prompts" className="adv-wrap-1 pt-24 md:pt-48">
        <RevealBlock>
          <h3
            data-adv-reveal
            className="w-full text-[clamp(1.85rem,3.6vw,3.375rem)] font-normal leading-[1.06] tracking-[-0.02em] text-white md:w-[87.5%]"
          >
            We believe that plain-English execution, zero local setup, and pre-flight holder audits
            give traders an unmistakable edge — verifying liquidity and bytecode before a single wei
            moves
          </h3>

          <div
            data-adv-reveal
            className="mt-16 flex flex-col gap-12 md:mt-32 md:flex-row md:items-start md:justify-between"
          >
            <div className="order-2 md:order-1 md:w-1/2 md:pl-[var(--adv-wrap)]">
              <ReadMoreCircleButton
                href="/docs"
                label="Read SniperMCP Documentation"
                ringText="READ GUARDRAILS • DOCS • ROBINHOOD CHAIN • "
              />
            </div>

            <div className="relative order-1 pb-12 md:order-2 md:w-1/2 md:pb-16">
              <p className="text-[1rem] font-light leading-[1.65] text-white/75">
                Zero CLI installs, zero MCP config files, zero custody risk. Before any swap route
                is quoted, SniperMCP audits token liquidity depth, top-10 holder concentration, and
                deployed contract bytecode directly against Robinhood Chain RPC—so you move first
                without flying blind.
              </p>

              {/* Hairline-divided Natural-Language Prompt Triggers */}
              <div className="mt-10 border-t border-white/25">
                {EXAMPLE_PROMPTS.map((prompt, idx) => (
                  <Link
                    key={idx}
                    href="/terminal"
                    className="group flex items-start justify-between gap-4 border-b border-white/15 py-4 font-mono text-xs leading-relaxed text-white/75 transition-colors hover:border-white/50 hover:text-white"
                  >
                    <span>
                      <span className="mr-2 text-emerald-400">&gt;</span>
                      {prompt}
                    </span>
                    <span
                      aria-hidden="true"
                      className="flex-shrink-0 text-white/40 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
                    >
                      ↗
                    </span>
                  </Link>
                ))}
              </div>

              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 block h-px w-full bg-white/85"
              />
            </div>
          </div>
        </RevealBlock>
      </section>
    </div>
  );
}
