import type { RadarPool, SimulationResult, SniperRule } from '@/types/sniper';

export interface SavedPosition {
  id: string;
  tokenAddress: string;
  symbol: string;
  quoteSymbol: string;
  entryEth: number;
  txHash?: string | null;
  pnlPct: number;
}

export type LogCategory = 'SIM' | 'RULE' | 'EXEC' | 'RADAR' | 'KILL' | 'ALERT' | 'ERR';

export interface TerminalLogEntry {
  id: string;
  timestamp: string;
  category: LogCategory;
  message: string;
  detail?: string;
  txHash?: string | null;
}

export interface StreamCard {
  id: string;
  timestamp: string;
  kind: 'compile' | 'scan' | 'simulation';
  prompt: string;
  title: string;
  rule: Omit<SniperRule, 'id' | 'active' | 'createdAt' | 'rawPrompt'> | null;
  targetPool: RadarPool | null;
  matchedPools: RadarPool[];
  simulation: SimulationResult | null;
  simLoading: boolean;
  armed: boolean;
  executedTxHash?: string | null;
  executedPaper?: boolean;
}
