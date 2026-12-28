import React, { useMemo, useState } from 'react';
import { Award, Trophy, X } from 'lucide-react';
import { LeaderboardEntry } from '../types/trading';
import { formatINR, formatPct } from '../data/seedData';
import { TraderAvatar } from './BrandMark';

interface LeaderboardScreenProps {
  entries: LeaderboardEntry[];
  currentUserId: string;
  enabled: boolean;
}

export function LeaderboardScreen({
  entries,
  currentUserId,
  enabled,
}: LeaderboardScreenProps) {
  const [period, setPeriod] = useState<'weekly' | 'monthly'>('weekly');
  const [selectedTrader, setSelectedTrader] = useState<LeaderboardEntry | null>(null);

  const sorted = useMemo(() => {
    return [...entries].sort((a, b) =>
      period === 'weekly'
        ? b.weeklyReturnPct - a.weeklyReturnPct
        : b.monthlyReturnPct - a.monthlyReturnPct,
    );
  }, [entries, period]);

  if (!enabled) {
    return (
      <div className="rounded-3xl bg-[#12101c] border border-[#261f3b] p-10 text-center">
        <Trophy className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
        <h1 className="font-display text-xl font-bold text-white">Leaderboard Paused</h1>
        <p className="text-sm text-zinc-400 mt-1">
          The administrator has temporarily paused public rankings.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Leaderboard
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Virtual profit rankings across PRIMUM TRADE learners
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#12101c] border border-[#261f3b] self-start">
          <button
            type="button"
            onClick={() => setPeriod('weekly')}
            className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              period === 'weekly' ? 'bg-purple-600 text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Weekly
          </button>
          <button
            type="button"
            onClick={() => setPeriod('monthly')}
            className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              period === 'monthly' ? 'bg-purple-600 text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Monthly
          </button>
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="rounded-3xl bg-[#12101c] border border-[#261f3b] p-10 text-center">
          <Trophy className="w-10 h-10 text-amber-400 mx-auto mb-3" />
          <h2 className="font-display text-lg font-bold text-white">No rankings yet</h2>
          <p className="text-sm text-zinc-400 mt-1">
            Execute simulated trades to update your live rank on the leaderboard.
          </p>
        </div>
      ) : (
        <div className="rounded-3xl bg-[#12101c] border border-[#261f3b] divide-y divide-[#211936] overflow-hidden">
          {sorted.map((entry, idx) => {
            const rank = idx + 1;
            const ret = period === 'weekly' ? entry.weeklyReturnPct : entry.monthlyReturnPct;
            const isMe = entry.uid === currentUserId;
            return (
              <button
                key={entry.uid}
                type="button"
                onClick={() => setSelectedTrader(entry)}
                className={`w-full p-4 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                  isMe ? 'bg-purple-600/12 hover:bg-purple-600/18' : 'hover:bg-[#19132b]'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span
                    className={`w-7 text-center font-mono text-sm font-bold tabular-nums shrink-0 ${
                      rank === 1
                        ? 'text-amber-400'
                        : rank === 2
                          ? 'text-zinc-200'
                          : rank === 3
                            ? 'text-orange-400'
                            : 'text-zinc-500'
                    }`}
                  >
                    #{rank}
                  </span>
                  <TraderAvatar src={entry.photoURL} name={entry.username} size={40} />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white truncate">
                      {entry.username} {isMe ? '(You)' : ''}
                    </p>
                    <p className="text-xs text-zinc-400 truncate tabular-nums">
                      {entry.tradesCount} trade{entry.tradesCount === 1 ? '' : 's'} ·{' '}
                      {entry.badge || 'Trader'}
                    </p>
                  </div>
                </div>

                <div className="text-right font-mono tabular-nums shrink-0">
                  <p
                    className={`text-sm font-bold ${
                      ret >= 0 ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {formatPct(ret)}
                  </p>
                  <p className="text-[11px] text-zinc-400">{formatINR(entry.totalValue)}</p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Working Trader Profile Preview Modal */}
      {selectedTrader && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedTrader(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl bg-[#12101c] border border-[#2d2347] p-6 text-center relative"
          >
            <button
              type="button"
              onClick={() => setSelectedTrader(null)}
              aria-label="Close trader profile"
              className="min-w-[44px] min-h-[44px] absolute top-3 right-3 rounded-xl hover:bg-[#1e1730] flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <TraderAvatar
              src={selectedTrader.photoURL}
              name={selectedTrader.username}
              size={76}
              className="mx-auto"
            />
            <h2 className="font-display text-xl font-bold text-white mt-3">
              {selectedTrader.username}
            </h2>
            <p className="text-xs text-purple-300 font-medium inline-flex items-center gap-1 mt-1">
              <Award className="w-3.5 h-3.5" />
              {selectedTrader.badge || 'Virtual Trader'}
            </p>

            <div className="grid grid-cols-2 gap-3 mt-5 text-left">
              <div className="rounded-2xl bg-[#0c0a13] border border-[#231b36] p-3.5">
                <p className="text-[11px] text-zinc-400">Virtual Value</p>
                <p className="font-mono text-sm font-bold text-white tabular-nums mt-0.5">
                  {formatINR(selectedTrader.totalValue)}
                </p>
              </div>
              <div className="rounded-2xl bg-[#0c0a13] border border-[#231b36] p-3.5">
                <p className="text-[11px] text-zinc-400">Total Trades</p>
                <p className="font-mono text-sm font-bold text-white tabular-nums mt-0.5">
                  {selectedTrader.tradesCount}
                </p>
              </div>
              <div className="rounded-2xl bg-[#0c0a13] border border-[#231b36] p-3.5">
                <p className="text-[11px] text-zinc-400">Weekly Return</p>
                <p
                  className={`font-mono text-sm font-bold tabular-nums mt-0.5 ${
                    selectedTrader.weeklyReturnPct >= 0 ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {formatPct(selectedTrader.weeklyReturnPct)}
                </p>
              </div>
              <div className="rounded-2xl bg-[#0c0a13] border border-[#231b36] p-3.5">
                <p className="text-[11px] text-zinc-400">Monthly Return</p>
                <p
                  className={`font-mono text-sm font-bold tabular-nums mt-0.5 ${
                    selectedTrader.monthlyReturnPct >= 0 ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {formatPct(selectedTrader.monthlyReturnPct)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
