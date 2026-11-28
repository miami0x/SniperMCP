'use client';

import { MarqueeHeader, ReadMoreCircleButton, RevealBlock } from './AdvancedPrimitives';

interface LedgerGroup {
  title: string;
  total: string;
  rows: { label: string; value: string }[];
}

const SPEC_GROUPS: LedgerGroup[] = [
  {
    title: 'Free Intelligence',
    total: '00',
    rows: [
      { label: 'Live Robinhood Radar Scans', value: 'FREE' },
      { label: 'Natural-Language Rule Compiler', value: 'FREE' },
      { label: 'Pre-Flight Bytecode & Gas Sims', value: 'FREE' },
      { label: 'Local CLI / MCP Config Files', value: '00' },
      { label: 'Monthly Subscription', value: '$00' },
    ],
  },
  {
    title: 'Execution Engine',
    total: '4663',
    rows: [
      { label: 'Robinhood Chain Mainnet', value: '4663' },
      { label: 'Robinhood Chain Testnet', value: '46630' },
      { label: 'Auto-TP / Auto-SL Watch', value: '24/7' },
      { label: 'SniperFeeRouter Swap Fee', value: '0.5%' },
      { label: 'Server-Side Key Custody', value: '00' },
    ],
  },
  {
    title: 'Stock-Paired Coverage',
    total: '12',
    rows: [
      { label: 'Primary Equity Liquidity Pairs', value: '$TTEQ · $NVDA · $META · $TSLA' },
      { label: 'Extended Stock & WETH Pairs', value: '$AAPL · $SPY · $AMD · $MSFT · WETH' },
      { label: 'Indexed Venues & Launchpads', value: '12' },
      { label: 'Pre-Sign Simulation Gate', value: '100%' },
    ],
  },
];

/**
 * Replaces reference-ui/advanced.team's .home-awards + .awards-summary tabular ledger.
 */
export function SpecsLedger() {
  return (
    <section id="pricing" className="overflow-x-clip bg-transparent pt-20 text-white md:pt-32">
      {/* Giant Looping Marquee Header (mirrors "Awards — Recognition") */}
      <MarqueeHeader
        items={['Architecture', 'Execution', 'Architecture', 'Execution']}
        slow
      />

      <div className="adv-wrap-1 mt-16 md:mt-28">
        <RevealBlock>
          <h2
            data-adv-reveal
            className="w-full text-[clamp(1.85rem,3.6vw,3.375rem)] font-normal leading-[1.06] tracking-[-0.02em] text-white md:w-[87.5%]"
          >
            Zero subscriptions, transparent execution. Built from the ground up for Robinhood
            Chain&apos;s stock-paired liquidity with every swap simulated before you sign.
          </h2>

          <div className="mt-16 flex flex-col gap-14 md:mt-28 md:flex-row md:items-start md:justify-between">
            {/* Left Circular CTA */}
            <div
              data-adv-reveal
              className="order-2 md:order-1 md:w-1/2 md:pl-[var(--adv-wrap)]"
            >
              <ReadMoreCircleButton
                href="/docs"
                label="View Network & Fee Specifications"
                ringText="NETWORK SPECS • CHAIN 4663 • ZERO SUBSCRIPTION • "
              />
            </div>

            {/* Right Editorial Intro + Exact .awards-summary Tabular Numeric Rows */}
            <div className="order-1 md:order-2 md:w-1/2">
              <p
                data-adv-reveal
                className="text-[1rem] font-light leading-[1.65] text-white/75"
              >
                Transparency is the baseline of self-custodial execution. Radar feeds, rule
                compilation, and pre-flight bytecode checks cost nothing—on-chain swaps route
                through the SniperMCP FeeRouter at a flat 0.5% fee displayed upfront before your
                wallet signs.
              </p>

              <div className="mt-14 space-y-12 md:mt-20 md:space-y-16">
                {SPEC_GROUPS.map((group) => (
                  <div key={group.title} data-adv-reveal>
                    {/* .awards-summary-item__head */}
                    <div className="relative flex items-baseline justify-between gap-4 pb-5">
                      <span className="truncate text-[1.5rem] font-normal leading-none tracking-[-0.015em] text-white">
                        {group.title}
                      </span>
                      <span className="flex-shrink-0 font-mono text-[1.5rem] font-normal leading-none tabular-nums text-white">
                        {group.total}
                      </span>
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0 left-0 block h-px w-full bg-white/85"
                      />
                    </div>

                    {/* .awards-summary-item__content — stacks cleanly on small screens */}
                    <div className="pt-4 text-[0.95rem] font-light leading-[1.7] text-white/80 sm:leading-[2.15]">
                      {group.rows.map((row) => (
                        <div
                          key={row.label}
                          className="flex flex-col gap-0.5 border-b border-white/[0.06] py-2.5 last:border-b-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6 sm:py-0.5"
                        >
                          <span className="text-white/75">{row.label}</span>
                          <span className="font-mono text-xs tabular-nums text-white sm:flex-shrink-0 sm:text-right sm:text-sm">
                            {row.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </RevealBlock>
      </div>
    </section>
  );
}
