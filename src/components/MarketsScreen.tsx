import React, { useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Search, Star } from 'lucide-react';
import { StockItem, WatchlistItem } from '../types/trading';
import { formatAssetPrice, formatPct, getChangeStats } from '../data/seedData';
import { StockIcon } from './BrandMark';

interface MarketsScreenProps {
  stocks: StockItem[];
  watchlist: WatchlistItem[];
  onSelectStock: (symbol: string) => void;
  onToggleWatchlist: (symbol: string) => void;
}

export function MarketsScreen({
  stocks,
  watchlist,
  onSelectStock,
  onToggleWatchlist,
}: MarketsScreenProps) {
  const [search, setSearch] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string>('All');

  const activeStocks = useMemo(() => stocks.filter((s) => s.active), [stocks]);
  const watchSet = useMemo(() => new Set(watchlist.map((w) => w.symbol)), [watchlist]);

  const filters = useMemo(() => {
    const sectors = Array.from(new Set(activeStocks.map((s) => s.sector)));
    return ['All', 'Watchlist', 'Gainers', 'Losers', ...sectors];
  }, [activeStocks]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeStocks
      .map((stock) => ({ stock, ...getChangeStats(stock) }))
      .filter(({ stock, isPositive }) => {
        if (q) {
          const hit =
            stock.symbol.toLowerCase().includes(q) ||
            stock.name.toLowerCase().includes(q) ||
            stock.sector.toLowerCase().includes(q);
          if (!hit) return false;
        }
        if (selectedFilter === 'All') return true;
        if (selectedFilter === 'Watchlist') return watchSet.has(stock.symbol);
        if (selectedFilter === 'Gainers') return isPositive;
        if (selectedFilter === 'Losers') return !isPositive;
        return stock.sector === selectedFilter;
      });
  }, [activeStocks, search, selectedFilter, watchSet]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Simulated Markets
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            All stock quotes and movements are simulated for educational practice only.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by symbol or sector…"
            className="w-full min-h-[44px] rounded-xl bg-[#12101c] border border-[#2a2142] pl-10 pr-4 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-purple-500"
            aria-label="Filter markets"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setSelectedFilter(f)}
            className={`min-h-[38px] px-4 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedFilter === f
                ? 'bg-purple-600 text-white shadow-[0_4px_16px_-4px_rgba(157,59,255,0.6)]'
                : 'bg-[#12101c] border border-[#261f3b] text-zinc-300 hover:text-white hover:border-purple-500/40'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-[#12101c] border border-[#261f3b] p-12 text-center">
          <p className="font-display text-lg font-bold text-white">No matching stocks found</p>
          <p className="text-sm text-zinc-400 mt-1">
            {selectedFilter === 'Watchlist'
              ? 'Star any stock in Markets to add it to your Watchlist.'
              : 'Try clearing your search query or choosing another filter.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map(({ stock, change, changePct, isPositive }) => {
            const saved = watchSet.has(stock.symbol);
            return (
              <div
                key={stock.symbol}
                className="rounded-2xl bg-[#12101c] border border-[#261f3b] hover:border-purple-500/45 p-4 flex items-center gap-3 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onSelectStock(stock.symbol)}
                  className="flex-1 flex items-center justify-between gap-3 text-left min-w-0 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <StockIcon logoText={stock.logoText} color={stock.color} size={44} />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white truncate">{stock.symbol}</p>
                      <p className="text-xs text-zinc-400 truncate">
                        {stock.exchange} · {stock.sector}
                      </p>
                    </div>
                  </div>
                  <div className="text-right tabular-nums font-mono shrink-0">
                    <p className="text-sm font-bold text-white">{formatAssetPrice(stock, true)}</p>
                    <p
                      className={`text-xs font-semibold inline-flex items-center gap-0.5 ${
                        isPositive ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {isPositive ? (
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      ) : (
                        <ArrowDownRight className="w-3.5 h-3.5" />
                      )}
                      {formatPct(changePct)}
                    </p>
                    <p className="text-[10px] text-zinc-500">
                      {change >= 0 ? '+' : ''}
                      {change.toFixed(2)} simulated
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWatchlist(stock.symbol)}
                  aria-label={saved ? `Remove ${stock.symbol} from watchlist` : `Add ${stock.symbol} to watchlist`}
                  className="min-w-[44px] min-h-[44px] rounded-xl hover:bg-[#1d1730] flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Star
                    className={`w-5 h-5 transition-colors ${
                      saved ? 'text-amber-400 fill-amber-400' : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
