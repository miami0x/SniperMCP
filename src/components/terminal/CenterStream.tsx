'use client';

import type { RefObject } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle,
  Lightning,
  ShieldCheck,
  TerminalWindow,
  Warning,
} from '@phosphor-icons/react';
import type { RadarPool } from '@/types/sniper';
import type { StreamCard } from '@/components/terminal/types';

interface CenterStreamProps {
  stream: StreamCard[];
  prompt: string;
  onPromptChange: (value: string) => void;
  onSubmitPrompt: (overridePrompt?: string) => void;
  submitting: boolean;
  commandInputRef: RefObject<HTMLInputElement | null>;
  selectedPool: RadarPool | null;
  onSelectPoolTarget: (pool: RadarPool) => void;
  mode: 'paper' | 'live';
  onModeChange: (mode: 'paper' | 'live') => void;
  buyAmount: string;
  onBuyAmountChange: (amount: string) => void;
  txPending: boolean;
  txError: string | null;
  onDismissError: () => void;
  onSimulateCard: (cardId: string, pool: RadarPool, buyAmountEth: number) => void;
  onArmCardRule: (cardId: string) => void;
  onExecuteFromCard: (cardId: string, pool: RadarPool, buyAmountEth: number) => void;
  onQuickSimulateSelected: () => void;
  onClearStream: () => void;
  streamEndRef: RefObject<HTMLDivElement | null>;
}

const TRIGGER_CHIPS = [
  'Scan new $TTEQ pairs under $100K',
  'Check top 10 holders & rug risk',
  'Simulate 0.05 ETH buy with 2x TP',
  'Snipe $NVDA pairs under $200K cap, top 10 <18%, buy 0.1 ETH, TP 3x',
];

function fmtUsd(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  return `$${n.toFixed(0)}`;
}

export function CenterStream({
  stream,
  prompt,
  onPromptChange,
  onSubmitPrompt,
  submitting,
  commandInputRef,
  selectedPool,
  onSelectPoolTarget,
  mode,
  onModeChange,
  buyAmount,
  onBuyAmountChange,
  txPending,
  txError,
  onDismissError,
  onSimulateCard,
  onArmCardRule,
  onExecuteFromCard,
  onQuickSimulateSelected,
  onClearStream,
  streamEndRef,
}: CenterStreamProps) {
  const hasCards = stream.length > 0;
  const isActive = submitting || txPending || stream.some((c) => c.simLoading);

  return (
    <section className="flex h-full min-h-0 flex-col bg-[#030303]">
      {/* Subtle Stream Sub-Header when active */}
      {hasCards && (
        <div className="relative z-10 flex shrink-0 items-center justify-between border-b border-white/[0.08] bg-[#050505]/95 px-5 py-2 backdrop-blur-sm">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">
            <TerminalWindow weight="regular" className="h-3.5 w-3.5 text-[#38bdf8]" />
            <span>Execution Stream</span>
            <span className="text-white/25">·</span>
            <span className="tabular-nums text-white/65">{stream.length} cards</span>
          </div>
          <button
            type="button"
            onClick={onClearStream}
            className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/40 transition-colors hover:text-[#c24040]"
          >
            Clear
          </button>
        </div>
      )}

      {/* Main Stage Wrapper with Living Liquid AI Core Behind Content */}
      <div className="relative min-h-0 flex-1 overflow-hidden">
        {/* Code-Animated Liquid AI Core Layer (Zero WebGL, Pure CSS + SVG Filter) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none select-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden transition-opacity duration-700 ${
            hasCards ? 'opacity-20' : isActive ? 'opacity-95' : 'opacity-80'
          }`}
        >
          {/* Subtle SVG liquid-ripple displacement filter */}
          <svg className="absolute h-0 w-0" aria-hidden="true">
            <defs>
              <filter id="ai-core-liquid" x="-5%" y="-5%" width="110%" height="110%">
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.012 0.025"
                  numOctaves="2"
                  seed="7"
                  result="noise"
                >
                  <animate
                    attributeName="baseFrequency"
                    dur={isActive ? '3.6s' : '9.5s'}
                    values="0.010 0.022;0.016 0.032;0.010 0.022"
                    repeatCount="indefinite"
                  />
                </feTurbulence>
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="noise"
                  scale={isActive ? 5.2 : 2.8}
                  xChannelSelector="R"
                  yChannelSelector="G"
                />
              </filter>
            </defs>
          </svg>

          {/* Soft Pulsing Electric-Blue Radial Aura */}
          <div
            className={`absolute h-[440px] w-[440px] rounded-full transition-all duration-500 sm:h-[560px] sm:w-[560px] ${
              isActive ? 'ai-core-glow--active' : 'ai-core-glow'
            }`}
            style={{
              background: isActive
                ? 'radial-gradient(circle, rgba(56,189,248,0.42) 0%, rgba(47,140,255,0.24) 36%, rgba(3,3,3,0) 70%)'
                : 'radial-gradient(circle, rgba(56,189,248,0.26) 0%, rgba(47,140,255,0.14) 38%, rgba(3,3,3,0) 70%)',
              filter: 'blur(42px)',
            }}
          />

          {/* Levitating + Breathing Masked Liquid Silhouette — widened soft radial falloff */}
          <div
            className={`relative flex h-[min(78vh,620px)] w-[min(78vw,560px)] items-center justify-center ${
              isActive ? 'ai-core-levitate--active' : 'ai-core-levitate'
            }`}
            style={{
              maskImage: 'radial-gradient(ellipse 48% 58% at center, black 25%, transparent 72%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 48% 58% at center, black 25%, transparent 72%)',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/terminal/ai-core.png"
              alt=""
              draggable={false}
              className="h-full w-full scale-[1.04] object-contain mix-blend-screen transition-all duration-500"
              style={{
                filter: isActive
                  ? 'url(#ai-core-liquid) contrast(1.32) brightness(0.96) saturate(1.22)'
                  : 'url(#ai-core-liquid) contrast(1.24) brightness(0.84) saturate(1.12)',
              }}
            />
          </div>
        </div>

        {/* Independently Scrollable Foreground Stream Canvas */}
        <div className="relative z-10 h-full overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
          {!hasCards ? (
            /* Minimal Editorial Empty State over Living AI Core */
            <div className="mx-auto flex min-h-full max-w-2xl flex-col items-center justify-center py-8 text-center">
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#38bdf8]/85 drop-shadow-[0_2px_12px_rgba(3,3,3,0.95)]">
                Robinhood Chain · Non-Custodial AI Sniper
              </p>

              <h1 className="font-editorial mt-4 text-[30px] font-light leading-[1.08] tracking-[-0.03em] text-white drop-shadow-[0_4px_24px_rgba(3,3,3,0.95)] sm:text-[40px]">
                Command liquidity in plain English.
              </h1>

              <p className="mt-3 max-w-md font-mono text-[11px] leading-relaxed text-white/60 drop-shadow-[0_2px_16px_rgba(3,3,3,0.95)]">
                Select a pair from the Radar rail or run a natural-language trigger to scan,
                simulate gas &amp; rug risk, and arm automated exits.
              </p>

              {/* 4 Translucent Glass One-Tap Natural-Language Trigger Chips */}
              <div className="mt-8 grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
                {TRIGGER_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    disabled={submitting}
                    onClick={() => onSubmitPrompt(chip)}
                    className="group flex min-h-[44px] items-center justify-between gap-3 rounded-md border border-white/[0.08] bg-white/[0.03] px-3.5 py-3 text-left backdrop-blur-md transition-all duration-200 hover:border-sky-400/40 hover:bg-white/[0.06] hover:shadow-[0_0_24px_rgba(56,189,248,0.12)] disabled:opacity-40"
                  >
                    <span className="font-mono text-[11px] leading-snug text-white/85 transition-colors group-hover:text-white">
                      {chip}
                    </span>
                    <ArrowRight
                      weight="regular"
                      className="h-3.5 w-3.5 shrink-0 text-white/35 transition-all group-hover:translate-x-0.5 group-hover:text-sky-400"
                    />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Structured Pre-Flight Execution Cards */
            <div className="mx-auto max-w-3xl space-y-5">
              {stream.map((card) => {
                const target = card.targetPool;
                const rule = card.rule;
                const effectiveBuyEth = rule?.buyAmountEth ?? (parseFloat(buyAmount) || 0.05);
                const pairLabel = target
                  ? `${target.baseToken.symbol}/${target.quoteToken.symbol}`
                  : rule
                    ? `$${rule.pairAsset}`
                    : 'ALL PAIRS';
                const capLabel = target
                  ? fmtUsd(target.mcapUsd)
                  : rule
                    ? `≤ ${fmtUsd(rule.maxMcapUsd)}`
                    : '—';
                const holderLabel = target
                  ? `Top 10 · ${target.top10HoldersPct}%`
                  : rule
                    ? `Top 10 ≤ ${rule.maxTop10HoldersPct}%`
                    : '—';
                const gasLabel = card.simulation
                  ? `${card.simulation.estimatedGasGwei} gwei`
                  : card.simLoading
                    ? 'Checking…'
                    : 'Pending sim';
                const tpSlLabel = rule
                  ? `${rule.takeProfitMultiplier}x / −${rule.stopLossPct}%`
                  : '2x / −20%';

                const riskBadgeClass = card.simulation
                  ? card.simulation.safe
                    ? 'border-[#10b981]/35 bg-[#10b981]/10 text-[#10b981]'
                    : 'border-[#c24040]/50 bg-[#c24040]/15 text-[#f08b8b]'
                  : 'border-white/[0.1] bg-white/[0.03] text-white/55';

                return (
                  <div key={card.id} className="space-y-2">
                    {/* Compact Command Echo */}
                    <div className="flex items-center justify-between gap-3 px-1 font-mono text-[11px]">
                      <div className="flex min-w-0 items-center gap-2 text-white/70">
                        <span className="text-[#38bdf8]">&gt;</span>
                        <span className="truncate">{card.prompt}</span>
                      </div>
                      <span className="shrink-0 text-[10px] tabular-nums text-white/35">
                        {card.timestamp}
                      </span>
                    </div>

                    {/* Pre-Flight Card */}
                    <article className="overflow-hidden rounded-md border border-white/[0.09] bg-[#0a0a0a]/90 backdrop-blur-md">
                      {/* Card Header */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <span className="rounded border border-[#38bdf8]/25 bg-[#38bdf8]/[0.08] px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#38bdf8]">
                            {card.kind === 'simulation'
                              ? 'Pre-Flight Sim'
                              : card.kind === 'scan'
                                ? 'Radar Scan'
                                : 'Pre-Flight Rule'}
                          </span>
                          <h3 className="font-editorial text-[16px] font-normal tracking-[-0.02em] text-white">
                            {card.title}
                          </h3>
                        </div>

                        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em]">
                          {card.simulation && (
                            <span
                              className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 ${riskBadgeClass}`}
                            >
                              {card.simulation.safe ? (
                                <ShieldCheck weight="regular" className="h-3 w-3" />
                              ) : (
                                <Warning weight="regular" className="h-3 w-3" />
                              )}
                              Risk {card.simulation.honeypotRisk}
                            </span>
                          )}
                          {target && (
                            <a
                              href={target.dexUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-0.5 text-white/40 transition-colors hover:text-[#38bdf8]"
                            >
                              <span>Chart</span>
                              <ArrowUpRight weight="regular" className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Structured 5-Metric Pre-Flight Strip */}
                      <div className="grid grid-cols-2 divide-y divide-white/[0.06] border-b border-white/[0.08] bg-[#060606]/90 font-mono tabular-nums sm:grid-cols-5 sm:divide-x sm:divide-y-0">
                        <div className="px-3.5 py-2.5">
                          <span className="block text-[9px] uppercase tracking-[0.14em] text-white/35">
                            Target Pair
                          </span>
                          <span className="mt-0.5 block truncate text-[12px] text-white">
                            {pairLabel}
                          </span>
                        </div>
                        <div className="px-3.5 py-2.5">
                          <span className="block text-[9px] uppercase tracking-[0.14em] text-white/35">
                            Cap
                          </span>
                          <span className="mt-0.5 block text-[12px] text-white/90">{capLabel}</span>
                        </div>
                        <div className="px-3.5 py-2.5">
                          <span className="block text-[9px] uppercase tracking-[0.14em] text-white/35">
                            Holder Dist.
                          </span>
                          <span
                            className={`mt-0.5 block text-[12px] ${
                              target && target.top10HoldersPct > 25
                                ? 'text-[#c24040]'
                                : 'text-white/90'
                            }`}
                          >
                            {holderLabel}
                          </span>
                        </div>
                        <div className="px-3.5 py-2.5">
                          <span className="block text-[9px] uppercase tracking-[0.14em] text-white/35">
                            Est. Gas
                          </span>
                          <span className="mt-0.5 block text-[12px] text-[#38bdf8]">{gasLabel}</span>
                        </div>
                        <div className="col-span-2 px-3.5 py-2.5 sm:col-span-1">
                          <span className="block text-[9px] uppercase tracking-[0.14em] text-white/35">
                            Auto-TP / SL
                          </span>
                          <span className="mt-0.5 block text-[12px] text-white/90">{tpSlLabel}</span>
                        </div>
                      </div>

                      {/* Matched Radar Pools */}
                      {card.matchedPools.length > 0 && (
                        <div className="border-b border-white/[0.08] px-4 py-3">
                          <div className="mb-2 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
                            <span>Matching Live Pairs ({card.matchedPools.length})</span>
                            <span>Click to target</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {card.matchedPools.slice(0, 5).map((p) => {
                              const isCardTarget = target?.id === p.id;
                              return (
                                <button
                                  key={p.id}
                                  type="button"
                                  onClick={() => onSelectPoolTarget(p)}
                                  className={`inline-flex items-center gap-1.5 rounded border px-2 py-1 font-mono text-[10px] tabular-nums transition-colors ${
                                    isCardTarget
                                      ? 'border-[#38bdf8]/55 bg-[#38bdf8]/12 text-[#38bdf8]'
                                      : 'border-white/[0.08] bg-[#050505] text-white/70 hover:border-[#38bdf8]/35 hover:text-white'
                                  }`}
                                >
                                  <span>
                                    {p.baseToken.symbol}/{p.quoteToken.symbol}
                                  </span>
                                  <span className="text-white/35">{fmtUsd(p.mcapUsd)}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Simulation Notes */}
                      {card.simulation && (
                        <div className="border-b border-white/[0.08] px-4 py-3">
                          <ul className="space-y-1 font-mono text-[11px] text-white/65">
                            {card.simulation.notes.map((note, idx) => (
                              <li key={idx} className="leading-relaxed">
                                <span className="text-white/25">— </span>
                                {note}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Card Action Bar */}
                      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#070707]/95 px-4 py-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          {target && (
                            <button
                              type="button"
                              disabled={card.simLoading}
                              onClick={() => onSimulateCard(card.id, target, effectiveBuyEth)}
                              className="min-h-[44px] rounded border border-[#38bdf8]/45 bg-[#38bdf8]/10 px-3 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#38bdf8] transition-colors hover:bg-[#38bdf8] hover:text-[#030303] disabled:opacity-40 sm:min-h-0"
                            >
                              {card.simLoading ? 'Simulating…' : 'Simulate'}
                            </button>
                          )}

                          {rule && (
                            <button
                              type="button"
                              disabled={card.armed}
                              onClick={() => onArmCardRule(card.id)}
                              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded border px-3 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] transition-colors sm:min-h-0 ${
                                card.armed
                                  ? 'border-[#10b981]/35 bg-[#10b981]/10 text-[#10b981]'
                                  : 'border-white/15 bg-[#0f0f0f] text-white hover:border-[#38bdf8]/60 hover:bg-[#38bdf8]/15 hover:text-[#38bdf8]'
                              }`}
                            >
                              {card.armed ? (
                                <>
                                  <CheckCircle weight="regular" className="h-3.5 w-3.5" />
                                  <span>Trigger Armed</span>
                                </>
                              ) : (
                                <>
                                  <Lightning weight="regular" className="h-3.5 w-3.5" />
                                  <span>Arm Trigger</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>

                        {target && (
                          <button
                            type="button"
                            disabled={txPending}
                            onClick={() => onExecuteFromCard(card.id, target, effectiveBuyEth)}
                            className={`min-h-[44px] rounded px-3.5 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] transition-colors duration-200 disabled:opacity-45 sm:min-h-0 ${
                              mode === 'live'
                                ? 'bg-[#10b981] text-[#030303] hover:bg-[#c24040] hover:text-white'
                                : 'bg-white text-[#030303] hover:bg-[#c24040] hover:text-white'
                            }`}
                          >
                            {txPending
                              ? 'Confirm in Wallet…'
                              : card.executedTxHash
                                ? 'Executed On-Chain ✓'
                                : card.executedPaper
                                  ? 'Paper Filled ✓'
                                  : mode === 'live'
                                    ? `Live Snipe (${effectiveBuyEth} ETH)`
                                    : `Paper Snipe (${effectiveBuyEth} ETH)`}
                          </button>
                        )}
                      </div>
                    </article>
                  </div>
                );
              })}
              <div ref={streamEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* Sticky Bottom Raycast-Style Command Bar */}
      <div className="relative z-10 shrink-0 border-t border-white/[0.08] bg-[#030303] px-3 py-3 sm:px-6 sm:py-3.5">
        <div className="mx-auto max-w-3xl">
          {txError && (
            <div className="mb-2.5 flex items-center justify-between gap-2 rounded border border-[#c24040]/50 bg-[#c24040]/12 px-3 py-2 font-mono text-[11px] text-[#f2a4a4]">
              <div className="flex items-center gap-2">
                <Warning weight="regular" className="h-3.5 w-3.5 shrink-0 text-[#c24040]" />
                <span>{txError}</span>
              </div>
              <button
                type="button"
                onClick={onDismissError}
                className="text-white/50 hover:text-white"
              >
                ×
              </button>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSubmitPrompt();
            }}
            className="overflow-hidden rounded-lg border border-white/[0.11] bg-[#0a0a0a] shadow-[0_14px_44px_rgba(0,0,0,0.7)] transition-all duration-200 focus-within:border-[#38bdf8]/60 focus-within:shadow-[0_0_0_1px_rgba(56,189,248,0.22),0_16px_48px_rgba(0,0,0,0.75)]"
          >
            {/* Command Input Line — text-base (16px) on mobile prevents iOS Safari auto-zoom */}
            <div className="flex items-center gap-2.5 px-3.5 py-2.5">
              <span className="font-mono text-sm font-medium text-[#38bdf8]">&gt;</span>
              <input
                ref={commandInputRef}
                type="text"
                value={prompt}
                onChange={(e) => onPromptChange(e.target.value)}
                placeholder="Snipe new $TTEQ pairs under $100K cap, buy 0.05 ETH, TP 2x..."
                className="min-w-0 flex-1 bg-transparent font-mono text-base text-white placeholder-white/30 focus:outline-none sm:text-[13px]"
              />
              {selectedPool && (
                <button
                  type="button"
                  onClick={onQuickSimulateSelected}
                  title="Simulate selected pair immediately"
                  className="hidden shrink-0 rounded border border-white/[0.08] bg-[#050505] px-2 py-1 font-mono text-[10px] text-white/55 transition-colors hover:border-[#38bdf8]/50 hover:text-[#38bdf8] sm:inline-flex"
                >
                  Sim {selectedPool.baseToken.symbol}
                </button>
              )}
            </div>

            {/* Bottom Utility Strip: Target + ETH Size + Simulate/Live Toggle + Primary Execute */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] bg-[#070707] px-3 py-2">
              <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] tabular-nums">
                {selectedPool && (
                  <span className="rounded border border-white/[0.08] bg-[#030303] px-2 py-0.5 text-white/75">
                    {selectedPool.baseToken.symbol}
                    <span className="text-white/35">/{selectedPool.quoteToken.symbol}</span>
                  </span>
                )}

                <div className="flex items-center gap-1">
                  {['0.01', '0.05', '0.1', '0.25'].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => onBuyAmountChange(amt)}
                      className={`min-h-[44px] min-w-[44px] rounded border px-2 py-0.5 transition-colors sm:min-h-0 sm:min-w-0 sm:px-1.5 ${
                        buyAmount === amt
                          ? 'border-[#38bdf8]/50 bg-[#38bdf8]/12 text-[#38bdf8]'
                          : 'border-white/[0.06] text-white/40 hover:border-[#38bdf8]/35 hover:text-white'
                      }`}
                    >
                      {amt}
                    </button>
                  ))}
                  <span className="pl-0.5 text-[9px] text-white/35">ETH</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Simulate (Paper) / Live Mode Toggle */}
                <div className="flex rounded border border-white/[0.1] bg-[#030303] p-0.5 font-mono text-[10px] uppercase tracking-[0.12em]">
                  <button
                    type="button"
                    onClick={() => onModeChange('paper')}
                    className={`min-h-[44px] rounded-sm px-3 py-0.5 transition-colors sm:min-h-0 sm:px-2.5 ${
                      mode === 'paper'
                        ? 'bg-[#38bdf8] font-medium text-[#030303]'
                        : 'text-white/45 hover:text-white'
                    }`}
                  >
                    Simulate
                  </button>
                  <button
                    type="button"
                    onClick={() => onModeChange('live')}
                    className={`inline-flex min-h-[44px] items-center gap-1 rounded-sm px-3 py-0.5 transition-colors sm:min-h-0 sm:px-2.5 ${
                      mode === 'live'
                        ? 'bg-[#10b981] font-medium text-[#030303]'
                        : 'text-white/45 hover:text-white'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        mode === 'live' ? 'bg-[#030303]' : 'bg-[#10b981]'
                      }`}
                    />
                    Live
                  </button>
                </div>

                {/* Primary Execute CTA — strictly #c24040 on hover */}
                <button
                  type="submit"
                  disabled={submitting || !prompt.trim()}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded bg-white px-4 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#030303] transition-colors duration-200 hover:bg-[#c24040] hover:text-white disabled:cursor-not-allowed disabled:opacity-35 sm:min-h-0 sm:px-3.5"
                >
                  <span>{submitting ? 'Running…' : 'Execute'}</span>
                  <ArrowRight weight="bold" className="h-3 w-3" />
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
