'use client';

import Link from 'next/link';
import { useAccount, useBalance, useConnect, useDisconnect } from 'wagmi';
import { injected } from 'wagmi/connectors';
import { formatUnits } from 'viem';
import {
  Wallet,
  SignOut,
  SidebarSimple,
  Broadcast,
} from '@phosphor-icons/react';

interface TopBarProps {
  source: 'live' | 'fallback';
  poolCount: number;
  leftOpen: boolean;
  rightOpen: boolean;
  onToggleLeft: () => void;
  onToggleRight: () => void;
}

export function TopBar({
  source,
  poolCount,
  leftOpen,
  rightOpen,
  onToggleLeft,
  onToggleRight,
}: TopBarProps) {
  const { address, isConnected } = useAccount();
  const { data: balanceData } = useBalance({ address });
  const { connect } = useConnect();
  const { disconnect } = useDisconnect();

  const ethBalance = balanceData
    ? Number(formatUnits(balanceData.value, balanceData.decimals)).toFixed(4)
    : '0.0000';

  return (
    <header className="relative z-20 flex h-12 shrink-0 items-center justify-between border-b border-white/[0.08] bg-[#030303] px-3 sm:px-4">
      {/* Left: Rail Toggle + Wordmark + Robinhood Chain Live Pulse + RPC Status */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleLeft}
          title={leftOpen ? 'Collapse Radar Rail' : 'Expand Radar Rail'}
          className={`hidden h-7 w-7 items-center justify-center rounded border transition-colors lg:inline-flex ${
            leftOpen
              ? 'border-white/[0.08] bg-[#0a0a0a] text-white/65 hover:border-[#38bdf8]/50 hover:text-[#38bdf8]'
              : 'border-[#38bdf8]/45 bg-[#38bdf8]/10 text-[#38bdf8] hover:border-[#38bdf8] hover:bg-[#38bdf8]/20'
          }`}
        >
          <SidebarSimple weight="regular" className="h-3.5 w-3.5" />
        </button>

        <Link
          href="/"
          className="font-editorial group inline-flex items-baseline gap-0.5 text-[17px] font-normal tracking-[-0.03em] text-white transition-colors duration-200 hover:text-[#38bdf8]"
        >
          <span>SniperMCP</span>
          <sup className="text-[9px] font-light text-white/45 transition-colors group-hover:text-[#38bdf8]">
            ®
          </sup>
        </Link>

        <span className="hidden h-3.5 w-px bg-white/[0.1] sm:block" aria-hidden="true" />

        {/* Live Robinhood Chain Emerald Pulse + RPC Indicator */}
        <div className="hidden items-center gap-2 sm:flex">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#10b981] opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#10b981]" />
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/80">
            Robinhood Chain
          </span>
          <span className="rounded border border-white/[0.08] bg-[#0a0a0a] px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] tabular-nums text-white/45">
            4663 · {source === 'live' ? 'RPC LIVE' : 'RPC FALLBACK'}
          </span>
        </div>
      </div>

      {/* Right: Free Reads Badge + Subtle Links + Wallet Pill + Right Rail Toggle */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        <div className="hidden items-center gap-1.5 rounded border border-white/[0.08] bg-[#0a0a0a] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] tabular-nums text-white/60 md:flex">
          <Broadcast weight="regular" className="h-3 w-3 text-[#38bdf8]" />
          <span>Free Reads</span>
          <span className="text-white/20">/</span>
          <span className="text-white/85">Radar · {poolCount}</span>
        </div>

        <nav className="hidden items-center gap-3 font-mono text-[10px] uppercase tracking-[0.14em] text-white/45 xl:flex">
          <Link href="/" className="transition-colors hover:text-[#38bdf8]">
            Home
          </Link>
          <Link href="/docs" className="transition-colors hover:text-[#38bdf8]">
            Docs
          </Link>
        </nav>

        <span className="hidden h-3.5 w-px bg-white/[0.1] xl:block" aria-hidden="true" />

        {isConnected && address ? (
          <button
            type="button"
            onClick={() => disconnect()}
            title="Disconnect wallet"
            className="group flex min-h-[40px] items-center gap-2 rounded border border-white/[0.12] bg-[#0a0a0a] px-2.5 py-1 font-mono text-[11px] tabular-nums text-white transition-colors duration-200 hover:border-[#c24040] hover:bg-[#c24040]/15 sm:min-h-0"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#10b981] transition-colors group-hover:bg-[#c24040]" />
            <span className="hidden text-white/60 sm:inline">{ethBalance} ETH</span>
            <span className="hidden text-white/20 sm:inline">|</span>
            <span>
              {address.slice(0, 6)}…{address.slice(-4)}
            </span>
            <SignOut
              weight="regular"
              className="h-3 w-3 text-white/45 transition-colors group-hover:text-[#c24040]"
            />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => connect({ connector: injected() })}
            className="flex min-h-[40px] items-center gap-1.5 rounded bg-white px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#030303] transition-colors duration-200 hover:bg-[#c24040] hover:text-white sm:min-h-0"
          >
            <Wallet weight="regular" className="h-3.5 w-3.5" />
            <span>Connect</span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleRight}
          title={rightOpen ? 'Collapse Execution Rail' : 'Expand Execution Rail'}
          className={`hidden h-7 w-7 items-center justify-center rounded border transition-colors lg:inline-flex ${
            rightOpen
              ? 'border-white/[0.08] bg-[#0a0a0a] text-white/65 hover:border-[#38bdf8]/50 hover:text-[#38bdf8]'
              : 'border-[#38bdf8]/45 bg-[#38bdf8]/10 text-[#38bdf8] hover:border-[#38bdf8] hover:bg-[#38bdf8]/20'
          }`}
        >
          <SidebarSimple weight="regular" className="h-3.5 w-3.5 rotate-180" />
        </button>
      </div>
    </header>
  );
}
