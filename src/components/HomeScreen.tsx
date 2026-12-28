import React, { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  Gift,
  Plus,
  Search,
  Star,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import {
  AppConfig,
  AppScreen,
  CourseItem,
  Holding,
  LearningProgress,
  StockItem,
  UserProfile,
  WatchlistItem,
} from '../types/trading';
import {
  BRAND_ASSETS,
  formatAssetPrice,
  formatINR,
  formatPct,
  getChangeStats,
  getInrUnitPrice,
} from '../data/seedData';
import { StockIcon } from './BrandMark';

interface HomeScreenProps {
  profile: UserProfile;
  config: AppConfig;
  stocks: StockItem[];
  holdings: Holding[];
  watchlist: WatchlistItem[];
  courses: CourseItem[];
  learningProgress: Record<string, LearningProgress>;
  onNavigate: (screen: AppScreen) => void;
  onSelectStock: (symbol: string) => void;
  onOpenTopUp: () => void;
  onSelectCourse: (courseId: string) => void;
}

export function HomeScreen({
  profile,
  config,
  stocks,
  holdings,
  watchlist,
  courses,
  learningProgress,
  onNavigate,
  onSelectStock,
  onOpenTopUp,
  onSelectCourse,
}: HomeScreenProps) {
  const [searchText, setSearchText] = useState('');
  const [bannerError, setBannerError] = useState(false);

  const activeStocks = useMemo(() => stocks.filter((s) => s.active), [stocks]);

  const { gainers, losers, searchResults, marketAdvancers } = useMemo(() => {
    const enriched = activeStocks.map((s) => ({ stock: s, ...getChangeStats(s) }));
    const sorted = [...enriched].sort((a, b) => b.changePct - a.changePct);
    const q = searchText.trim().toLowerCase();
    const matches = q
      ? enriched.filter(
          (e) =>
            e.stock.symbol.toLowerCase().includes(q) ||
            e.stock.name.toLowerCase().includes(q) ||
            e.stock.sector.toLowerCase().includes(q),
        )
      : [];
    return {
      gainers: sorted.slice(0, 3),
      losers: [...sorted].reverse().slice(0, 3),
      searchResults: matches.slice(0, 5),
      marketAdvancers: enriched.filter((e) => e.isPositive).length,
    };
  }, [activeStocks, searchText]);

  const holdingsValue = useMemo(() => {
    const priceMap = new Map(stocks.map((s) => [s.symbol, getInrUnitPrice(s)]));
    return holdings.reduce((sum, h) => sum + h.quantity * (priceMap.get(h.symbol) ?? h.avgPrice), 0);
  }, [holdings, stocks]);

  const xauStock = useMemo(() => activeStocks.find((s) => s.symbol === 'XAUUSD'), [activeStocks]);

  const totalAccountValue = profile.virtualBalance + holdingsValue;
  const totalPnlPct =
    profile.startingBalance > 0
      ? ((totalAccountValue - profile.startingBalance) / profile.startingBalance) * 100
      : 0;

  const watchlistedStocks = useMemo(() => {
    const set = new Set(watchlist.map((w) => w.symbol));
    return activeStocks.filter((s) => set.has(s.symbol));
  }, [activeStocks, watchlist]);

  const completedCoursesCount = useMemo(() => {
    return Object.values(learningProgress).filter((p) => p.completed).length;
  }, [learningProgress]);

  const quickActions: {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    iconBg: string;
    iconColor: string;
    onClick: () => void;
  }[] = [
    {
      label: 'Stocks',
      icon: TrendingUp,
      iconBg: 'bg-emerald-500/15 border-emerald-500/30',
      iconColor: 'text-emerald-400',
      onClick: () => onNavigate('markets'),
    },
    {
      label: 'Learn',
      icon: BookOpen,
      iconBg: 'bg-sky-500/15 border-sky-500/30',
      iconColor: 'text-sky-400',
      onClick: () => onNavigate('learn'),
    },
    {
      label: 'Leaderboard',
      icon: Trophy,
      iconBg: 'bg-amber-500/15 border-amber-500/30',
      iconColor: 'text-amber-400',
      onClick: () => onNavigate('leaderboard'),
    },
    {
      label: 'Rewards',
      icon: Gift,
      iconBg: 'bg-orange-500/15 border-orange-500/30',
      iconColor: 'text-orange-400',
      onClick: () => onNavigate('rewards'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Desktop welcome + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Welcome back, {profile.username}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">
            Simulated practice market · {marketAdvancers} advancers / {activeStocks.length - marketAdvancers} decliners
          </p>
        </div>

        {/* Search Stocks input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search stocks (e.g. TCS, Reliance)"
            className="w-full min-h-[44px] rounded-xl bg-[#12101c] border border-[#2a2142] pl-10 pr-4 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-purple-500 transition-colors"
            aria-label="Search stocks"
          />
          {searchResults.length > 0 && (
            <div className="absolute top-12 inset-x-0 z-20 rounded-2xl bg-[#151123] border border-[#2e2449] shadow-2xl overflow-hidden">
              {searchResults.map(({ stock, changePct, isPositive }) => (
                <button
                  key={stock.symbol}
                  type="button"
                  onClick={() => {
                    setSearchText('');
                    onSelectStock(stock.symbol);
                  }}
                  className="w-full px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#1e1833] text-left cursor-pointer border-b border-[#211936] last:border-b-0"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <StockIcon logoText={stock.logoText} color={stock.color} size={32} />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{stock.symbol}</p>
                      <p className="text-xs text-zinc-400 truncate">{stock.name}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0 tabular-nums font-mono">
                    <p className="text-xs font-semibold text-white">{formatAssetPrice(stock, true)}</p>
                    <p className={`text-[11px] ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                      {formatPct(changePct)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Hero Split: Virtual Balance Card + Promo Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Virtual Balance Card (matches center phone top card) */}
        <div className="lg:col-span-6 primum-balance-card rounded-3xl border border-purple-500/35 p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-zinc-300">Virtual Balance</p>
              <button
                type="button"
                onClick={() => onNavigate('portfolio')}
                className="font-display text-3xl sm:text-4xl font-extrabold text-white tabular-nums tracking-tight mt-1 hover:text-purple-200 transition-colors cursor-pointer text-left"
              >
                {formatINR(profile.virtualBalance)}
              </button>
              <p className="text-xs text-zinc-400 mt-1.5 tabular-nums">
                Portfolio Total: {formatINR(totalAccountValue)} ·{' '}
                <span className={totalPnlPct >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                  {formatPct(totalPnlPct)}
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenTopUp}
              className="min-h-[44px] px-4 rounded-xl primum-cta-glow text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-transform active:scale-[0.97]"
            >
              <Plus className="w-4 h-4" />
              Virtual Funds
            </button>
          </div>

          {/* 4 Quick Actions row */}
          <div className="grid grid-cols-4 gap-3 mt-6 pt-5 border-t border-purple-400/15">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.label}
                  type="button"
                  onClick={action.onClick}
                  className="flex flex-col items-center gap-2 group cursor-pointer"
                >
                  <div
                    className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border flex items-center justify-center transition-transform group-hover:scale-105 group-active:scale-95 ${action.iconBg}`}
                  >
                    <Icon className={`w-5 h-5 sm:w-6 sm:h-6 ${action.iconColor}`} />
                  </div>
                  <span className="text-[11px] sm:text-xs font-medium text-zinc-200 whitespace-nowrap">
                    {action.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Start Your Trading Journey Promo Banner */}
        <button
          type="button"
          onClick={() => onNavigate('learn')}
          className="lg:col-span-6 relative rounded-3xl overflow-hidden border border-purple-500/30 bg-[#150d28] text-left p-6 min-h-[190px] flex flex-col justify-between group cursor-pointer"
        >
          {!bannerError && (
            <img
              src={BRAND_ASSETS.journeyBanner}
              alt="Rising neon purple chart banner"
              referrerPolicy="no-referrer"
              onError={() => setBannerError(true)}
              className="absolute inset-0 w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-300"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#120b20]/95 via-[#120b20]/65 to-transparent" />

          <div className="relative z-10 max-w-xs">
            <h2 className="font-display text-2xl sm:text-[26px] font-bold text-white leading-tight text-balance">
              {config.bannerTitle}
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-purple-200/90 font-medium">
              {config.bannerSubtitle}
            </p>
          </div>

          <div className="relative z-10 flex items-center gap-1.5 text-xs font-semibold text-white mt-4">
            <span>
              {completedCoursesCount}/{courses.length} Courses Completed
            </span>
            <ChevronRight className="w-4 h-4 text-purple-300 group-hover:translate-x-1 transition-transform" />
          </div>
        </button>
      </div>

      {/* Featured XAUUSD (Gold Spot) Shortcut Card */}
      {xauStock && (() => {
        const stats = getChangeStats(xauStock);
        return (
          <button
            type="button"
            onClick={() => onSelectStock(xauStock.symbol)}
            className="w-full rounded-2xl bg-gradient-to-r from-[#231907] via-[#17121e] to-[#12101c] border border-amber-500/35 hover:border-amber-400/60 p-4 sm:p-5 flex items-center justify-between gap-4 text-left transition-all cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <StockIcon logoText={xauStock.logoText} color={xauStock.color} size={44} />
              <div className="min-w-0">
                <p className="font-display text-base sm:text-lg font-bold text-white truncate">
                  XAUUSD · Gold Spot
                </p>
                <p className="text-xs text-amber-200/80 truncate">
                  Simulated Commodities · Fractional lots from 0.01 oz
                </p>
              </div>
            </div>
            <div className="text-right font-mono tabular-nums shrink-0">
              <p className="text-base sm:text-lg font-bold text-white">
                {formatAssetPrice(xauStock, true)}
              </p>
              <p
                className={`text-xs font-semibold inline-flex items-center gap-0.5 ${
                  stats.isPositive ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {stats.isPositive ? (
                  <ArrowUpRight className="w-3.5 h-3.5" />
                ) : (
                  <ArrowDownRight className="w-3.5 h-3.5" />
                )}
                {formatPct(stats.changePct)}
              </p>
            </div>
          </button>
        );
      })()}

      {/* Top Gainers (exact 3-tile grid matching reference mockup) */}
      <section>
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="font-display text-lg sm:text-xl font-bold text-white">Top Gainers</h2>
          <button
            type="button"
            onClick={() => onNavigate('markets')}
            className="text-xs sm:text-sm font-medium text-purple-400 hover:text-purple-300 inline-flex items-center gap-0.5 cursor-pointer min-h-[40px]"
          >
            See All
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          {gainers.map(({ stock, changePct }) => (
            <button
              key={stock.symbol}
              type="button"
              onClick={() => onSelectStock(stock.symbol)}
              className="rounded-2xl bg-[#12101c] border border-[#261f3b] hover:border-emerald-500/45 p-3.5 sm:p-5 flex flex-col items-center text-center transition-all hover:-translate-y-0.5 cursor-pointer"
            >
              <StockIcon logoText={stock.logoText} color={stock.color} size={42} />
              <span className="mt-3 text-xs sm:text-sm font-bold text-white truncate max-w-full">
                {stock.symbol === 'HDFCBANK' ? 'HDFC BANK' : stock.symbol}
              </span>
              <span className="mt-1 text-xs sm:text-sm font-mono font-semibold text-emerald-400 tabular-nums inline-flex items-center gap-0.5">
                <ArrowUpRight className="w-3.5 h-3.5 hidden sm:inline" />
                {formatPct(changePct)}
              </span>
              <span className="mt-1 text-[11px] font-mono text-zinc-400 tabular-nums hidden sm:inline">
                {formatAssetPrice(stock, true)}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Top Losers + Watchlist Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section>
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="font-display text-lg font-bold text-white">Top Losers</h2>
            <button
              type="button"
              onClick={() => onNavigate('markets')}
              className="text-xs font-medium text-purple-400 hover:text-purple-300 inline-flex items-center gap-0.5 cursor-pointer"
            >
              Explore
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="rounded-2xl bg-[#12101c] border border-[#261f3b] divide-y divide-[#1f1930] overflow-hidden">
            {losers.map(({ stock, changePct }) => (
              <button
                key={stock.symbol}
                type="button"
                onClick={() => onSelectStock(stock.symbol)}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[#191428] transition-colors cursor-pointer text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <StockIcon logoText={stock.logoText} color={stock.color} size={38} />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white truncate">{stock.symbol}</p>
                    <p className="text-xs text-zinc-400 truncate">{stock.sector} · Simulated</p>
                  </div>
                </div>
                <div className="text-right tabular-nums font-mono shrink-0">
                  <p className="text-sm font-semibold text-white">{formatAssetPrice(stock, true)}</p>
                  <p className="text-xs font-semibold text-red-400 inline-flex items-center gap-0.5">
                    <ArrowDownRight className="w-3.5 h-3.5" />
                    {formatPct(changePct)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Watchlist Shortcuts */}
        <section>
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              Your Watchlist
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('markets')}
              className="text-xs font-medium text-purple-400 hover:text-purple-300 inline-flex items-center gap-0.5 cursor-pointer"
            >
              Manage
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          {watchlistedStocks.length === 0 ? (
            <div className="rounded-2xl bg-[#12101c] border border-[#261f3b] p-6 text-center flex flex-col items-center justify-center min-h-[192px]">
              <Star className="w-8 h-8 text-zinc-600 mb-2" />
              <p className="text-sm font-medium text-zinc-300">No stocks saved yet</p>
              <p className="text-xs text-zinc-500 mt-1 mb-4">
                Tap the star icon on any stock to track it here.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('markets')}
                className="min-h-[40px] px-4 rounded-xl bg-purple-600/20 border border-purple-500/35 text-purple-200 text-xs font-semibold hover:bg-purple-600/30 cursor-pointer"
              >
                Browse Markets
              </button>
            </div>
          ) : (
            <div className="rounded-2xl bg-[#12101c] border border-[#261f3b] divide-y divide-[#1f1930] overflow-hidden">
              {watchlistedStocks.slice(0, 3).map((stock) => {
                const { changePct, isPositive } = getChangeStats(stock);
                return (
                  <button
                    key={stock.symbol}
                    type="button"
                    onClick={() => onSelectStock(stock.symbol)}
                    className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[#191428] transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <StockIcon logoText={stock.logoText} color={stock.color} size={38} />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-white truncate">{stock.symbol}</p>
                        <p className="text-xs text-zinc-400 truncate">{stock.name}</p>
                      </div>
                    </div>
                    <div className="text-right tabular-nums font-mono shrink-0">
                      <p className="text-sm font-semibold text-white">{formatAssetPrice(stock, true)}</p>
                      <p className={`text-xs font-semibold ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                        {formatPct(changePct)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Learning Shortcuts */}
      <section>
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="font-display text-lg font-bold text-white">Continue Learning</h2>
          <button
            type="button"
            onClick={() => onNavigate('learn')}
            className="text-xs font-medium text-purple-400 hover:text-purple-300 inline-flex items-center gap-0.5 cursor-pointer"
          >
            All Courses
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {courses.slice(0, 2).map((course) => {
            const prog = learningProgress[course.id];
            const doneLessons = prog?.completedLessons?.length ?? 0;
            const totalLessons = course.lessons.length;
            const pct = totalLessons > 0 ? Math.round((doneLessons / totalLessons) * 100) : 0;

            return (
              <button
                key={course.id}
                type="button"
                onClick={() => onSelectCourse(course.id)}
                className="rounded-2xl bg-[#12101c] border border-[#261f3b] hover:border-purple-500/45 p-5 text-left transition-all cursor-pointer"
              >
                <p className="text-xs text-purple-300 font-medium">
                  {course.level} · {course.durationMinutes} min · {course.category}
                </p>
                <h3 className="font-display text-base font-bold text-white mt-1">
                  {course.title}
                </h3>
                <p className="text-xs text-zinc-400 mt-1 line-clamp-2">{course.description}</p>
                <div className="mt-4">
                  <div className="flex justify-between text-[11px] text-zinc-400 mb-1.5 tabular-nums">
                    <span>{doneLessons}/{totalLessons} lessons</span>
                    <span>{prog?.completed ? 'Completed' : `${pct}%`}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#221b35] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-purple-600 to-fuchsia-400"
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
