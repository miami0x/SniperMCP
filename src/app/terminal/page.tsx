'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useAccount, useWriteContract } from 'wagmi';
import { parseEther } from 'viem';
import { TopBar } from '@/components/terminal/TopBar';
import { RadarPanel } from '@/components/terminal/RadarPanel';
import { CenterStream } from '@/components/terminal/CenterStream';
import { RightRail } from '@/components/terminal/RightRail';
import { BleachSplashOverlay } from '@/components/terminal/BleachSplashOverlay';
import type { RadarPool, SimulationResult, SniperRule } from '@/types/sniper';
import type {
  LogCategory,
  SavedPosition,
  StreamCard,
  TerminalLogEntry,
} from '@/components/terminal/types';

type MobileTab = 'radar' | 'stream' | 'rail';

const FEE_ROUTER_ADDRESS = (process.env.NEXT_PUBLIC_FEE_ROUTER_ADDRESS || '') as `0x${string}`;
const DEX_ROUTER_ADDRESS = (process.env.NEXT_PUBLIC_DEX_ROUTER_ADDRESS || '') as `0x${string}`;

const FEE_ROUTER_ABI = [
  {
    name: 'snipeETHForTokens',
    type: 'function',
    stateMutability: 'payable',
    inputs: [
      { name: 'dexRouter', type: 'address' },
      { name: 'tokenOut', type: 'address' },
      { name: 'amountOutMin', type: 'uint256' },
      { name: 'deadline', type: 'uint256' },
    ],
    outputs: [],
  },
] as const;

function nowTime() {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function matchPoolsForRule(
  rule: Omit<SniperRule, 'id' | 'active' | 'createdAt' | 'rawPrompt'>,
  pools: RadarPool[]
) {
  return pools.filter((p) => {
    const pairOk = rule.pairAsset === 'ANY' || p.quoteToken.symbol.toUpperCase() === rule.pairAsset;
    const mcapOk = p.mcapUsd <= rule.maxMcapUsd;
    const liqOk = p.liquidityUsd >= rule.minLiquidityUsd;
    const holdOk = p.top10HoldersPct <= rule.maxTop10HoldersPct;
    return pairOk && mcapOk && liqOk && holdOk;
  });
}

export default function TerminalPage() {
  const { address, isConnected } = useAccount();
  const { writeContractAsync, isPending: txPending } = useWriteContract();
  const walletKey = (address || 'guest').toLowerCase();

  // Preserved core trading state
  const [pools, setPools] = useState<RadarPool[]>([]);
  const [source, setSource] = useState<'live' | 'fallback'>('fallback');
  const [loading, setLoading] = useState(true);
  const [selectedPool, setSelectedPool] = useState<RadarPool | null>(null);
  const [rules, setRules] = useState<SniperRule[]>([]);
  const [positions, setPositions] = useState<SavedPosition[]>([]);
  const [mode, setMode] = useState<'paper' | 'live'>('paper');
  const [buyAmount, setBuyAmount] = useState('0.05');
  const [txError, setTxError] = useState<string | null>(null);

  // Cockpit UI state
  const [mobileTab, setMobileTab] = useState<MobileTab>('stream');
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [prompt, setPrompt] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [stream, setStream] = useState<StreamCard[]>([]);
  const [logs, setLogs] = useState<TerminalLogEntry[]>([]);

  const commandInputRef = useRef<HTMLInputElement | null>(null);
  const streamEndRef = useRef<HTMLDivElement | null>(null);

  const appendLog = useCallback(
    (category: LogCategory, message: string, detail?: string, txHash?: string | null) => {
      setLogs((prev) => [
        {
          id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: nowTime(),
          category,
          message,
          detail,
          txHash,
        },
        ...prev.slice(0, 99),
      ]);
    },
    []
  );

  // Manual radar refresh (/api/radar)
  const fetchRadar = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/radar');
      const data = await res.json();
      const nextPools: RadarPool[] = data.pools || [];
      setPools(nextPools);
      setSource(data.source === 'live' ? 'live' : 'fallback');
      setSelectedPool((prev) => prev ?? (nextPools[0] || null));
      appendLog(
        'RADAR',
        `Synced ${nextPools.length} pairs (${data.source === 'live' ? 'live RPC' : 'fallback'}).`
      );
    } finally {
      setLoading(false);
    }
  }, [appendLog]);

  // Initial radar load + 20s polling
  useEffect(() => {
    let cancelled = false;

    const loadRadar = async () => {
      try {
        const res = await fetch('/api/radar');
        const data = await res.json();
        if (cancelled) return;
        const nextPools: RadarPool[] = data.pools || [];
        setPools(nextPools);
        setSource(data.source === 'live' ? 'live' : 'fallback');
        setSelectedPool((prev) => prev ?? (nextPools[0] || null));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadRadar();
    const timer = setInterval(() => void loadRadar(), 20000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  // Load persisted rules per wallet (/api/rules)
  useEffect(() => {
    let cancelled = false;

    const loadRules = async () => {
      try {
        const res = await fetch(`/api/rules?wallet=${encodeURIComponent(walletKey)}`);
        const data = await res.json();
        if (!cancelled && Array.isArray(data.rules)) {
          setRules(data.rules);
        }
      } catch (err) {
        console.error('Failed to load rules:', err);
      }
    };

    void loadRules();
    return () => {
      cancelled = true;
    };
  }, [walletKey]);

  // Load persisted positions per wallet (/api/positions)
  useEffect(() => {
    let cancelled = false;

    const loadPositions = async () => {
      try {
        const res = await fetch(`/api/positions?wallet=${encodeURIComponent(walletKey)}`);
        const data = await res.json();
        if (!cancelled && Array.isArray(data.positions)) {
          setPositions(data.positions);
        }
      } catch (err) {
        console.error('Failed to load positions:', err);
      }
    };

    void loadPositions();
    return () => {
      cancelled = true;
    };
  }, [walletKey]);

  // Rules CRUD handlers (preserved verbatim)
  async function handleAddRule(rule: SniperRule) {
    setRules((prev) => [rule, ...prev]);
    appendLog(
      'RULE',
      `Armed "${rule.name}" (${rule.pairAsset}, ≤$${Math.round(rule.maxMcapUsd / 1000)}K, ${rule.buyAmountEth} ETH).`
    );
    try {
      await fetch('/api/rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...rule, walletAddress: walletKey }),
      });
    } catch (err) {
      console.error('Failed to save rule:', err);
    }
  }

  async function handleToggleRule(id: string) {
    const target = rules.find((r) => r.id === id);
    if (!target) return;
    const nextActive = !target.active;

    setRules((prev) => prev.map((r) => (r.id === id ? { ...r, active: nextActive } : r)));
    appendLog(
      nextActive ? 'RULE' : 'KILL',
      nextActive ? `Re-armed trigger "${target.name}".` : `Killed trigger "${target.name}".`
    );
    try {
      await fetch('/api/rules', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, active: nextActive, walletAddress: walletKey }),
      });
    } catch (err) {
      console.error('Failed to toggle rule:', err);
    }
  }

  async function handleDeleteRule(id: string) {
    const target = rules.find((r) => r.id === id);
    setRules((prev) => prev.filter((r) => r.id !== id));
    if (target) {
      appendLog('KILL', `Removed trigger "${target.name}".`);
    }
    try {
      await fetch(
        `/api/rules?id=${encodeURIComponent(id)}&wallet=${encodeURIComponent(walletKey)}`,
        { method: 'DELETE' }
      );
    } catch (err) {
      console.error('Failed to delete rule:', err);
    }
  }

  // Positions CRUD + Paper / Live contract execution (preserved verbatim)
  async function savePosition(pool: RadarPool, amountEth: number, txHash: string | null) {
    const newPos: SavedPosition = {
      id: `pos-${Date.now()}`,
      tokenAddress: pool.baseToken.address,
      symbol: pool.baseToken.symbol,
      quoteSymbol: pool.quoteToken.symbol,
      entryEth: amountEth,
      txHash,
      pnlPct: txHash ? 0 : Number((Math.random() * 24 - 4).toFixed(1)),
    };

    setPositions((prev) => [newPos, ...prev]);

    try {
      await fetch('/api/positions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newPos, walletAddress: walletKey }),
      });
    } catch (err) {
      console.error('Failed to save position:', err);
    }
  }

  async function handleClosePosition(id: string) {
    const target = positions.find((p) => p.id === id);
    setPositions((prev) => prev.filter((p) => p.id !== id));
    if (target) {
      appendLog('KILL', `Closed ${target.symbol}/${target.quoteSymbol} position.`);
    }
    try {
      await fetch(
        `/api/positions?id=${encodeURIComponent(id)}&wallet=${encodeURIComponent(walletKey)}`,
        { method: 'DELETE' }
      );
    } catch (err) {
      console.error('Failed to close position:', err);
    }
  }

  async function handleCloseAllPositions() {
    setPositions([]);
    appendLog('KILL', 'Executed Close All kill switch across open positions.');
    try {
      await fetch(`/api/positions?all=true&wallet=${encodeURIComponent(walletKey)}`, {
        method: 'DELETE',
      });
    } catch (err) {
      console.error('Failed to close all positions:', err);
    }
  }

  // Pre-flight simulation helper (/api/simulate)
  async function runSimulation(pool: RadarPool, amountEth: number): Promise<SimulationResult | null> {
    try {
      const res = await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tokenAddress: pool.baseToken.address,
          buyAmountEth: amountEth,
        }),
      });
      const data: SimulationResult = await res.json();
      appendLog(
        'SIM',
        `${pool.baseToken.symbol}/${pool.quoteToken.symbol} · Risk ${data.honeypotRisk} · ${data.estimatedGasGwei} gwei`,
        data.notes?.[0]
      );
      return data;
    } catch (err) {
      console.error('Simulation failed:', err);
      appendLog('ERR', `Simulation failed for ${pool.baseToken.symbol}.`);
      return null;
    }
  }

  async function handleSimulateCard(cardId: string, pool: RadarPool, buyAmountEth: number) {
    setTxError(null);
    setStream((prev) =>
      prev.map((c) => (c.id === cardId ? { ...c, simLoading: true, targetPool: pool } : c))
    );
    const sim = await runSimulation(pool, buyAmountEth);
    setStream((prev) =>
      prev.map((c) => (c.id === cardId ? { ...c, simLoading: false, simulation: sim } : c))
    );
  }

  async function handleArmCardRule(cardId: string) {
    const card = stream.find((c) => c.id === cardId);
    if (!card || !card.rule || card.armed) return;

    const newRule: SniperRule = {
      id: `rule-${Date.now()}`,
      rawPrompt: card.prompt,
      active: true,
      createdAt: nowTime(),
      ...card.rule,
    };

    setStream((prev) => prev.map((c) => (c.id === cardId ? { ...c, armed: true } : c)));
    await handleAddRule(newRule);
  }

  async function handleExecuteFromCard(cardId: string, pool: RadarPool, buyAmountEth: number) {
    setTxError(null);

    if (mode === 'paper') {
      await savePosition(pool, buyAmountEth, null);
      setStream((prev) =>
        prev.map((c) => (c.id === cardId ? { ...c, executedPaper: true } : c))
      );
      appendLog(
        'EXEC',
        `Paper snipe filled: ${pool.baseToken.symbol}/${pool.quoteToken.symbol} (${buyAmountEth} ETH).`
      );
      return;
    }

    if (!isConnected) {
      const msg = 'Connect your wallet first to execute live swaps.';
      setTxError(msg);
      appendLog('ERR', msg);
      return;
    }

    if (!FEE_ROUTER_ADDRESS || !DEX_ROUTER_ADDRESS) {
      const msg =
        'Set NEXT_PUBLIC_FEE_ROUTER_ADDRESS and NEXT_PUBLIC_DEX_ROUTER_ADDRESS to enable live swaps.';
      setTxError(msg);
      appendLog('ERR', msg);
      return;
    }

    try {
      const deadline = BigInt(Math.floor(Date.now() / 1000) + 300);
      const hash = await writeContractAsync({
        address: FEE_ROUTER_ADDRESS,
        abi: FEE_ROUTER_ABI,
        functionName: 'snipeETHForTokens',
        args: [
          DEX_ROUTER_ADDRESS,
          pool.baseToken.address as `0x${string}`,
          BigInt(0),
          deadline,
        ],
        value: parseEther(String(buyAmountEth || 0.05)),
      });
      await savePosition(pool, buyAmountEth, hash);
      setStream((prev) =>
        prev.map((c) => (c.id === cardId ? { ...c, executedTxHash: hash } : c))
      );
      appendLog(
        'EXEC',
        `Live snipe submitted: ${pool.baseToken.symbol}/${pool.quoteToken.symbol} (${buyAmountEth} ETH).`,
        '0.5% SniperFeeRouter fee',
        hash
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Transaction rejected';
      const clipped = msg.slice(0, 120);
      setTxError(clipped);
      appendLog('ERR', clipped);
    }
  }

  // Natural-language command bar submit (/api/parse-rule + automatic pre-flight /api/simulate)
  async function handleSubmitPrompt(overridePrompt?: string) {
    const raw = (overridePrompt ?? prompt).trim();
    if (!raw || submitting) return;

    setSubmitting(true);
    setTxError(null);
    if (!overridePrompt) setPrompt('');

    try {
      const res = await fetch('/api/parse-rule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: raw }),
      });
      const data = await res.json();
      const parsedRule = data.rule ?? null;

      const matched = parsedRule ? matchPoolsForRule(parsedRule, pools) : pools.slice(0, 4);
      // Resolve target pool: explicit ticker mention -> selectedPool -> top matched -> first pool
      const upperPrompt = raw.toUpperCase();
      const explicitPool = pools.find(
        (p) =>
          upperPrompt.includes(`$${p.baseToken.symbol.toUpperCase()}`) ||
          upperPrompt.includes(
            `${p.baseToken.symbol.toUpperCase()}/${p.quoteToken.symbol.toUpperCase()}`
          )
      );
      const targetPool = explicitPool ?? matched[0] ?? selectedPool ?? pools[0] ?? null;
      if (targetPool) setSelectedPool(targetPool);

      const lower = raw.toLowerCase();
      const isSimIntent =
        lower.includes('simulate') ||
        lower.includes('check') ||
        lower.includes('rug') ||
        lower.includes('holder');
      const isScanIntent = lower.includes('scan');

      const cardId = `card-${Date.now()}`;
      const buyEth = parsedRule?.buyAmountEth ?? (parseFloat(buyAmount) || 0.05);

      const nextCard: StreamCard = {
        id: cardId,
        timestamp: nowTime(),
        kind: isSimIntent ? 'simulation' : isScanIntent ? 'scan' : 'compile',
        prompt: raw,
        title:
          parsedRule?.name ||
          (targetPool
            ? `${targetPool.baseToken.symbol}/${targetPool.quoteToken.symbol} Pre-Flight`
            : 'Pre-Flight Analysis'),
        rule: parsedRule,
        targetPool,
        matchedPools: matched,
        simulation: null,
        simLoading: Boolean(targetPool),
        armed: false,
      };

      setStream((prev) => [...prev, nextCard]);
      setTimeout(() => streamEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 40);

      appendLog(
        isScanIntent ? 'RADAR' : 'RULE',
        `Compiled "${nextCard.title}" (${matched.length} matching pairs).`
      );

      if (targetPool) {
        const sim = await runSimulation(targetPool, buyEth);
        setStream((prev) =>
          prev.map((c) => (c.id === cardId ? { ...c, simLoading: false, simulation: sim } : c))
        );
      }
    } catch (err) {
      console.error('Failed to process command:', err);
      appendLog('ERR', 'Failed to compile command via /api/parse-rule.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleQuickSimulateSelected() {
    if (!selectedPool || submitting) return;
    const eth = parseFloat(buyAmount) || 0.05;
    await handleSubmitPrompt(
      `Simulate ${eth} ETH buy on $${selectedPool.baseToken.symbol}/${selectedPool.quoteToken.symbol} and check rug risk`
    );
  }

  // Clicking a Radar row selects the pool & pre-fills + focuses the AI command bar
  function handleRadarSelectPool(pool: RadarPool) {
    setSelectedPool(pool);
    const suggestedCapK = Math.max(50, Math.ceil((pool.mcapUsd * 1.25) / 1000));
    const suggestedHolders = Math.max(15, Math.min(40, Math.ceil(pool.top10HoldersPct + 5)));
    setPrompt(
      `Snipe $${pool.baseToken.symbol}/${pool.quoteToken.symbol} under $${suggestedCapK}K cap, top 10 <${suggestedHolders}%, buy ${buyAmount} ETH, TP 2x`
    );
    setMobileTab('stream');
    setTimeout(() => commandInputRef.current?.focus(), 40);
  }

  function handleSelectCardTargetPool(pool: RadarPool) {
    setSelectedPool(pool);
    appendLog('RADAR', `Focused target ${pool.baseToken.symbol}/${pool.quoteToken.symbol}.`);
  }

  const activeRuleCount = rules.filter((r) => r.active).length;

  return (
    <div className="font-editorial relative flex h-[100dvh] flex-col overflow-hidden bg-[#030303] text-white selection:bg-white selection:text-[#030303]">
      {/* Organic electric-blue bleach splash difference overlay */}
      <BleachSplashOverlay />

      {/* Zone 0: Slim 48px Top Telemetry Bar */}
      <TopBar
        source={source}
        poolCount={pools.length}
        leftOpen={leftOpen}
        rightOpen={rightOpen}
        onToggleLeft={() => setLeftOpen((v) => !v)}
        onToggleRight={() => setRightOpen((v) => !v)}
      />

      {/* Mobile 3-Zone Tab Bar (< lg) — 44px minimum tap targets */}
      <div className="grid shrink-0 grid-cols-3 divide-x divide-white/[0.08] border-b border-white/[0.08] bg-[#060606] font-mono text-[10px] uppercase tracking-[0.14em] tabular-nums lg:hidden">
        <button
          type="button"
          onClick={() => setMobileTab('radar')}
          className={`min-h-[44px] transition-colors ${
            mobileTab === 'radar'
              ? 'border-b-2 border-b-[#38bdf8] bg-[#0a0a0a] text-white'
              : 'text-white/45 hover:text-white'
          }`}
        >
          Radar ({pools.length})
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('stream')}
          className={`min-h-[44px] transition-colors ${
            mobileTab === 'stream'
              ? 'border-b-2 border-b-[#38bdf8] bg-[#0a0a0a] text-white'
              : 'text-white/45 hover:text-white'
          }`}
        >
          AI Sniper
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('rail')}
          className={`min-h-[44px] transition-colors ${
            mobileTab === 'rail'
              ? 'border-b-2 border-b-[#38bdf8] bg-[#0a0a0a] text-white'
              : 'text-white/45 hover:text-white'
          }`}
        >
          Desk ({activeRuleCount + positions.length})
        </button>
      </div>

      {/* 3-Zone Desktop Cockpit (Independent Rail & Stream Scrolling) */}
      <main className="flex min-h-0 flex-1 overflow-hidden">
        {/* Zone 1: Left Rail — Live Pair Radar (~280px, collapsible on desktop) */}
        <aside
          className={`${
            mobileTab === 'radar' ? 'flex w-full' : 'hidden'
          } min-h-0 flex-col border-white/[0.08] ${
            leftOpen ? 'lg:flex lg:w-[280px] lg:shrink-0 lg:border-r' : 'lg:hidden'
          }`}
        >
          <RadarPanel
            pools={pools}
            selectedPoolId={selectedPool?.id || null}
            onSelectPool={handleRadarSelectPool}
            onRefresh={fetchRadar}
            loading={loading}
          />
        </aside>

        {/* Zone 2: Center Stage — AI Sniper Stream & Sticky Command Bar */}
        <div
          className={`${
            mobileTab === 'stream' ? 'flex' : 'hidden'
          } min-h-0 min-w-0 flex-1 flex-col lg:flex`}
        >
          <CenterStream
            stream={stream}
            prompt={prompt}
            onPromptChange={setPrompt}
            onSubmitPrompt={handleSubmitPrompt}
            submitting={submitting}
            commandInputRef={commandInputRef}
            selectedPool={selectedPool}
            onSelectPoolTarget={handleSelectCardTargetPool}
            mode={mode}
            onModeChange={setMode}
            buyAmount={buyAmount}
            onBuyAmountChange={setBuyAmount}
            txPending={txPending}
            txError={txError}
            onDismissError={() => setTxError(null)}
            onSimulateCard={handleSimulateCard}
            onArmCardRule={handleArmCardRule}
            onExecuteFromCard={handleExecuteFromCard}
            onQuickSimulateSelected={handleQuickSimulateSelected}
            onClearStream={() => setStream([])}
            streamEndRef={streamEndRef}
          />
        </div>

        {/* Zone 3: Right Rail — Armed Triggers, Positions & Logs (~300px, collapsible on desktop) */}
        <aside
          className={`${
            mobileTab === 'rail' ? 'flex w-full' : 'hidden'
          } min-h-0 flex-col border-white/[0.08] ${
            rightOpen
              ? 'lg:flex lg:w-[300px] lg:shrink-0 lg:border-l xl:w-[320px]'
              : 'lg:hidden'
          }`}
        >
          <RightRail
            walletKey={walletKey}
            rules={rules}
            pools={pools}
            positions={positions}
            logs={logs}
            onToggleRule={handleToggleRule}
            onDeleteRule={handleDeleteRule}
            onClosePosition={handleClosePosition}
            onCloseAllPositions={handleCloseAllPositions}
            onClearLogs={() => setLogs([])}
            onAppendLog={(cat, msg) => appendLog(cat, msg)}
          />
        </aside>
      </main>
    </div>
  );
}
