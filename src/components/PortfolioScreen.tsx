import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  History,
  Layers,
  TrendingUp,
} from 'lucide-react';
import { Holding, StockItem, TransactionRecord, UserProfile } from '../types/trading';
import { formatINR, formatPct, getInrUnitPrice, getUnitLabel } from '../data/seedData';
import { StockIcon } from './BrandMark';

interface PortfolioScreenProps {
  profile: UserProfile;
  stocks: StockItem[];
  holdings: Holding[];
  transactions: TransactionRecord[];
  onSelectStock: (symbol: string) => void;
  onQuickSell: (symbol: string) => void;
  onBrowseMarkets: () => void;
}

export function PortfolioScreen({
  profile,
  stocks,
  holdings,
  transactions,
  onSelectStock,
  onQuickSell,
  onBrowseMarkets,
}: PortfolioScreenProps) {
  const [activeTab, setActiveTab] = useState<'holdings' | 'history'>('holdings');
  const [showChart, setShowChart] = useState(true);

  const priceMap = useMemo(() => new Map(stocks.map((s) => [s.symbol, s])), [stocks]);

  const portfolioStats = useMemo(() => {
    let holdingsCurrentValue = 0;
    let holdingsCostBasis = 0;

    const rows = holdings.map((h) => {
      const stock = priceMap.get(h.symbol);
      const currentPrice = stock ? getInrUnitPrice(stock) : h.avgPrice;
      const currentValue = h.quantity * currentPrice;
      const costBasis = h.quantity * h.avgPrice;
      const pnl = currentValue - costBasis;
      const pnlPct = costBasis > 0 ? (pnl / costBasis) * 100 : 0;
      holdingsCurrentValue += currentValue;
      holdingsCostBasis += costBasis;
      return { holding: h, stock, currentPrice, currentValue, costBasis, pnl, pnlPct };
    });

    const totalValue = profile.virtualBalance + holdingsCurrentValue;
    const totalPnl = totalValue - profile.startingBalance;
    const totalPnlPct =
      profile.startingBalance > 0 ? (totalPnl / profile.startingBalance) * 100 : 0;
    const unrealizedPnl = holdingsCurrentValue - holdingsCostBasis;
    const unrealizedPct = holdingsCostBasis > 0 ? (unrealizedPnl / holdingsCostBasis) * 100 : 0;

    return {
      rows,
      holdingsCurrentValue,
      holdingsCostBasis,
      totalValue,
      totalPnl,
      totalPnlPct,
      unrealizedPnl,
      unrealizedPct,
    };
  }, [holdings, priceMap, profile.virtualBalance, profile.startingBalance]);

  // Performance curve built from starting balance to current virtual total value
  const perfData = useMemo(() => {
    const start = profile.startingBalance || 100000;
    const end = portfolioStats.totalValue;
    const labels = ['Start', 'W1', 'W2', 'W3', 'W4', 'Now'];
    const diff = end - start;
    const curve = [0, 0.22, 0.14, 0.56, 0.82, 1];
    return labels.map((label, i) => ({
      label,
      value: Number((start + diff * curve[i]).toFixed(0)),
    }));
  }, [profile.startingBalance, portfolioStats.totalValue]);

  const isOverallPositive = portfolioStats.totalPnl >= 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            My Portfolio
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">
            Simulated holdings, average prices, and profit/loss tracking
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowChart((v) => !v)}
          aria-label={showChart ? 'Hide performance chart' : 'Show performance chart'}
          className="min-w-[44px] min-h-[44px] rounded-xl bg-[#151123] border border-[#2a2142] flex items-center justify-center text-purple-300 hover:text-white cursor-pointer"
        >
          <BarChart3 className="w-5 h-5" />
        </button>
      </div>

      {/* Total Value Card (exact visual match to bottom-left reference phone) */}
      <div className="primum-balance-card rounded-3xl border border-purple-500/35 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-zinc-300 font-medium">Total Value</p>
            <p className="font-display text-3xl sm:text-4xl font-extrabold text-white tabular-nums mt-1">
              {formatINR(portfolioStats.totalValue)}
            </p>
          </div>

          <div className="text-right">
            <p className="text-sm text-zinc-300 font-medium">Profit</p>
            <p
              className={`font-mono text-lg sm:text-xl font-bold tabular-nums inline-flex items-center gap-1 mt-1 ${
                isOverallPositive ? 'text-emerald-400' : 'text-red-400'
              }`}
            >
              {formatPct(portfolioStats.totalPnlPct)}
              {isOverallPositive ? (
                <ArrowUpRight className="w-5 h-5" />
              ) : (
                <ArrowDownRight className="w-5 h-5" />
              )}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mt-5 pt-5 border-t border-purple-400/15 tabular-nums">
          <div>
            <p className="text-[11px] text-zinc-400">Available Cash</p>
            <p className="text-sm sm:text-base font-mono font-bold text-white mt-0.5">
              {formatINR(profile.virtualBalance)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-zinc-400">Invested</p>
            <p className="text-sm sm:text-base font-mono font-bold text-white mt-0.5">
              {formatINR(portfolioStats.holdingsCostBasis)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-zinc-400">Simulated P&amp;L</p>
            <p
              className={`text-sm sm:text-base font-mono font-bold mt-0.5 ${
                portfolioStats.unrealizedPnl >= 0 ? 'text-emerald-400' : 'text-red-400'
              }`}
            >
              {portfolioStats.unrealizedPnl >= 0 ? '+' : ''}
              {formatINR(portfolioStats.unrealizedPnl)}
            </p>
          </div>
        </div>
      </div>

      {/* Performance Chart */}
      {showChart && (
        <div className="rounded-3xl bg-[#12101c] border border-[#261f3b] p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-base font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-purple-400" />
              Simulated Performance Curve
            </h2>
            <span className="text-xs text-zinc-400">All-time virtual value</span>
          </div>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={perfData}>
                <defs>
                  <linearGradient id="portGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor={isOverallPositive ? '#22c55e' : '#ef4444'}
                      stopOpacity={0.35}
                    />
                    <stop
                      offset="100%"
                      stopColor={isOverallPositive ? '#22c55e' : '#ef4444'}
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" stroke="#71717a" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis
                  stroke="#71717a"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  width={56}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#151123',
                    borderColor: '#312650',
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                  formatter={(v: unknown) => [formatINR(Number(v)), 'Virtual Value']}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={isOverallPositive ? '#22c55e' : '#ef4444'}
                  strokeWidth={2.5}
                  fill="url(#portGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Segmented Holdings / History Switch */}
      <div className="inline-flex p-1 rounded-xl bg-[#12101c] border border-[#261f3b]">
        <button
          type="button"
          onClick={() => setActiveTab('holdings')}
          className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'holdings' ? 'bg-purple-600 text-white' : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Layers className="w-4 h-4" />
          Owned Shares ({holdings.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('history')}
          className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'history' ? 'bg-purple-600 text-white' : 'text-zinc-400 hover:text-white'
          }`}
        >
          <History className="w-4 h-4" />
          Transactions ({transactions.length})
        </button>
      </div>

      {activeTab === 'holdings' ? (
        portfolioStats.rows.length === 0 ? (
          <div className="rounded-3xl bg-[#12101c] border border-[#261f3b] p-10 text-center">
            <p className="font-display text-lg font-bold text-white">Your portfolio is empty</p>
            <p className="text-sm text-zinc-400 mt-1 mb-5">
              Start practicing by buying your first simulated stock from Markets.
            </p>
            <button
              type="button"
              onClick={onBrowseMarkets}
              className="min-h-[44px] px-6 rounded-xl primum-cta-glow text-white text-sm font-semibold cursor-pointer"
            >
              Explore Simulated Markets
            </button>
          </div>
        ) : (
          <div className="rounded-3xl bg-[#12101c] border border-[#261f3b] divide-y divide-[#221b35] overflow-hidden">
            {portfolioStats.rows.map(({ holding, stock, currentValue, pnl, pnlPct }) => (
              <div
                key={holding.symbol}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => onSelectStock(holding.symbol)}
                  className="flex items-center gap-3.5 text-left min-w-0 flex-1 cursor-pointer"
                >
                  <StockIcon
                    logoText={stock?.logoText || holding.symbol.slice(0, 3)}
                    color={stock?.color || '#7c3aed'}
                    size={42}
                  />
                  <div className="min-w-0">
                    <p className="font-display text-base font-bold text-white truncate">
                      {holding.symbol}
                    </p>
                    <p className="text-xs text-zinc-400 tabular-nums">
                      {holding.quantity} {getUnitLabel(holding.symbol, holding.quantity)} · Avg{' '}
                      {formatINR(holding.avgPrice, true)}
                    </p>
                  </div>
                </button>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="text-left sm:text-right tabular-nums font-mono">
                    <p className="text-base font-bold text-white">{formatINR(currentValue)}</p>
                    <p
                      className={`text-xs font-semibold ${
                        pnl >= 0 ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {formatPct(pnlPct)} ({pnl >= 0 ? '+' : ''}
                      {formatINR(pnl)})
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onQuickSell(holding.symbol)}
                    className="min-h-[40px] px-4 rounded-xl bg-red-500/15 border border-red-500/35 text-red-300 hover:bg-red-500 hover:text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    Sell
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : transactions.length === 0 ? (
        <div className="rounded-3xl bg-[#12101c] border border-[#261f3b] p-10 text-center">
          <p className="font-display text-lg font-bold text-white">No transactions yet</p>
          <p className="text-sm text-zinc-400 mt-1">
            All simulated buys, sells, and virtual credits will appear here permanently.
          </p>
        </div>
      ) : (
        <div className="rounded-3xl bg-[#12101c] border border-[#261f3b] divide-y divide-[#221b35] overflow-hidden">
          {transactions.map((tx) => {
            const isBuy = tx.type === 'BUY';
            const isTopUp = tx.type === 'VIRTUAL_TOPUP';
            const dateText = tx.createdAt?.toDate
              ? tx.createdAt.toDate().toLocaleString('en-IN', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })
              : 'Just now';

            return (
              <div
                key={tx.id}
                className="p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-white truncate">
                    {isTopUp ? 'Virtual Practice Credit' : `${tx.type} ${tx.symbol}`}
                  </p>
                  <p className="text-xs text-zinc-400 mt-0.5 tabular-nums">
                    {isTopUp
                      ? 'Simulated wallet top-up'
                      : `${tx.quantity} ${getUnitLabel(tx.symbol, tx.quantity)} @ ${formatINR(tx.price, true)}`}{' '}
                    · {dateText}
                  </p>
                </div>
                <div className="text-right font-mono tabular-nums shrink-0">
                  <p
                    className={`text-sm font-bold ${
                      isBuy ? 'text-purple-300' : 'text-emerald-400'
                    }`}
                  >
                    {isBuy ? '-' : '+'}
                    {formatINR(tx.totalAmount, true)}
                  </p>
                  <p className="text-[10px] text-zinc-500">Completed</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
