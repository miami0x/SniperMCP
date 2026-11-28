'use client';

import { useState, useMemo } from 'react';
import { ArrowsClockwise, ArrowUpRight } from '@phosphor-icons/react';
import type { RadarPool } from '@/types/sniper';

interface RadarPanelProps {
  pools: RadarPool[];
  selectedPoolId: string | null;
  onSelectPool: (pool: RadarPool) => void;
  onRefresh: () => void;
  loading: boolean;
}

const FILTERS = ['All', 'New', '<$100K', 'Safe'] as const;
type FilterKey = (typeof FILTERS)[number];

function fmtUsd(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  return `$${n.toFixed(0)}`;
}

function getSafetyDotClass(score: number) {
  if (score >= 75) return 'bg-[#10b981] shadow-[0_0_6px_rgba(16,185,129,0.7)]';
  if (score >= 50) return 'bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.65)]';
  return 'bg-[#c24040] shadow-[0_0_6px_rgba(194,64,64,0.75)]';
}

export function RadarPanel({
  pools,
  selectedPoolId,
  onSelectPool,
  onRefresh,
  loading,
}: RadarPanelProps) {
  const [filter, setFilter] = useState<FilterKey>('All');

  const filtered = useMemo(() => {
    if (filter === 'All') return pools;
    if (filter === 'New') {
      const fresh = pools.filter((p) => p.ageMinutes <= 360);
      const base = fresh.length > 0 ? fresh : pools;
      return [...base].sort((a, b) => a.ageMinutes - b.ageMinutes);
    }
    if (filter === '<$100K') return pools.filter((p) => p.mcapUsd <= 100_000);
    return pools.filter((p) => p.safetyScore >= 75);
  }, [pools, filter]);

  return (
    <section className="flex h-full min-h-0 flex-col bg-[#030303]">
      {/* Compact Rail Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-white/[0.08] px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <h2 className="font-editorial text-[13px] font-medium tracking-[-0.01em] text-white">
            Pair Radar
          </h2>
          <span className="font-mono text-[10px] tabular-nums text-white/35">
            {filtered.length}
          </span>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          title="Refresh radar feed"
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded border border-white/[0.08] bg-[#0a0a0a] text-white/55 transition-colors hover:border-[#38bdf8]/55 hover:text-[#38bdf8] disabled:opacity-45 lg:h-6 lg:w-6 lg:min-h-0 lg:min-w-0"
        >
          <ArrowsClockwise
            weight="regular"
            className={`h-3.5 w-3.5 lg:h-3 lg:w-3 ${loading ? 'animate-spin text-[#38bdf8]' : ''}`}
          />
        </button>
      </div>

      {/* Compact Filter Pills — 44px mobile tap targets */}
      <div className="flex shrink-0 items-center gap-1 border-b border-white/[0.08] bg-[#060606] px-3 py-2">
        {FILTERS.map((f) => {
          const active = filter === f;
          return (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`min-h-[44px] flex-1 rounded border px-2 py-0.5 font-mono text-[10px] transition-colors lg:min-h-0 lg:flex-none ${
                active
                  ? 'border-[#38bdf8]/55 bg-[#38bdf8]/12 text-[#38bdf8]'
                  : 'border-white/[0.06] bg-transparent text-white/45 hover:border-[#38bdf8]/30 hover:text-white'
              }`}
            >
              {f}
            </button>
          );
        })}
      </div>

      {/* Dense Tabular Pool Rows */}
      <div className="flex-1 divide-y divide-white/[0.06] overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="px-4 py-12 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-white/35">
            {loading ? 'Scanning Robinhood Chain…' : 'No pairs match filter'}
          </div>
        ) : (
          filtered.map((pool) => {
            const isSelected = pool.id === selectedPoolId;
            return (
              <div
                key={pool.id}
                onClick={() => onSelectPool(pool)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectPool(pool);
                  }
                }}
                className={`group cursor-pointer border-l-2 px-3.5 py-2.5 transition-colors ${
                  isSelected
                    ? 'border-l-[#38bdf8] bg-[#0a0f18]'
                    : 'border-l-transparent hover:bg-[#080a0f]'
                }`}
              >
                {/* Row 1: Safety dot + Ticker + 1h Delta */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${getSafetyDotClass(pool.safetyScore)}`}
                      title={`Safety score ${pool.safetyScore}/100`}
                    />
                    <span className="truncate font-mono text-[12px] font-medium text-white">
                      {pool.baseToken.symbol}
                    </span>
                    <span className="shrink-0 font-mono text-[10px] text-white/35">
                      /{pool.quoteToken.symbol}
                    </span>
                    {pool.isStockPaired && (
                      <span className="shrink-0 rounded border border-[#38bdf8]/35 bg-[#38bdf8]/10 px-1 py-px font-mono text-[8px] uppercase tracking-[0.08em] text-[#38bdf8]">
                        STK
                      </span>
                    )}
                  </div>

                  <span
                    className={`shrink-0 font-mono text-[10px] tabular-nums ${
                      pool.priceChange1h >= 0 ? 'text-[#10b981]' : 'text-[#c24040]'
                    }`}
                  >
                    {pool.priceChange1h >= 0 ? '+' : ''}
                    {pool.priceChange1h.toFixed(1)}%
                  </span>
                </div>

                {/* Row 2: Dense Tabular Telemetry */}
                <div className="mt-1.5 grid grid-cols-3 gap-1 font-mono text-[10px] tabular-nums">
                  <div>
                    <span className="text-[9px] text-white/30">MC </span>
                    <span className="text-white/80">{fmtUsd(pool.mcapUsd)}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-white/30">LQ </span>
                    <span className="text-white/75">{fmtUsd(pool.liquidityUsd)}</span>
                  </div>
                  <div className="flex items-center justify-end gap-1.5">
                    <span
                      className={
                        pool.top10HoldersPct > 25 ? 'text-[#c24040]' : 'text-white/50'
                      }
                      title="Top 10 holder concentration"
                    >
                      T10 {pool.top10HoldersPct}%
                    </span>
                    <a
                      href={pool.dexUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      title="Open chart"
                      className="text-white/30 opacity-0 transition-opacity hover:text-[#38bdf8] group-hover:opacity-100"
                    >
                      <ArrowUpRight weight="regular" className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
