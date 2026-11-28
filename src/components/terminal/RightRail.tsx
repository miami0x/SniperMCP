'use client';

import { useState } from 'react';
import { ArrowUpRight, Power, Trash } from '@phosphor-icons/react';
import type { RadarPool, SniperRule } from '@/types/sniper';
import type { SavedPosition, TerminalLogEntry } from '@/components/terminal/types';
import { TelegramAlertBar } from '@/components/terminal/TelegramAlertBar';

type RightTab = 'armed' | 'positions' | 'logs';

interface RightRailProps {
  walletKey: string;
  rules: SniperRule[];
  pools: RadarPool[];
  positions: SavedPosition[];
  logs: TerminalLogEntry[];
  onToggleRule: (id: string) => void;
  onDeleteRule: (id: string) => void;
  onClosePosition: (id: string) => void;
  onCloseAllPositions: () => void;
  onClearLogs: () => void;
  onAppendLog: (category: 'ALERT', message: string) => void;
}

function countMatches(rule: SniperRule, pools: RadarPool[]) {
  return pools.filter((p) => {
    const pairOk = rule.pairAsset === 'ANY' || p.quoteToken.symbol.toUpperCase() === rule.pairAsset;
    const mcapOk = p.mcapUsd <= rule.maxMcapUsd;
    const liqOk = p.liquidityUsd >= rule.minLiquidityUsd;
    const holdOk = p.top10HoldersPct <= rule.maxTop10HoldersPct;
    return pairOk && mcapOk && liqOk && holdOk;
  }).length;
}

function getLogCategoryClass(cat: TerminalLogEntry['category']) {
  switch (cat) {
    case 'SIM':
    case 'RULE':
      return 'text-[#38bdf8]';
    case 'EXEC':
      return 'text-[#10b981]';
    case 'KILL':
    case 'ERR':
      return 'text-[#c24040]';
    default:
      return 'text-white/50';
  }
}

export function RightRail({
  walletKey,
  rules,
  pools,
  positions,
  logs,
  onToggleRule,
  onDeleteRule,
  onClosePosition,
  onCloseAllPositions,
  onClearLogs,
  onAppendLog,
}: RightRailProps) {
  const [tab, setTab] = useState<RightTab>('armed');
  const activeRulesCount = rules.filter((r) => r.active).length;

  return (
    <section className="flex h-full min-h-0 flex-col bg-[#030303]">
      {/* 3-Tab Switcher: Armed / Positions / Logs — 44px mobile tap targets */}
      <div className="grid shrink-0 grid-cols-3 divide-x divide-white/[0.08] border-b border-white/[0.08] bg-[#060606] font-mono text-[10px] uppercase tracking-[0.12em] tabular-nums">
        <button
          type="button"
          onClick={() => setTab('armed')}
          className={`min-h-[44px] py-2.5 transition-colors lg:min-h-0 ${
            tab === 'armed'
              ? 'border-b-2 border-b-[#38bdf8] bg-[#0a0a0a] text-white'
              : 'text-white/45 hover:text-white'
          }`}
        >
          Armed ({activeRulesCount})
        </button>
        <button
          type="button"
          onClick={() => setTab('positions')}
          className={`min-h-[44px] py-2.5 transition-colors lg:min-h-0 ${
            tab === 'positions'
              ? 'border-b-2 border-b-[#38bdf8] bg-[#0a0a0a] text-white'
              : 'text-white/45 hover:text-white'
          }`}
        >
          Positions ({positions.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('logs')}
          className={`min-h-[44px] py-2.5 transition-colors lg:min-h-0 ${
            tab === 'logs'
              ? 'border-b-2 border-b-[#38bdf8] bg-[#0a0a0a] text-white'
              : 'text-white/45 hover:text-white'
          }`}
        >
          Logs ({logs.length})
        </button>
      </div>

      {/* Tab Body (Independently Scrollable) */}
      <div className="flex-1 overflow-y-auto">
        {tab === 'armed' && (
          <div className="divide-y divide-white/[0.07]">
            {rules.length === 0 ? (
              <div className="px-4 py-14 text-center">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/35">
                  No armed triggers
                </p>
                <p className="mt-1.5 font-mono text-[10px] leading-relaxed text-white/30">
                  Compile a rule in the command bar and click Arm Trigger.
                </p>
              </div>
            ) : (
              rules.map((rule) => {
                const matches = countMatches(rule, pools);
                return (
                  <div
                    key={rule.id}
                    className={`p-3.5 transition-opacity ${
                      rule.active ? 'opacity-100' : 'opacity-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                              rule.active ? 'bg-[#10b981]' : 'bg-white/25'
                            }`}
                          />
                          <span className="font-editorial truncate text-[14px] font-normal text-white">
                            {rule.name}
                          </span>
                        </div>
                        <span className="mt-0.5 block font-mono text-[10px] tabular-nums text-[#10b981]">
                          {matches} live {matches === 1 ? 'match' : 'matches'}
                        </span>
                      </div>

                      {/* #c24040 Kill Switch on Active Triggers + Delete — 44px mobile tap targets */}
                      <div className="flex shrink-0 items-center gap-1.5 lg:gap-1">
                        <button
                          type="button"
                          onClick={() => onToggleRule(rule.id)}
                          title={rule.active ? 'Kill active trigger' : 'Re-arm trigger'}
                          className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded border px-2.5 py-1 font-mono text-[9px] font-medium uppercase tracking-[0.12em] transition-colors lg:min-h-0 lg:min-w-0 lg:px-2 ${
                            rule.active
                              ? 'border-[#c24040]/55 bg-[#c24040]/15 text-[#ef8a8a] hover:bg-[#c24040] hover:text-white'
                              : 'border-[#38bdf8]/45 bg-[#38bdf8]/10 text-[#38bdf8] hover:bg-[#38bdf8] hover:text-[#030303]'
                          }`}
                        >
                          <Power weight="bold" className="h-2.5 w-2.5" />
                          <span>{rule.active ? 'Kill' : 'Arm'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteRule(rule.id)}
                          title="Delete trigger"
                          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded border border-white/[0.08] bg-[#0a0a0a] text-white/40 transition-colors hover:border-[#c24040] hover:bg-[#c24040]/15 hover:text-[#c24040] lg:h-6 lg:w-6 lg:min-h-0 lg:min-w-0"
                        >
                          <Trash weight="regular" className="h-3.5 w-3.5 lg:h-3 lg:w-3" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-2.5 grid grid-cols-2 gap-px overflow-hidden rounded border border-white/[0.08] bg-white/[0.06] font-mono text-[10px] tabular-nums">
                      <div className="bg-[#0a0a0a] px-2 py-1.5">
                        <span className="text-[9px] text-white/35">PAIR </span>
                        <span className="text-[#38bdf8]">{rule.pairAsset}</span>
                      </div>
                      <div className="bg-[#0a0a0a] px-2 py-1.5">
                        <span className="text-[9px] text-white/35">CAP </span>
                        <span className="text-white/85">${Math.round(rule.maxMcapUsd / 1000)}K</span>
                      </div>
                      <div className="bg-[#0a0a0a] px-2 py-1.5">
                        <span className="text-[9px] text-white/35">SIZE </span>
                        <span className="text-white/85">{rule.buyAmountEth} ETH</span>
                      </div>
                      <div className="bg-[#0a0a0a] px-2 py-1.5">
                        <span className="text-[9px] text-white/35">TP/SL </span>
                        <span className="text-[#10b981]">{rule.takeProfitMultiplier}x</span>
                        <span className="text-white/25">/</span>
                        <span className="text-[#c24040]">−{rule.stopLossPct}%</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {tab === 'positions' && (
          <div>
            {positions.length > 0 && (
              <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#050505] px-3.5 py-2">
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/40">
                  Active Exposure
                </span>
                <button
                  type="button"
                  onClick={onCloseAllPositions}
                  className="min-h-[44px] rounded border border-[#c24040]/55 bg-[#c24040]/15 px-3 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-[#ef8a8a] transition-colors hover:bg-[#c24040] hover:text-white lg:min-h-0 lg:px-2"
                >
                  Close All
                </button>
              </div>
            )}

            <div className="divide-y divide-white/[0.07]">
              {positions.length === 0 ? (
                <div className="px-4 py-14 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-white/35">
                  No open positions
                </div>
              ) : (
                positions.map((pos) => (
                  <div
                    key={pos.id}
                    className="flex items-center justify-between gap-2 px-3.5 py-3 tabular-nums"
                  >
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-1 font-mono text-[12px]">
                        <span className="font-medium text-white">{pos.symbol}</span>
                        <span className="text-[10px] text-white/35">/{pos.quoteSymbol}</span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[10px] text-white/45">
                        <span>{pos.entryEth} ETH</span>
                        {pos.txHash && (
                          <>
                            <span className="text-white/20">·</span>
                            <a
                              href={`https://robinhoodchain.blockscout.com/tx/${pos.txHash}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-0.5 text-[#10b981] hover:underline"
                            >
                              <span>tx</span>
                              <ArrowUpRight weight="regular" className="h-2.5 w-2.5" />
                            </a>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2.5">
                      <span
                        className={`font-mono text-[11px] ${
                          pos.pnlPct >= 0 ? 'text-[#10b981]' : 'text-[#c24040]'
                        }`}
                      >
                        {pos.pnlPct >= 0 ? '+' : ''}
                        {pos.pnlPct}%
                      </span>
                      <button
                        type="button"
                        onClick={() => onClosePosition(pos.id)}
                        title="Close position"
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded border border-white/[0.1] bg-[#0a0a0a] font-mono text-sm text-white/45 transition-colors hover:border-[#c24040] hover:bg-[#c24040] hover:text-white lg:h-6 lg:w-6 lg:min-h-0 lg:min-w-0 lg:text-xs"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === 'logs' && (
          <div>
            {logs.length > 0 && (
              <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#050505] px-3.5 py-2">
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/40">
                  Telemetry Console
                </span>
                <button
                  type="button"
                  onClick={onClearLogs}
                  className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/40 transition-colors hover:text-[#c24040]"
                >
                  Clear
                </button>
              </div>
            )}

            <div className="divide-y divide-white/[0.06] font-mono text-[10px] tabular-nums">
              {logs.length === 0 ? (
                <div className="px-4 py-14 text-center uppercase tracking-[0.16em] text-white/35">
                  Awaiting execution events
                </div>
              ) : (
                logs.map((entry) => (
                  <div key={entry.id} className="space-y-1 px-3.5 py-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`font-medium uppercase tracking-[0.12em] ${getLogCategoryClass(entry.category)}`}>
                        [{entry.category}]
                      </span>
                      <span className="text-[9px] text-white/30">{entry.timestamp}</span>
                    </div>
                    <p className="leading-relaxed text-white/80">{entry.message}</p>
                    {entry.detail && (
                      <p className="leading-relaxed text-white/45">{entry.detail}</p>
                    )}
                    {entry.txHash && (
                      <a
                        href={`https://robinhoodchain.blockscout.com/tx/${entry.txHash}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 break-all text-[#10b981] hover:underline"
                      >
                        <span>
                          tx: {entry.txHash.slice(0, 12)}…{entry.txHash.slice(-8)}
                        </span>
                        <ArrowUpRight weight="regular" className="h-2.5 w-2.5 shrink-0" />
                      </a>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Compact Docked Telegram Relay (Preserves /api/alerts) */}
      <TelegramAlertBar walletKey={walletKey} onLog={onAppendLog} />
    </section>
  );
}
