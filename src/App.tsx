import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { AnimatePresence } from 'framer-motion';
import { CheckCircle2, Plus, X } from 'lucide-react';
import {
  AnnouncementItem,
  AppConfig,
  AppScreen,
  CourseItem,
  Holding,
  LeaderboardEntry,
  LearningProgress,
  NotificationItem,
  QuizResult,
  StockItem,
  TransactionRecord,
  UserProfile,
  WatchlistItem,
} from './types/trading';
import { DEFAULT_APP_CONFIG, formatINR, INITIAL_COURSES, INITIAL_STOCKS } from './data/seedData';
import { auth, testConnection } from './lib/firebase';
import {
  checkIsAdmin,
  claimVirtualPracticeFunds,
  clearAllNotifications,
  ensureUserDocument,
  executeVirtualBuy,
  executeVirtualSell,
  loadAnnouncements,
  loadAppConfig,
  loadCoursesCatalog,
  loadLeaderboard,
  loadLearningProgress,
  loadQuizResults,
  loadStocksCatalog,
  loadUserHoldings,
  loadUserNotifications,
  loadUserTransactions,
  loadUserWatchlist,
  markAllNotificationsRead,
  markNotificationRead,
  saveLessonProgress,
  submitQuizResult,
  toggleWatchlistSymbol,
  updateUserProfileDetails,
} from './lib/tradingService';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SplashScreen } from './components/SplashScreen';
import { AuthScreen } from './components/AuthScreen';
import { AppShell } from './components/AppShell';
import { HomeScreen } from './components/HomeScreen';
import { MarketsScreen } from './components/MarketsScreen';
import { StockDetailScreen } from './components/StockDetailScreen';
import { PortfolioScreen } from './components/PortfolioScreen';
import { LearnScreen } from './components/LearnScreen';
import { LeaderboardScreen } from './components/LeaderboardScreen';
import { NotificationsScreen } from './components/NotificationsScreen';
import { RewardsScreen } from './components/RewardsScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { AdminPanel } from './components/AdminPanel';
import { TradeModal } from './components/TradeModal';

function PrimumTradeApp() {
  const [splashDone, setSplashDone] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [fbUser, setFbUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [screen, setScreen] = useState<AppScreen>('home');
  const [selectedSymbol, setSelectedSymbol] = useState<string>('TCS');
  const [initialCourseId, setInitialCourseId] = useState<string | null>(null);

  const [config, setConfig] = useState<AppConfig>(DEFAULT_APP_CONFIG);
  const [stocks, setStocks] = useState<StockItem[]>(INITIAL_STOCKS);
  const [courses, setCourses] = useState<CourseItem[]>(INITIAL_COURSES);
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [learningProgress, setLearningProgress] = useState<Record<string, LearningProgress>>({});
  const [quizResults, setQuizResults] = useState<QuizResult[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  const [tradeModal, setTradeModal] = useState<{ mode: 'BUY' | 'SELL'; symbol: string } | null>(null);
  const [topUpOpen, setTopUpOpen] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState('25000');
  const [topUpStatus, setTopUpStatus] = useState('');
  const [topUpBusy, setTopUpBusy] = useState(false);
  const [toast, setToast] = useState<string>('');

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((curr) => (curr === msg ? '' : curr)), 2800);
  }, []);

  useEffect(() => {
    testConnection();
  }, []);

  const loadAllUserData = useCallback(async (user: User, usernameOverride?: string) => {
    const prof = await ensureUserDocument({
      uid: user.uid,
      email: user.email || `${user.uid}@primum.local`,
      displayName: user.displayName,
      username: usernameOverride,
      photoURL: user.photoURL,
    });

    const [
      adminFlag,
      cfg,
      stockList,
      courseList,
      holdList,
      txList,
      watchList,
      notifList,
      annList,
      progMap,
      quizList,
      lbList,
    ] = await Promise.all([
      checkIsAdmin(user.uid, user.email, user.emailVerified),
      loadAppConfig(),
      loadStocksCatalog(),
      loadCoursesCatalog(),
      loadUserHoldings(user.uid),
      loadUserTransactions(user.uid),
      loadUserWatchlist(user.uid),
      loadUserNotifications(user.uid),
      loadAnnouncements(),
      loadLearningProgress(user.uid),
      loadQuizResults(user.uid),
      loadLeaderboard(),
    ]);

    setProfile(prof);
    setIsAdmin(adminFlag);
    setConfig(cfg);
    setStocks(stockList);
    setCourses(courseList);
    setHoldings(holdList);
    setTransactions(txList);
    setWatchlist(watchList);
    setNotifications(notifList);
    setAnnouncements(annList);
    setLearningProgress(progMap);
    setQuizResults(quizList);
    setLeaderboard(lbList);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFbUser(user);
      if (user) {
        try {
          await loadAllUserData(user);
        } catch (err) {
          console.error('Failed loading user data:', err);
        }
      } else {
        setProfile(null);
        setIsAdmin(false);
        setHoldings([]);
        setTransactions([]);
        setWatchlist([]);
        setNotifications([]);
        setLearningProgress({});
        setQuizResults([]);
      }
      setAuthReady(true);
    });
    return unsub;
  }, [loadAllUserData]);

  const selectedStock = useMemo(
    () => stocks.find((s) => s.symbol === selectedSymbol) || stocks[0],
    [stocks, selectedSymbol],
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const handleOpenStock = (symbol: string) => {
    setSelectedSymbol(symbol);
    setScreen('stock-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (next: AppScreen) => {
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    await signOut(auth);
    setScreen('home');
  };

  const handleToggleWatchlist = async (symbol: string) => {
    if (!profile) return;
    const exists = watchlist.some((w) => w.symbol === symbol);
    await toggleWatchlistSymbol(profile.uid, symbol, exists);
    setWatchlist((prev) =>
      exists ? prev.filter((w) => w.symbol !== symbol) : [...prev, { uid: profile.uid, symbol }],
    );
    showToast(exists ? `Removed ${symbol} from Watchlist` : `Added ${symbol} to Watchlist`);
  };

  const handleTradeConfirm = async (qty: number) => {
    if (!profile || !tradeModal) return;
    const stock = stocks.find((s) => s.symbol === tradeModal.symbol);
    if (!stock) throw new Error('Stock not found.');
    const existingHolding = holdings.find((h) => h.symbol === stock.symbol);
    const tradesCount = transactions.filter((t) => t.type === 'BUY' || t.type === 'SELL').length;

    if (tradeModal.mode === 'BUY') {
      const res = await executeVirtualBuy({
        profile,
        stock,
        quantity: qty,
        existingHolding,
        allHoldings: holdings,
        allStocks: stocks,
        tradesCount,
      });
      setProfile({ ...profile, virtualBalance: res.newBalance, totalInvested: res.newTotalInvested });
      setHoldings((prev) =>
        existingHolding
          ? prev.map((h) => (h.symbol === stock.symbol ? res.updatedHolding : h))
          : [...prev, res.updatedHolding],
      );
    } else {
      if (!existingHolding) throw new Error('You do not own any shares of this stock.');
      const res = await executeVirtualSell({
        profile,
        stock,
        quantity: qty,
        holding: existingHolding,
        allHoldings: holdings,
        allStocks: stocks,
        tradesCount,
      });
      setProfile({ ...profile, virtualBalance: res.newBalance, totalInvested: res.newTotalInvested });
      setHoldings((prev) =>
        res.remainingHolding
          ? prev.map((h) => (h.symbol === stock.symbol ? res.remainingHolding! : h))
          : prev.filter((h) => h.symbol !== stock.symbol),
      );
    }

    // Refresh transaction ledger, notifications, and leaderboard
    const [txList, notifList, lbList] = await Promise.all([
      loadUserTransactions(profile.uid),
      loadUserNotifications(profile.uid),
      loadLeaderboard(),
    ]);
    setTransactions(txList);
    setNotifications(notifList);
    setLeaderboard(lbList);
  };

  const handleClaimTopUp = async () => {
    if (!profile) return;
    const amt = Number(topUpAmount);
    if (!Number.isFinite(amt) || amt <= 0) return;
    setTopUpBusy(true);
    setTopUpStatus('');
    try {
      const capped = Math.min(config.maxVirtualTopUp || 50000, amt);
      const tradesCount = transactions.filter((t) => t.type === 'BUY' || t.type === 'SELL').length;
      const newBal = await claimVirtualPracticeFunds({
        profile,
        amount: capped,
        allHoldings: holdings,
        allStocks: stocks,
        tradesCount,
      });
      setProfile({ ...profile, virtualBalance: newBal });
      const [txList, notifList, lbList] = await Promise.all([
        loadUserTransactions(profile.uid),
        loadUserNotifications(profile.uid),
        loadLeaderboard(),
      ]);
      setTransactions(txList);
      setNotifications(notifList);
      setLeaderboard(lbList);
      setTopUpStatus(`Added ${formatINR(capped)} in virtual practice funds.`);
      window.setTimeout(() => {
        setTopUpOpen(false);
        setTopUpStatus('');
      }, 1000);
    } finally {
      setTopUpBusy(false);
    }
  };

  if (!splashDone || !authReady) {
    return <SplashScreen onComplete={() => setSplashDone(true)} />;
  }

  if (!fbUser || !profile) {
    return (
      <AuthScreen
        onAuthSuccess={async (usernameOverride) => {
          if (auth.currentUser) {
            await loadAllUserData(auth.currentUser, usernameOverride);
            setScreen('home');
          }
        }}
      />
    );
  }

  const activeTradeStock = tradeModal
    ? stocks.find((s) => s.symbol === tradeModal.symbol)
    : undefined;

  return (
    <AppShell
      screen={screen}
      profile={profile}
      isAdmin={isAdmin}
      unreadCount={unreadCount}
      onNavigate={handleNavigate}
      onLogout={handleLogout}
    >
      {config.maintenanceMode && !isAdmin && (
        <div className="mb-5 rounded-2xl bg-amber-500/12 border border-amber-500/35 px-4 py-3 text-xs text-amber-200">
          Scheduled simulator maintenance is in progress. Some updates may be temporarily paused.
        </div>
      )}

      {profile.status === 'suspended' && (
        <div className="mb-5 rounded-2xl bg-red-500/12 border border-red-500/35 px-4 py-3 text-xs text-red-200">
          Your account is currently suspended by an administrator. Please contact support.
        </div>
      )}

      {screen === 'home' && (
        <HomeScreen
          profile={profile}
          config={config}
          stocks={stocks}
          holdings={holdings}
          watchlist={watchlist}
          courses={courses}
          learningProgress={learningProgress}
          onNavigate={handleNavigate}
          onSelectStock={handleOpenStock}
          onOpenTopUp={() => setTopUpOpen(true)}
          onSelectCourse={(courseId) => {
            setInitialCourseId(courseId);
            handleNavigate('learn');
          }}
        />
      )}

      {screen === 'markets' && (
        <MarketsScreen
          stocks={stocks}
          watchlist={watchlist}
          onSelectStock={handleOpenStock}
          onToggleWatchlist={handleToggleWatchlist}
        />
      )}

      {screen === 'stock-detail' && selectedStock && (
        <StockDetailScreen
          stock={selectedStock}
          holding={holdings.find((h) => h.symbol === selectedStock.symbol)}
          isWatchlisted={watchlist.some((w) => w.symbol === selectedStock.symbol)}
          onBack={() => handleNavigate('markets')}
          onToggleWatchlist={() => handleToggleWatchlist(selectedStock.symbol)}
          onOpenTrade={(mode) => setTradeModal({ mode, symbol: selectedStock.symbol })}
        />
      )}

      {screen === 'portfolio' && (
        <PortfolioScreen
          profile={profile}
          stocks={stocks}
          holdings={holdings}
          transactions={transactions}
          onSelectStock={handleOpenStock}
          onQuickSell={(symbol) => setTradeModal({ mode: 'SELL', symbol })}
          onBrowseMarkets={() => handleNavigate('markets')}
        />
      )}

      {screen === 'learn' && (
        <LearnScreen
          courses={courses}
          learningProgress={learningProgress}
          quizResults={quizResults}
          initialCourseId={initialCourseId}
          onClearInitialCourse={() => setInitialCourseId(null)}
          onCompleteLesson={async (course, lessonId) => {
            const existing = learningProgress[course.id];
            const nextLessons = [...(existing?.completedLessons || []), lessonId];
            const updated = await saveLessonProgress({
              uid: profile.uid,
              courseId: course.id,
              completedLessons: nextLessons,
              totalLessons: course.lessons.length,
              existing,
            });
            setLearningProgress((prev) => ({ ...prev, [course.id]: updated }));
            showToast('Lesson marked complete!');
          }}
          onSubmitQuiz={async (course, correctAnswers, totalQuestions) => {
            const res = await submitQuizResult({
              uid: profile.uid,
              course,
              correctAnswers,
              totalQuestions,
              existing: learningProgress[course.id],
            });
            setLearningProgress((prev) => ({ ...prev, [course.id]: res.progress }));
            const [notifList, qList] = await Promise.all([
              loadUserNotifications(profile.uid),
              loadQuizResults(profile.uid),
            ]);
            setNotifications(notifList);
            setQuizResults(qList);
            return { passed: res.passed, score: res.score };
          }}
        />
      )}

      {screen === 'leaderboard' && (
        <LeaderboardScreen
          entries={leaderboard}
          currentUserId={profile.uid}
          enabled={config.leaderboardEnabled}
        />
      )}

      {screen === 'notifications' && (
        <NotificationsScreen
          notifications={notifications}
          announcements={announcements}
          onMarkRead={async (id) => {
            await markNotificationRead(profile.uid, id);
            setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
          }}
          onMarkAllRead={async () => {
            const ids = notifications.filter((n) => !n.read).map((n) => n.id);
            await markAllNotificationsRead(profile.uid, ids);
            setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
            showToast('All notifications marked read');
          }}
          onClearAll={async () => {
            const ids = notifications.map((n) => n.id);
            await clearAllNotifications(profile.uid, ids);
            setNotifications([]);
            showToast('Notifications cleared');
          }}
        />
      )}

      {screen === 'rewards' && (
        <RewardsScreen
          maxTopUp={config.maxVirtualTopUp || 50000}
          transactions={transactions}
          courses={courses}
          learningProgress={learningProgress}
          watchlistCount={watchlist.length}
          onClaimTopUp={() => setTopUpOpen(true)}
        />
      )}

      {screen === 'profile' && (
        <ProfileScreen
          profile={profile}
          isAdmin={isAdmin}
          onSaveProfile={async (username, displayName, photoURL) => {
            const updated = await updateUserProfileDetails({
              profile,
              username,
              displayName,
              photoURL,
            });
            setProfile(updated);
            const lbList = await loadLeaderboard();
            setLeaderboard(lbList);
          }}
          onOpenAdmin={() => handleNavigate('admin')}
          onLogout={handleLogout}
        />
      )}

      {screen === 'admin' && (
        <AdminPanel
          adminUid={profile.uid}
          isAdmin={isAdmin}
          stocks={stocks}
          courses={courses}
          announcements={announcements}
          leaderboard={leaderboard}
          config={config}
          onRefreshData={async () => {
            if (fbUser) {
              await loadAllUserData(fbUser);
            }
          }}
        />
      )}

      {/* BUY / SELL Trade Modal */}
      <AnimatePresence>
        {tradeModal && activeTradeStock && (
          <TradeModal
            mode={tradeModal.mode}
            stock={activeTradeStock}
            availableBalance={profile.virtualBalance}
            holding={holdings.find((h) => h.symbol === activeTradeStock.symbol)}
            onClose={() => setTradeModal(null)}
            onConfirm={handleTradeConfirm}
          />
        )}
      </AnimatePresence>

      {/* Virtual Practice Funds Modal (Zero real money!) */}
      {topUpOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setTopUpOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl bg-[#12101c] border border-[#2d2347] p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold text-white">Add Virtual Funds</h2>
              <button
                type="button"
                onClick={() => setTopUpOpen(false)}
                aria-label="Close virtual funds modal"
                className="min-w-[40px] min-h-[40px] rounded-xl hover:bg-[#1e1730] flex items-center justify-center text-zinc-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-zinc-400 mb-4 leading-relaxed">
              This refills strictly <strong>simulated paper trading money</strong> for learning. No real-money deposits or payments exist.
            </p>
            <div className="grid grid-cols-3 gap-2 mb-4">
              {[10000, 25000, 50000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setTopUpAmount(String(amt))}
                  className={`min-h-[42px] rounded-xl text-xs font-mono font-bold tabular-nums cursor-pointer ${
                    Number(topUpAmount) === amt
                      ? 'bg-purple-600 text-white'
                      : 'bg-[#1a152a] text-zinc-300 border border-[#2c2345]'
                  }`}
                >
                  {formatINR(amt)}
                </button>
              ))}
            </div>
            {topUpStatus && (
              <p className="text-xs text-emerald-300 flex items-center gap-1.5 mb-3">
                <CheckCircle2 className="w-4 h-4" />
                {topUpStatus}
              </p>
            )}
            <button
              type="button"
              disabled={topUpBusy || Boolean(topUpStatus)}
              onClick={handleClaimTopUp}
              className="w-full min-h-[48px] rounded-xl primum-cta-glow text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Plus className="w-4 h-4" />
              {topUpBusy ? 'Adding simulated funds…' : `Add ${formatINR(Number(topUpAmount) || 0)} Virtual`}
            </button>
          </div>
        </div>
      )}

      {/* Non-intrusive Toast */}
      {toast && (
        <div className="fixed top-16 lg:top-6 right-4 z-50 rounded-xl bg-[#181229] border border-purple-500/45 px-4 py-2.5 text-xs font-semibold text-white shadow-xl">
          {toast}
        </div>
      )}
    </AppShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PrimumTradeApp />
    </ErrorBoundary>
  );
}
