import React, { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  BarChart3,
  CandlestickChart,
  Star,
} from 'lucide-react';
import { Holding, StockItem, TimeRange } from '../types/trading';
import {
  formatAssetAmount,
  formatAssetPrice,
  formatINR,
  formatPct,
  generateCandles,
  getChangeStats,
  getInrUnitPrice,
  getSimulatedStockNews,
  getUnitLabel,
  isUsdQuoted,
  SIMULATED_USD_TO_INR,
} from '../data/seedData';
import { StockIcon } from './BrandMark';
import { StockChart } from './StockChart';

interface StockDetailScreenProps {
  stock: StockItem;
  holding?: Holding;
  isWatchlisted: boolean;
  onBack: () => void;
  onToggleWatchlist: () => void;
  onOpenTrade: (mode: 'BUY' | 'SELL') => void;
}

const INTRADAY_RANGES: TimeRange[] = ['1m', '5m', '10m', '15m', '30m', '1H'];
const TIME_RANGES: TimeRange[] = ['1D', '1W', '1M', '3M', '1Y', 'ALL'];

export function StockDetailScreen({
  stock,
  holding,
  isWatchlisted,
  onBack,
  onToggleWatchlist,
  onOpenTrade,
}: StockDetailScreenProps) {
  const [range, setRange] = useState<TimeRange>('1D');
  const [chartType, setChartType] = useState<'candle' | 'line'>('candle');
  const [tab, setTab] = useState<'overview' | 'news' | 'analysis'>('overview');

  const isGold = isUsdQuoted(stock);
  const { change, changePct, isPositive } = getChangeStats(stock);
  const candles = useMemo(() => generateCandles(stock, range), [stock, range]);
  const newsItems = useMemo(() => getSimulatedStockNews(stock), [stock]);

  const positionRangePct = useMemo(() => {
    const span = stock.week52High - stock.week52Low;
    if (span <= 0) return 50;
    return Math.min(100, Math.max(0, ((stock.price - stock.week52Low) / span) * 100));
  }, [stock]);

  return (
    <div className="space-y-5">
      {/* Top Bar matching reference right phone */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to markets"
            className="min-w-[44px] min-h-[44px] -ml-2 rounded-xl hover:bg-[#19132b] flex items-center justify-center text-white cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <StockIcon logoText={stock.logoText} color={stock.color} size={38} />
          <div className="min-w-0">
            <h1 className="font-display text-lg font-bold text-white leading-tight truncate">
              {stock.symbol}
            </h1>
            <p className="text-xs text-zinc-400 truncate">
              {stock.exchange} · Simulated Price
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onToggleWatchlist}
            aria-label={isWatchlisted ? 'Remove from watchlist' : 'Add to watchlist'}
            className="min-w-[44px] min-h-[44px] rounded-xl hover:bg-[#19132b] flex items-center justify-center cursor-pointer"
          >
            <Star
              className={`w-5 h-5 ${
                isWatchlisted ? 'text-amber-400 fill-amber-400' : 'text-zinc-400 hover:text-white'
              }`}
            />
          </button>
          <button
            type="button"
            onClick={() => setChartType((t) => (t === 'candle' ? 'line' : 'candle'))}
            aria-label={chartType === 'candle' ? 'Switch to line chart' : 'Switch to candlestick chart'}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-[#151123] border border-[#2a2142] flex items-center justify-center text-purple-300 hover:text-white cursor-pointer"
          >
            {chartType === 'candle' ? (
              <BarChart3 className="w-5 h-5" />
            ) : (
              <CandlestickChart className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Price Header + Chart Card */}
      <div className="rounded-3xl bg-[#100d18] border border-[#261f3b] p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-4 mb-4">
          <div>
            <p className="font-mono text-3xl sm:text-4xl font-bold text-white tabular-nums tracking-tight">
              {formatAssetPrice(stock, true)}
              {isGold && <span className="text-sm font-sans text-zinc-400 ml-1.5">/ oz</span>}
            </p>
            <p
              className={`mt-1 text-sm font-mono font-semibold tabular-nums inline-flex items-center gap-1 ${
                isPositive ? 'text-emerald-400' : 'text-red-400'
              }`}
            >
              {isPositive ? (
                <ArrowUpRight className="w-4 h-4" />
              ) : (
                <ArrowDownRight className="w-4 h-4" />
              )}
              {formatPct(changePct)} ({change >= 0 ? '+' : ''}
              {change.toFixed(2)})
            </p>
            {isGold && (
              <p className="text-xs text-zinc-400 mt-1 tabular-nums">
                ≈ {formatINR(getInrUnitPrice(stock), true)} / oz simulated INR
              </p>
            )}
          </div>

          {holding && (
            <div className="text-right">
              <p className="text-[11px] text-zinc-400">Your Virtual Position</p>
              <p className="text-sm font-bold text-white tabular-nums">
                {holding.quantity} {getUnitLabel(stock, holding.quantity)} · Avg{' '}
                {formatINR(holding.avgPrice, true)}
              </p>
            </div>
          )}
        </div>

        <StockChart
          candles={candles}
          chartType={chartType}
          isPositive={isPositive}
          currency={isGold ? 'USD' : 'INR'}
          timeframe={range}
        />

        {/* Intraday Candle Intervals + Range Selector */}
        <div className="space-y-2 mt-4">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 w-12 shrink-0">
              Min
            </span>
            <div className="grid grid-cols-6 gap-1.5 flex-1">
              {INTRADAY_RANGES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setRange(t)}
                  className={`min-h-[34px] rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    range === t
                      ? 'bg-purple-600 text-white shadow-[0_4px_16px_-4px_rgba(157,59,255,0.75)]'
                      : 'text-zinc-400 hover:text-white bg-[#151122] hover:bg-[#1f1833]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 w-12 shrink-0">
              Range
            </span>
            <div className="grid grid-cols-6 gap-1.5 flex-1">
              {TIME_RANGES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setRange(t)}
                  className={`min-h-[36px] rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    range === t
                      ? 'bg-purple-600 text-white shadow-[0_4px_16px_-4px_rgba(157,59,255,0.75)]'
                      : 'text-zinc-400 hover:text-white hover:bg-[#1b152b]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bold BUY & SELL CTA buttons matching reference phone */}
        <div className="grid grid-cols-2 gap-3 mt-5">
          <button
            type="button"
            onClick={() => onOpenTrade('BUY')}
            className="min-h-[52px] rounded-2xl bg-[#1db954] hover:bg-[#22c55e] text-[#04140a] font-display font-bold text-base tracking-wide inline-flex items-center justify-center gap-1.5 transition-transform active:scale-[0.98] cursor-pointer shadow-[0_8px_24px_-8px_rgba(34,197,94,0.65)]"
          >
            <ArrowUpRight className="w-5 h-5" />
            BUY
          </button>

          <button
            type="button"
            onClick={() => onOpenTrade('SELL')}
            className="min-h-[52px] rounded-2xl bg-[#e53935] hover:bg-[#ef4444] text-white font-display font-bold text-base tracking-wide inline-flex items-center justify-center gap-1.5 transition-transform active:scale-[0.98] cursor-pointer shadow-[0_8px_24px_-8px_rgba(239,68,68,0.6)]"
          >
            <ArrowDownRight className="w-5 h-5" />
            SELL
          </button>
        </div>
      </div>

      {/* Overview / News / Analysis Tabs */}
      <div className="rounded-3xl bg-[#12101c] border border-[#261f3b] p-5 sm:p-6">
        <div className="flex items-center gap-6 border-b border-[#251d3a] mb-5">
          {(['overview', 'news', 'analysis'] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setTab(item)}
              className={`pb-3 text-sm font-semibold capitalize border-b-2 transition-colors cursor-pointer ${
                tab === item
                  ? 'border-purple-500 text-white'
                  : 'border-transparent text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {tab === 'overview' && (
          <div className="space-y-5">
            <div className="grid grid-cols-3 gap-4 tabular-nums font-mono">
              <div>
                <p className="text-xs font-sans text-zinc-400">Open</p>
                <p className="text-sm sm:text-base font-bold text-white mt-0.5">
                  {formatAssetAmount(stock, stock.open, true)}
                </p>
              </div>
              <div>
                <p className="text-xs font-sans text-zinc-400">High</p>
                <p className="text-sm sm:text-base font-bold text-emerald-400 mt-0.5">
                  {formatAssetAmount(stock, stock.high, true)}
                </p>
              </div>
              <div>
                <p className="text-xs font-sans text-zinc-400">Low</p>
                <p className="text-sm sm:text-base font-bold text-red-400 mt-0.5">
                  {formatAssetAmount(stock, stock.low, true)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#221b35] tabular-nums">
              <div>
                <p className="text-xs text-zinc-400">Prev. Close</p>
                <p className="text-sm font-mono font-semibold text-white mt-0.5">
                  {formatAssetAmount(stock, stock.previousClose, true)}
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Volume</p>
                <p className="text-sm font-mono font-semibold text-white mt-0.5">{stock.volume}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">{isGold ? 'Instrument' : 'Market Cap'}</p>
                <p className="text-sm font-mono font-semibold text-white mt-0.5">{stock.marketCap}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">{isGold ? 'FX Rate' : 'P/E Ratio'}</p>
                <p className="text-sm font-mono font-semibold text-white mt-0.5">
                  {isGold ? `₹${SIMULATED_USD_TO_INR}/USD` : stock.peRatio.toFixed(1)}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-[#221b35]">
              <div className="flex justify-between text-xs text-zinc-400 mb-2 tabular-nums font-mono">
                <span>52W Low {formatAssetAmount(stock, stock.week52Low, isGold)}</span>
                <span>52W High {formatAssetAmount(stock, stock.week52High, isGold)}</span>
              </div>
              <div className="h-2 rounded-full bg-[#211a33] relative overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-purple-600 to-emerald-400"
                  style={{ width: `${positionRangePct}%` }}
                />
              </div>
            </div>

            <p className="text-sm text-zinc-300 leading-relaxed pt-2">{stock.about}</p>
          </div>
        )}

        {tab === 'news' && (
          <div className="divide-y divide-[#221b35]">
            {newsItems.map((n, idx) => (
              <div key={idx} className="py-3.5 first:pt-0 last:pb-0">
                <p className="text-sm font-medium text-white leading-snug">{n.title}</p>
                <p className="text-xs text-zinc-400 mt-1">
                  {n.source} · {n.time} ·{' '}
                  <span
                    className={
                      n.sentiment === 'Bullish'
                        ? 'text-emerald-400'
                        : n.sentiment === 'Watch'
                          ? 'text-amber-400'
                          : 'text-zinc-300'
                    }
                  >
                    {n.sentiment}
                  </span>
                </p>
              </div>
            ))}
          </div>
        )}

        {tab === 'analysis' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-[#0c0a13] border border-[#241c38] p-4">
              <p className="text-xs text-zinc-400">Simulated Trend Bias</p>
              <p className={`font-display text-lg font-bold mt-1 ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                {isPositive ? 'Bullish' : 'Pullback'}
              </p>
              <p className="text-xs text-zinc-500 mt-1">
                Based on current simulated session close vs previous close.
              </p>
            </div>
            <div className="rounded-2xl bg-[#0c0a13] border border-[#241c38] p-4">
              <p className="text-xs text-zinc-400">{isGold ? 'Lot Sizing' : 'Valuation Context'}</p>
              <p className="font-display text-lg font-bold text-white mt-1 tabular-nums">
                {isGold ? '0.01 oz min' : `P/E ${stock.peRatio.toFixed(1)}`}
              </p>
              <p className="text-xs text-zinc-500 mt-1">
                {isGold
                  ? 'Fractional micro-lots let you practice gold trading with small capital.'
                  : stock.peRatio < 25
                    ? 'Moderately valued relative to market.'
                    : 'Growth premium multiple.'}
              </p>
            </div>
            <div className="rounded-2xl bg-[#0c0a13] border border-[#241c38] p-4">
              <p className="text-xs text-zinc-400">52W Position</p>
              <p className="font-display text-lg font-bold text-purple-300 mt-1 tabular-nums">
                {Math.round(positionRangePct)}%
              </p>
              <p className="text-xs text-zinc-500 mt-1">
                Current simulated price relative to 52-week range.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
