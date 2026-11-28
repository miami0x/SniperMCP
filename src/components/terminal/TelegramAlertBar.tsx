'use client';

import { useCallback, useEffect, useState } from 'react';
import { ArrowUpRight, Copy, Check } from '@phosphor-icons/react';

interface TelegramAlertBarProps {
  walletKey: string;
  onLog?: (category: 'ALERT', message: string) => void;
}

const BOT_USERNAME = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME || 'SniperMCP_bot';

export function TelegramAlertBar({ walletKey, onLog }: TelegramAlertBarProps) {
  const isGuest = walletKey === 'guest';
  const [connected, setConnected] = useState(false);
  const [username, setUsername] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ text: string; ok: boolean } | null>(null);

  const isLinked = !isGuest && connected;
  const linkedUsername = isGuest ? null : username;

  const checkAlertStatus = useCallback(async () => {
    if (isGuest) return;
    try {
      const res = await fetch(`/api/alerts?wallet=${encodeURIComponent(walletKey)}`, {
        cache: 'no-store',
      });
      if (!res.ok) return;
      const data = await res.json();
      setConnected(Boolean(data.connected));
      setUsername(data.username || null);
    } catch {
      // Ignore transient network errors during background polling
    }
  }, [walletKey, isGuest]);

  useEffect(() => {
    if (isGuest) return;
    let cancelled = false;

    const runCheck = async () => {
      try {
        const res = await fetch(`/api/alerts?wallet=${encodeURIComponent(walletKey)}`, {
          cache: 'no-store',
        });
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (cancelled) return;
        setConnected(Boolean(data.connected));
        setUsername(data.username || null);
      } catch {
        // Ignore transient network errors
      }
    };

    void runCheck();

    if (connected) {
      return () => {
        cancelled = true;
      };
    }

    const interval = setInterval(() => void runCheck(), 3000);
    const onFocus = () => void runCheck();
    window.addEventListener('focus', onFocus);

    return () => {
      cancelled = true;
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
    };
  }, [walletKey, isGuest, connected]);

  async function handleTestAlert() {
    if (isGuest) return;
    setTesting(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'notify',
          walletAddress: walletKey,
          title: 'SniperMCP Alert Active',
          message: 'You are all set to receive real-time Robinhood Chain pool triggers.',
        }),
      });
      const ok = res.ok;
      setStatusMsg(ok ? { text: 'Sent', ok: true } : { text: 'Link first', ok: false });
      onLog?.('ALERT', ok ? 'Telegram test notification dispatched.' : 'Telegram test failed — link bot first.');
    } finally {
      setTesting(false);
    }
  }

  async function handleCopyWallet() {
    if (isGuest) return;
    await navigator.clipboard.writeText(walletKey);
    setCopied(true);
    void checkAlertStatus();
    setTimeout(() => setCopied(false), 2500);
  }

  const deepLink = `https://t.me/${BOT_USERNAME}?start=${encodeURIComponent(walletKey)}`;

  return (
    <div className="shrink-0 border-t border-white/[0.08] bg-[#060606] px-3.5 py-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5 font-mono text-[10px]">
          <span
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
              isLinked ? 'bg-[#10b981]' : 'bg-white/25'
            }`}
          />
          <span className="truncate uppercase tracking-[0.12em] text-white/50">
            TG Relay
          </span>
          {statusMsg && (
            <span className={statusMsg.ok ? 'text-[#10b981]' : 'text-[#c24040]'}>
              · {statusMsg.text}
            </span>
          )}
        </div>

        <span className={`truncate font-mono text-[10px] ${isLinked ? 'text-[#10b981]' : 'text-white/40'}`}>
          {isGuest
            ? 'Wallet offline'
            : isLinked
              ? linkedUsername
                ? `@${linkedUsername}`
                : 'Active'
              : 'Unlinked'}
        </span>
      </div>

      {!isGuest && (
        <div className="mt-2 flex items-center gap-1.5">
          {isLinked ? (
            <button
              type="button"
              onClick={handleTestAlert}
              disabled={testing}
              className="w-full rounded border border-white/[0.1] bg-[#0a0a0a] py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-white/70 transition-colors hover:border-[#38bdf8] hover:text-[#38bdf8] disabled:opacity-40"
            >
              {testing ? 'Sending…' : 'Send Test Alert'}
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleCopyWallet}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded border border-white/[0.1] bg-[#0a0a0a] px-2 py-1 font-mono text-[10px] text-white/65 transition-colors hover:border-[#38bdf8]/40 hover:text-white"
                title={`Paste into @${BOT_USERNAME}`}
              >
                {copied ? (
                  <>
                    <Check weight="regular" className="h-3 w-3 text-[#10b981]" />
                    <span className="text-[#10b981]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy weight="regular" className="h-3 w-3" />
                    <span>Copy Addr</span>
                  </>
                )}
              </button>
              <a
                href={deepLink}
                target="_blank"
                rel="noreferrer"
                onClick={() => setTimeout(() => void checkAlertStatus(), 1500)}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded border border-[#38bdf8]/45 bg-[#38bdf8]/10 px-2 py-1 font-mono text-[10px] text-[#38bdf8] transition-colors hover:bg-[#38bdf8] hover:text-[#030303]"
              >
                <span>Enable</span>
                <ArrowUpRight weight="regular" className="h-3 w-3" />
              </a>
            </>
          )}
        </div>
      )}
    </div>
  );
}
