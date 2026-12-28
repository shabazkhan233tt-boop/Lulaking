import { Timestamp } from 'firebase/firestore';

export type AppScreen =
  | 'splash'
  | 'auth'
  | 'home'
  | 'markets'
  | 'stock-detail'
  | 'portfolio'
  | 'learn'
  | 'profile'
  | 'leaderboard'
  | 'notifications'
  | 'rewards'
  | 'admin';

export type TimeRange = '1m' | '5m' | '10m' | '15m' | '30m' | '1H' | '1D' | '1W' | '1M' | '3M' | '1Y' | 'ALL';

export interface UserProfile {
  uid: string;
  email: string;
  username: string;
  displayName: string;
  photoURL?: string;
  virtualBalance: number;
  startingBalance: number;
  totalInvested: number;
  role: 'user' | 'admin';
  status: 'active' | 'suspended';
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface LeaderboardEntry {
  uid: string;
  username: string;
  photoURL?: string;
  totalValue: number;
  weeklyReturnPct: number;
  monthlyReturnPct: number;
  profitAmount: number;
  tradesCount: number;
  badge?: string;
  updatedAt?: Timestamp | null;
}

export interface Holding {
  uid: string;
  symbol: string;
  companyName: string;
  exchange: string;
  quantity: number;
  avgPrice: number;
  sector: string;
  updatedAt?: Timestamp | null;
}

export interface TransactionRecord {
  id: string;
  uid: string;
  symbol: string;
  companyName: string;
  type: 'BUY' | 'SELL' | 'VIRTUAL_TOPUP';
  quantity: number;
  price: number;
  totalAmount: number;
  status: 'COMPLETED';
  createdAt?: Timestamp | null;
}

export interface WatchlistItem {
  uid: string;
  symbol: string;
  addedAt?: Timestamp | null;
}

export interface NotificationItem {
  id: string;
  uid: string;
  title: string;
  message: string;
  type: 'BUY' | 'SELL' | 'LEARN' | 'ADMIN' | 'REWARD';
  read: boolean;
  createdAt?: Timestamp | null;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  message: string;
  priority: 'normal' | 'high';
  createdBy: string;
  createdAt?: Timestamp | null;
}

export interface StockItem {
  symbol: string;
  name: string;
  exchange: string;
  sector: string;
  price: number;
  previousClose: number;
  open: number;
  high: number;
  low: number;
  volume: string;
  marketCap: string;
  peRatio: number;
  week52High: number;
  week52Low: number;
  color: string;
  logoText: string;
  about: string;
  active: boolean;
  updatedAt?: Timestamp | null;
}

export interface CandlePoint {
  label: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface CourseLesson {
  id: string;
  title: string;
  duration: string;
  summary: string;
  keyTakeaways: string[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CourseItem {
  id: string;
  title: string;
  description: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  durationMinutes: number;
  category: string;
  order: number;
  lessons: CourseLesson[];
  quiz: QuizQuestion[];
  published: boolean;
  updatedAt?: Timestamp | null;
}

export interface LearningProgress {
  uid: string;
  courseId: string;
  completedLessons: string[];
  quizScore: number;
  quizPassed: boolean;
  completed: boolean;
  updatedAt?: Timestamp | null;
}

export interface QuizResult {
  id: string;
  uid: string;
  courseId: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  passed: boolean;
  createdAt?: Timestamp | null;
}

export interface AppConfig {
  defaultVirtualBalance: number;
  maxVirtualTopUp: number;
  maintenanceMode: boolean;
  simulatorVolatility: number;
  bannerTitle: string;
  bannerSubtitle: string;
  leaderboardEnabled: boolean;
  updatedAt?: Timestamp | null;
}
