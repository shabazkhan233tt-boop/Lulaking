import React from 'react';
import { Award, CheckCircle2, Gift, Plus, Trophy } from 'lucide-react';
import { CourseItem, LearningProgress, TransactionRecord } from '../types/trading';
import { formatINR } from '../data/seedData';

interface RewardsScreenProps {
  maxTopUp: number;
  transactions: TransactionRecord[];
  courses: CourseItem[];
  learningProgress: Record<string, LearningProgress>;
  watchlistCount: number;
  onClaimTopUp: () => void;
}

export function RewardsScreen({
  maxTopUp,
  transactions,
  courses,
  learningProgress,
  watchlistCount,
  onClaimTopUp,
}: RewardsScreenProps) {
  const tradesCount = transactions.filter((t) => t.type === 'BUY' || t.type === 'SELL').length;
  const completedCourses = courses.filter((c) => learningProgress[c.id]?.completed).length;
  const quizzesPassed = Object.values(learningProgress).filter((p) => p.quizPassed).length;

  const milestones = [
    {
      title: 'First Virtual Trade',
      desc: 'Place your first simulated Buy or Sell order',
      done: tradesCount >= 1,
      progress: `${Math.min(1, tradesCount)}/1`,
    },
    {
      title: 'Active Paper Trader',
      desc: 'Complete 5 simulated stock transactions',
      done: tradesCount >= 5,
      progress: `${Math.min(5, tradesCount)}/5`,
    },
    {
      title: 'Market Watcher',
      desc: 'Add at least 3 stocks to your personal Watchlist',
      done: watchlistCount >= 3,
      progress: `${Math.min(3, watchlistCount)}/3`,
    },
    {
      title: 'Quiz Scholar',
      desc: 'Pass any Learning Centre course quiz with 60%+',
      done: quizzesPassed >= 1,
      progress: `${Math.min(1, quizzesPassed)}/1`,
    },
    {
      title: 'Course Graduate',
      desc: 'Complete all lessons and quiz in a course',
      done: completedCourses >= 1,
      progress: `${Math.min(1, completedCourses)}/1`,
    },
  ];

  const unlocked = milestones.filter((m) => m.done).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Rewards &amp; Milestones
        </h1>
        <p className="text-xs sm:text-sm text-zinc-400 mt-1">
          Earn educational badges and refill simulated practice credits
        </p>
      </div>

      <div className="primum-balance-card rounded-3xl border border-purple-500/35 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-orange-500/20 border border-orange-400/35 flex items-center justify-center shrink-0">
            <Gift className="w-7 h-7 text-orange-400" />
          </div>
          <div>
            <p className="text-xs text-zinc-300">Simulated Learning Credit</p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
              Need more practice funds?
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Add up to {formatINR(maxTopUp)} virtual rupees · strictly educational paper money
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClaimTopUp}
          className="min-h-[46px] px-5 rounded-xl primum-cta-glow text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Claim Virtual Funds
        </button>
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            Achievements
          </h2>
          <span className="text-xs text-zinc-400 tabular-nums">
            {unlocked}/{milestones.length} unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {milestones.map((m) => (
            <div
              key={m.title}
              className={`rounded-2xl p-4 border flex items-start justify-between gap-3 ${
                m.done
                  ? 'bg-emerald-500/8 border-emerald-500/35'
                  : 'bg-[#12101c] border-[#261f3b]'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    m.done ? 'bg-emerald-500/20 text-emerald-400' : 'bg-[#1b152c] text-zinc-500'
                  }`}
                >
                  {m.done ? <CheckCircle2 className="w-5 h-5" /> : <Award className="w-5 h-5" />}
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{m.title}</p>
                  <p className="text-xs text-zinc-400 mt-0.5">{m.desc}</p>
                </div>
              </div>
              <span className="text-xs font-mono font-semibold text-zinc-300 tabular-nums shrink-0">
                {m.done ? 'Done' : m.progress}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
