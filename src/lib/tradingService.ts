import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  AnnouncementItem,
  AppConfig,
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
} from '../types/trading';
import {
  BRAND_ASSETS,
  DEFAULT_APP_CONFIG,
  formatAssetPrice,
  getInrUnitPrice,
  getUnitLabel,
  INITIAL_COURSES,
  INITIAL_STOCKS,
  isUsdQuoted,
} from '../data/seedData';
import {
  db,
  handleFirestoreError,
  OperationType,
  sanitizeImageUrl,
} from './firebase';

function makeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_\-]/g, '');
}

function cleanUsername(raw: string): string {
  const cleaned = raw.trim().replace(/\s+/g, ' ').slice(0, 40);
  return cleaned.length >= 2 ? cleaned : 'Trader';
}

export async function ensureUserDocument(params: {
  uid: string;
  email: string;
  displayName?: string | null;
  username?: string | null;
  photoURL?: string | null;
}): Promise<UserProfile> {
  const userRef = doc(db, 'users', params.uid);
  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }

    const baseName =
      cleanUsername(
        params.username ||
          params.displayName ||
          params.email.split('@')[0] ||
          'Trader',
      );
    const safePhoto = sanitizeImageUrl(params.photoURL) || BRAND_ASSETS.defaultAvatar;
    const startBal = DEFAULT_APP_CONFIG.defaultVirtualBalance;

    const batch = writeBatch(db);
    batch.set(userRef, {
      uid: params.uid,
      email: params.email.slice(0, 254),
      username: baseName,
      displayName: baseName.slice(0, 60),
      photoURL: safePhoto,
      virtualBalance: startBal,
      startingBalance: startBal,
      totalInvested: 0,
      role: 'user',
      status: 'active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const lbRef = doc(db, 'leaderboard', params.uid);
    batch.set(lbRef, {
      uid: params.uid,
      username: baseName,
      photoURL: safePhoto,
      totalValue: startBal,
      weeklyReturnPct: 0,
      monthlyReturnPct: 0,
      profitAmount: 0,
      tradesCount: 0,
      badge: 'Rising Trader',
      updatedAt: serverTimestamp(),
    });

    const notifId = makeId('welcome');
    const notifRef = doc(db, 'users', params.uid, 'notifications', notifId);
    batch.set(notifRef, {
      uid: params.uid,
      title: 'Welcome to PRIMUM TRADE',
      message: 'Your virtual learning wallet has been credited with ₹1,00,000 in simulated funds. All trades and prices are strictly simulated for education.',
      type: 'REWARD',
      read: false,
      createdAt: serverTimestamp(),
    });

    await batch.commit();

    return {
      uid: params.uid,
      email: params.email,
      username: baseName,
      displayName: baseName,
      photoURL: safePhoto,
      virtualBalance: startBal,
      startingBalance: startBal,
      totalInvested: 0,
      role: 'user',
      status: 'active',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${params.uid}`);
  }
}

export async function checkIsAdmin(uid: string, email?: string | null, emailVerified?: boolean): Promise<boolean> {
  if (email === 'shabazkhan233tt@gmail.com' && emailVerified) {
    return true;
  }
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function loadAppConfig(): Promise<AppConfig> {
  try {
    const snap = await getDoc(doc(db, 'appConfig', 'settings'));
    if (snap.exists()) {
      return snap.data() as AppConfig;
    }
    return DEFAULT_APP_CONFIG;
  } catch {
    return DEFAULT_APP_CONFIG;
  }
}

export async function loadStocksCatalog(): Promise<StockItem[]> {
  try {
    const q = query(collection(db, 'stocks'), limit(50));
    const snap = await getDocs(q);
    if (snap.empty) {
      return INITIAL_STOCKS;
    }
    const items = snap.docs.map((d) => d.data() as StockItem);
    const hasXau = items.some((s) => s.symbol === 'XAUUSD');
    if (!hasXau) {
      const xau = INITIAL_STOCKS.find((s) => s.symbol === 'XAUUSD');
      if (xau) return [xau, ...items];
    }
    return items;
  } catch {
    return INITIAL_STOCKS;
  }
}

export async function loadCoursesCatalog(): Promise<CourseItem[]> {
  try {
    const q = query(collection(db, 'courses'), limit(30));
    const snap = await getDocs(q);
    if (snap.empty) {
      return INITIAL_COURSES;
    }
    const items = snap.docs.map((d) => d.data() as CourseItem);
    return items.sort((a, b) => a.order - b.order);
  } catch {
    return INITIAL_COURSES;
  }
}

export async function loadUserHoldings(uid: string): Promise<Holding[]> {
  try {
    const q = query(collection(db, 'users', uid, 'holdings'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Holding);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}/holdings`);
  }
}

export async function loadUserTransactions(uid: string): Promise<TransactionRecord[]> {
  try {
    const q = query(
      collection(db, 'users', uid, 'transactions'),
      orderBy('createdAt', 'desc'),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TransactionRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}/transactions`);
  }
}

export async function loadUserWatchlist(uid: string): Promise<WatchlistItem[]> {
  try {
    const q = query(collection(db, 'users', uid, 'watchlist'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as WatchlistItem);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}/watchlist`);
  }
}

export async function loadUserNotifications(uid: string): Promise<NotificationItem[]> {
  try {
    const q = query(
      collection(db, 'users', uid, 'notifications'),
      orderBy('createdAt', 'desc'),
      limit(80),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<NotificationItem, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}/notifications`);
  }
}

export async function loadAnnouncements(): Promise<AnnouncementItem[]> {
  try {
    const q = query(
      collection(db, 'announcements'),
      orderBy('createdAt', 'desc'),
      limit(30),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AnnouncementItem, 'id'>) }));
  } catch {
    return [];
  }
}

export async function loadLearningProgress(uid: string): Promise<Record<string, LearningProgress>> {
  try {
    const q = query(collection(db, 'users', uid, 'learningProgress'), limit(50));
    const snap = await getDocs(q);
    const map: Record<string, LearningProgress> = {};
    snap.docs.forEach((d) => {
      map[d.id] = d.data() as LearningProgress;
    });
    return map;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}/learningProgress`);
  }
}

export async function loadQuizResults(uid: string): Promise<QuizResult[]> {
  try {
    const q = query(
      collection(db, 'users', uid, 'quizResults'),
      orderBy('createdAt', 'desc'),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<QuizResult, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}/quizResults`);
  }
}

export async function loadLeaderboard(): Promise<LeaderboardEntry[]> {
  try {
    const q = query(collection(db, 'leaderboard'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as LeaderboardEntry);
  } catch {
    return [];
  }
}

export async function syncLeaderboardSnapshot(params: {
  profile: UserProfile;
  holdings: Holding[];
  stocks: StockItem[];
  tradesCount: number;
}): Promise<void> {
  const { profile, holdings, stocks, tradesCount } = params;
  const priceMap = new Map(stocks.map((s) => [s.symbol, getInrUnitPrice(s)]));
  const holdingsValue = holdings.reduce((acc, h) => {
    const price = priceMap.get(h.symbol) ?? h.avgPrice;
    return acc + h.quantity * price;
  }, 0);
  const totalValue = Number((profile.virtualBalance + holdingsValue).toFixed(2));
  const profitAmount = Number((totalValue - profile.startingBalance).toFixed(2));
  const pct = profile.startingBalance > 0 ? (profitAmount / profile.startingBalance) * 100 : 0;

  try {
    await setDoc(
      doc(db, 'leaderboard', profile.uid),
      {
        uid: profile.uid,
        username: cleanUsername(profile.username),
        photoURL: sanitizeImageUrl(profile.photoURL) || BRAND_ASSETS.defaultAvatar,
        totalValue: Math.max(0, totalValue),
        weeklyReturnPct: Number((pct * 0.72).toFixed(2)),
        monthlyReturnPct: Number(pct.toFixed(2)),
        profitAmount,
        tradesCount: Math.max(0, tradesCount),
        badge: pct >= 10 ? 'Pro Trader' : pct > 0 ? 'Green Streak' : 'Rising Trader',
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  } catch {
    // Non-blocking leaderboard sync
  }
}

export async function executeVirtualBuy(params: {
  profile: UserProfile;
  stock: StockItem;
  quantity: number;
  existingHolding?: Holding;
  allHoldings: Holding[];
  allStocks: StockItem[];
  tradesCount: number;
}): Promise<{ newBalance: number; newTotalInvested: number; updatedHolding: Holding }> {
  const { profile, stock, quantity, existingHolding, allHoldings, allStocks, tradesCount } = params;
  const isFractional = isUsdQuoted(stock);
  const qty = isFractional ? Number(quantity.toFixed(2)) : Math.floor(quantity);
  if (!Number.isFinite(qty) || qty < (isFractional ? 0.01 : 1)) {
    throw new Error(
      isFractional
        ? 'Quantity must be at least 0.01 oz.'
        : 'Quantity must be a positive whole number.',
    );
  }
  const unitInrPrice = getInrUnitPrice(stock);
  const totalCost = Number((qty * unitInrPrice).toFixed(2));
  if (totalCost > profile.virtualBalance) {
    throw new Error('Insufficient virtual balance for this purchase.');
  }

  const newBalance = Number((profile.virtualBalance - totalCost).toFixed(2));
  const newTotalInvested = Number((profile.totalInvested + totalCost).toFixed(2));
  const prevQty = existingHolding?.quantity ?? 0;
  const prevCost = existingHolding ? existingHolding.quantity * existingHolding.avgPrice : 0;
  const nextQty = Number((prevQty + qty).toFixed(4));
  const nextAvg = Number(((prevCost + totalCost) / nextQty).toFixed(2));

  const batch = writeBatch(db);
  batch.update(doc(db, 'users', profile.uid), {
    virtualBalance: newBalance,
    totalInvested: newTotalInvested,
    updatedAt: serverTimestamp(),
  });

  const holdingRef = doc(db, 'users', profile.uid, 'holdings', stock.symbol);
  if (existingHolding) {
    batch.update(holdingRef, {
      quantity: nextQty,
      avgPrice: nextAvg,
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.set(holdingRef, {
      uid: profile.uid,
      symbol: stock.symbol,
      companyName: stock.name.slice(0, 80),
      exchange: stock.exchange.slice(0, 16),
      quantity: nextQty,
      avgPrice: nextAvg,
      sector: stock.sector.slice(0, 40),
      updatedAt: serverTimestamp(),
    });
  }

  const txId = makeId('buy');
  batch.set(doc(db, 'users', profile.uid, 'transactions', txId), {
    uid: profile.uid,
    symbol: stock.symbol,
    companyName: stock.name.slice(0, 80),
    type: 'BUY',
    quantity: qty,
    price: Number(unitInrPrice.toFixed(2)),
    totalAmount: totalCost,
    status: 'COMPLETED',
    createdAt: serverTimestamp(),
  });

  const unitLabel = getUnitLabel(stock, qty);
  const notifId = makeId('notif');
  batch.set(doc(db, 'users', profile.uid, 'notifications', notifId), {
    uid: profile.uid,
    title: `Bought ${qty} ${unitLabel} ${stock.symbol}`,
    message: `Simulated purchase executed at ${formatAssetPrice(stock, true)} per ${unitLabel === 'shares' ? 'share' : unitLabel} (Total: ₹${totalCost.toLocaleString('en-IN')}).`,
    type: 'BUY',
    read: false,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${profile.uid}/holdings/${stock.symbol}`);
  }

  const updatedHolding: Holding = {
    uid: profile.uid,
    symbol: stock.symbol,
    companyName: stock.name,
    exchange: stock.exchange,
    quantity: nextQty,
    avgPrice: nextAvg,
    sector: stock.sector,
  };

  const nextHoldings = existingHolding
    ? allHoldings.map((h) => (h.symbol === stock.symbol ? updatedHolding : h))
    : [...allHoldings, updatedHolding];

  await syncLeaderboardSnapshot({
    profile: { ...profile, virtualBalance: newBalance, totalInvested: newTotalInvested },
    holdings: nextHoldings,
    stocks: allStocks,
    tradesCount: tradesCount + 1,
  });

  return { newBalance, newTotalInvested, updatedHolding };
}

export async function executeVirtualSell(params: {
  profile: UserProfile;
  stock: StockItem;
  quantity: number;
  holding: Holding;
  allHoldings: Holding[];
  allStocks: StockItem[];
  tradesCount: number;
}): Promise<{ newBalance: number; newTotalInvested: number; remainingHolding: Holding | null }> {
  const { profile, stock, quantity, holding, allHoldings, allStocks, tradesCount } = params;
  const isFractional = isUsdQuoted(stock);
  const qty = isFractional ? Number(quantity.toFixed(2)) : Math.floor(quantity);
  if (!Number.isFinite(qty) || qty < (isFractional ? 0.01 : 1)) {
    throw new Error(
      isFractional
        ? 'Quantity must be at least 0.01 oz.'
        : 'Quantity must be a positive whole number.',
    );
  }
  const unitLabel = getUnitLabel(stock, holding.quantity);
  if (qty > holding.quantity + 0.0001) {
    throw new Error(`You only own ${holding.quantity} ${unitLabel} of ${stock.symbol}.`);
  }

  const unitInrPrice = getInrUnitPrice(stock);
  const saleValue = Number((qty * unitInrPrice).toFixed(2));
  const releasedCost = Number((qty * holding.avgPrice).toFixed(2));
  const newBalance = Number((profile.virtualBalance + saleValue).toFixed(2));
  const newTotalInvested = Math.max(0, Number((profile.totalInvested - releasedCost).toFixed(2)));
  const remainingQty = Math.max(0, Number((holding.quantity - qty).toFixed(4)));

  const batch = writeBatch(db);
  batch.update(doc(db, 'users', profile.uid), {
    virtualBalance: newBalance,
    totalInvested: newTotalInvested,
    updatedAt: serverTimestamp(),
  });

  const holdingRef = doc(db, 'users', profile.uid, 'holdings', stock.symbol);
  if (remainingQty <= 0) {
    batch.delete(holdingRef);
  } else {
    batch.update(holdingRef, {
      quantity: remainingQty,
      avgPrice: holding.avgPrice,
      updatedAt: serverTimestamp(),
    });
  }

  const txId = makeId('sell');
  batch.set(doc(db, 'users', profile.uid, 'transactions', txId), {
    uid: profile.uid,
    symbol: stock.symbol,
    companyName: stock.name.slice(0, 80),
    type: 'SELL',
    quantity: qty,
    price: Number(unitInrPrice.toFixed(2)),
    totalAmount: saleValue,
    status: 'COMPLETED',
    createdAt: serverTimestamp(),
  });

  const notifId = makeId('notif');
  batch.set(doc(db, 'users', profile.uid, 'notifications', notifId), {
    uid: profile.uid,
    title: `Sold ${qty} ${unitLabel} ${stock.symbol}`,
    message: `Simulated sale executed at ${formatAssetPrice(stock, true)} per ${unitLabel === 'shares' ? 'share' : unitLabel} (Proceeds: ₹${saleValue.toLocaleString('en-IN')}).`,
    type: 'SELL',
    read: false,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${profile.uid}/holdings/${stock.symbol}`);
  }

  const remainingHolding: Holding | null =
    remainingQty > 0 ? { ...holding, quantity: remainingQty } : null;

  const nextHoldings = remainingHolding
    ? allHoldings.map((h) => (h.symbol === stock.symbol ? remainingHolding : h))
    : allHoldings.filter((h) => h.symbol !== stock.symbol);

  await syncLeaderboardSnapshot({
    profile: { ...profile, virtualBalance: newBalance, totalInvested: newTotalInvested },
    holdings: nextHoldings,
    stocks: allStocks,
    tradesCount: tradesCount + 1,
  });

  return { newBalance, newTotalInvested, remainingHolding };
}

export async function claimVirtualPracticeFunds(params: {
  profile: UserProfile;
  amount: number;
  allHoldings: Holding[];
  allStocks: StockItem[];
  tradesCount: number;
}): Promise<number> {
  const { profile, amount, allHoldings, allStocks, tradesCount } = params;
  const safeAmt = Math.min(50000, Math.max(1000, Math.round(amount)));
  const newBalance = Math.min(10000000, Number((profile.virtualBalance + safeAmt).toFixed(2)));

  const batch = writeBatch(db);
  batch.update(doc(db, 'users', profile.uid), {
    virtualBalance: newBalance,
    totalInvested: profile.totalInvested,
    updatedAt: serverTimestamp(),
  });
  const txId = makeId('topup');
  batch.set(doc(db, 'users', profile.uid, 'transactions', txId), {
    uid: profile.uid,
    symbol: 'VIRTUAL',
    companyName: 'Simulated Practice Credit',
    type: 'VIRTUAL_TOPUP',
    quantity: 1,
    price: safeAmt,
    totalAmount: safeAmt,
    status: 'COMPLETED',
    createdAt: serverTimestamp(),
  });
  const notifId = makeId('notif');
  batch.set(doc(db, 'users', profile.uid, 'notifications', notifId), {
    uid: profile.uid,
    title: 'Virtual Funds Added',
    message: `₹${safeAmt.toLocaleString('en-IN')} in simulated paper trading funds added. No real money is involved.`,
    type: 'REWARD',
    read: false,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${profile.uid}`);
  }

  await syncLeaderboardSnapshot({
    profile: { ...profile, virtualBalance: newBalance },
    holdings: allHoldings,
    stocks: allStocks,
    tradesCount,
  });

  return newBalance;
}

export async function toggleWatchlistSymbol(uid: string, symbol: string, isCurrentlySaved: boolean): Promise<void> {
  const ref = doc(db, 'users', uid, 'watchlist', symbol);
  try {
    if (isCurrentlySaved) {
      await deleteDoc(ref);
    } else {
      await setDoc(ref, {
        uid,
        symbol,
        addedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}/watchlist/${symbol}`);
  }
}

export async function markNotificationRead(uid: string, notifId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', uid, 'notifications', notifId), {
      read: true,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}/notifications/${notifId}`);
  }
}

export async function markAllNotificationsRead(uid: string, ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const batch = writeBatch(db);
  ids.forEach((id) => {
    batch.update(doc(db, 'users', uid, 'notifications', id), { read: true });
  });
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}/notifications`);
  }
}

export async function clearAllNotifications(uid: string, ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const batch = writeBatch(db);
  ids.forEach((id) => {
    batch.delete(doc(db, 'users', uid, 'notifications', id));
  });
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}/notifications`);
  }
}

export async function saveLessonProgress(params: {
  uid: string;
  courseId: string;
  completedLessons: string[];
  totalLessons: number;
  existing?: LearningProgress;
}): Promise<LearningProgress> {
  const { uid, courseId, completedLessons, totalLessons, existing } = params;
  const bounded = Array.from(new Set(completedLessons)).slice(0, 50);
  const quizScore = existing?.quizScore ?? 0;
  const quizPassed = existing?.quizPassed ?? false;
  const completed = bounded.length >= totalLessons && quizPassed;

  const ref = doc(db, 'users', uid, 'learningProgress', courseId);
  try {
    await setDoc(ref, {
      uid,
      courseId,
      completedLessons: bounded,
      quizScore,
      quizPassed,
      completed,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}/learningProgress/${courseId}`);
  }

  return { uid, courseId, completedLessons: bounded, quizScore, quizPassed, completed };
}

export async function submitQuizResult(params: {
  uid: string;
  course: CourseItem;
  correctAnswers: number;
  totalQuestions: number;
  existing?: LearningProgress;
}): Promise<{ progress: LearningProgress; passed: boolean; score: number }> {
  const { uid, course, correctAnswers, totalQuestions, existing } = params;
  const score = Math.round((correctAnswers / Math.max(1, totalQuestions)) * 100);
  const passed = score >= 60;
  const completedLessons = existing?.completedLessons ?? [];
  const nextCompleted = passed && completedLessons.length >= course.lessons.length;

  const batch = writeBatch(db);
  const resultId = makeId('quiz');
  batch.set(doc(db, 'users', uid, 'quizResults', resultId), {
    uid,
    courseId: course.id,
    score,
    totalQuestions,
    correctAnswers,
    passed,
    createdAt: serverTimestamp(),
  });

  batch.set(doc(db, 'users', uid, 'learningProgress', course.id), {
    uid,
    courseId: course.id,
    completedLessons: completedLessons.slice(0, 50),
    quizScore: Math.max(existing?.quizScore ?? 0, score),
    quizPassed: Boolean(existing?.quizPassed || passed),
    completed: Boolean(existing?.completed || nextCompleted),
    updatedAt: serverTimestamp(),
  });

  if (passed) {
    const notifId = makeId('learn');
    batch.set(doc(db, 'users', uid, 'notifications', notifId), {
      uid,
      title: `Quiz Passed: ${course.title}`,
      message: `Great job! You scored ${score}% (${correctAnswers}/${totalQuestions}) on ${course.title}.`,
      type: 'LEARN',
      read: false,
      createdAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}/quizResults/${resultId}`);
  }

  return {
    passed,
    score,
    progress: {
      uid,
      courseId: course.id,
      completedLessons,
      quizScore: Math.max(existing?.quizScore ?? 0, score),
      quizPassed: Boolean(existing?.quizPassed || passed),
      completed: Boolean(existing?.completed || nextCompleted),
    },
  };
}

export async function updateUserProfileDetails(params: {
  profile: UserProfile;
  username: string;
  displayName: string;
  photoURL: string;
}): Promise<UserProfile> {
  const { profile, username, displayName, photoURL } = params;
  const safeUsername = cleanUsername(username);
  const safeDisplay = cleanUsername(displayName).slice(0, 60);
  const safePhoto = sanitizeImageUrl(photoURL) || BRAND_ASSETS.defaultAvatar;

  try {
    await updateDoc(doc(db, 'users', profile.uid), {
      username: safeUsername,
      displayName: safeDisplay,
      photoURL: safePhoto,
      updatedAt: serverTimestamp(),
    });
    await setDoc(
      doc(db, 'leaderboard', profile.uid),
      { username: safeUsername, photoURL: safePhoto, updatedAt: serverTimestamp() },
      { merge: true },
    ).catch(() => {});
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${profile.uid}`);
  }

  return { ...profile, username: safeUsername, displayName: safeDisplay, photoURL: safePhoto };
}

// --- Admin Backend-Enforced Operations ---
export async function adminLoadAllUsers(): Promise<UserProfile[]> {
  try {
    const q = query(collection(db, 'users'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function adminUpdateUserAccount(
  userId: string,
  updates: Partial<Pick<UserProfile, 'status' | 'virtualBalance' | 'role'>>,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', userId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
  }
}

export async function adminUpsertStock(stock: StockItem): Promise<void> {
  const symbol = stock.symbol.toUpperCase().replace(/[^A-Z0-9_\-]/g, '').slice(0, 20);
  try {
    await setDoc(doc(db, 'stocks', symbol), {
      symbol,
      name: stock.name.trim().slice(0, 80),
      exchange: stock.exchange.trim().slice(0, 16),
      sector: stock.sector.trim().slice(0, 40),
      price: Number(stock.price),
      previousClose: Number(stock.previousClose),
      open: Number(stock.open),
      high: Number(stock.high),
      low: Number(stock.low),
      volume: stock.volume.trim().slice(0, 24) || '1.0M',
      marketCap: stock.marketCap.trim().slice(0, 32) || '₹1.0L Cr',
      peRatio: Number(stock.peRatio) || 20,
      week52High: Number(stock.week52High) || stock.high,
      week52Low: Number(stock.week52Low) || stock.low,
      color: stock.color.trim().slice(0, 24) || '#7c3aed',
      logoText: stock.logoText.trim().slice(0, 6) || symbol.slice(0, 3),
      about: stock.about.trim().slice(0, 600),
      active: Boolean(stock.active),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `stocks/${symbol}`);
  }
}

export async function adminSeedCatalog(stocks: StockItem[], courses: CourseItem[]): Promise<void> {
  const batch = writeBatch(db);
  stocks.slice(0, 20).forEach((s) => {
    batch.set(doc(db, 'stocks', s.symbol), { ...s, updatedAt: serverTimestamp() });
  });
  courses.slice(0, 10).forEach((c) => {
    batch.set(doc(db, 'courses', c.id), { ...c, updatedAt: serverTimestamp() });
  });
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'stocks/seed');
  }
}

export async function adminUpsertCourse(course: CourseItem): Promise<void> {
  const id = course.id.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 64);
  try {
    await setDoc(doc(db, 'courses', id), {
      ...course,
      id,
      title: course.title.trim().slice(0, 100),
      description: course.description.trim().slice(0, 400),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `courses/${id}`);
  }
}

export async function adminCreateAnnouncement(params: {
  title: string;
  message: string;
  priority: 'normal' | 'high';
  adminUid: string;
}): Promise<AnnouncementItem> {
  const id = makeId('ann');
  try {
    await setDoc(doc(db, 'announcements', id), {
      title: params.title.trim().slice(0, 100),
      message: params.message.trim().slice(0, 500),
      priority: params.priority,
      createdBy: params.adminUid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `announcements/${id}`);
  }
  return {
    id,
    title: params.title.trim(),
    message: params.message.trim(),
    priority: params.priority,
    createdBy: params.adminUid,
  };
}

export async function adminDeleteAnnouncement(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'announcements', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `announcements/${id}`);
  }
}

export async function adminSendUserNotification(params: {
  targetUid: string;
  title: string;
  message: string;
  type: NotificationItem['type'];
}): Promise<void> {
  const notifId = makeId('adm');
  try {
    await setDoc(doc(db, 'users', params.targetUid, 'notifications', notifId), {
      uid: params.targetUid,
      title: params.title.trim().slice(0, 100),
      message: params.message.trim().slice(0, 400),
      type: params.type,
      read: false,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `users/${params.targetUid}/notifications/${notifId}`);
  }
}

export async function adminSaveAppConfig(config: AppConfig): Promise<void> {
  try {
    await setDoc(doc(db, 'appConfig', 'settings'), {
      defaultVirtualBalance: Number(config.defaultVirtualBalance),
      maxVirtualTopUp: Number(config.maxVirtualTopUp),
      maintenanceMode: Boolean(config.maintenanceMode),
      simulatorVolatility: Number(config.simulatorVolatility),
      bannerTitle: config.bannerTitle.trim().slice(0, 80),
      bannerSubtitle: config.bannerSubtitle.trim().slice(0, 120),
      leaderboardEnabled: Boolean(config.leaderboardEnabled),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'appConfig/settings');
  }
}

export async function adminDeleteLeaderboardEntry(uid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'leaderboard', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `leaderboard/${uid}`);
  }
}

export async function adminGrantAdminRole(targetUid: string, grantedByUid: string): Promise<void> {
  try {
    await setDoc(doc(db, 'admins', targetUid), {
      uid: targetUid,
      grantedBy: grantedByUid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `admins/${targetUid}`);
  }
}

export async function adminRevokeAdminRole(targetUid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'admins', targetUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `admins/${targetUid}`);
  }
}
