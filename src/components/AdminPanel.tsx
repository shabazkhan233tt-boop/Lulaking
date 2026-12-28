import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Database,
  Megaphone,
  Save,
  Settings,
  Shield,
  Trash2,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react';
import {
  AnnouncementItem,
  AppConfig,
  CourseItem,
  LeaderboardEntry,
  StockItem,
  UserProfile,
} from '../types/trading';
import { formatINR, INITIAL_COURSES, INITIAL_STOCKS, isUsdQuoted } from '../data/seedData';
import {
  adminCreateAnnouncement,
  adminDeleteAnnouncement,
  adminDeleteLeaderboardEntry,
  adminGrantAdminRole,
  adminLoadAllUsers,
  adminRevokeAdminRole,
  adminSaveAppConfig,
  adminSeedCatalog,
  adminSendUserNotification,
  adminUpdateUserAccount,
  adminUpsertCourse,
  adminUpsertStock,
} from '../lib/tradingService';

interface AdminPanelProps {
  adminUid: string;
  isAdmin: boolean;
  stocks: StockItem[];
  courses: CourseItem[];
  announcements: AnnouncementItem[];
  leaderboard: LeaderboardEntry[];
  config: AppConfig;
  onRefreshData: () => Promise<void>;
}

type AdminTab = 'analytics' | 'users' | 'stocks' | 'courses' | 'notifications' | 'leaderboard' | 'config';

export function AdminPanel({
  adminUid,
  isAdmin,
  stocks,
  courses,
  announcements,
  leaderboard,
  config,
  onRefreshData,
}: AdminPanelProps) {
  const [tab, setTab] = useState<AdminTab>('analytics');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [statusMsg, setStatusMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');
  const [busy, setBusy] = useState(false);

  // Stock editor state
  const [editSymbol, setEditSymbol] = useState(stocks[0]?.symbol || 'TCS');
  const [editPrice, setEditPrice] = useState(String(stocks[0]?.price || 3245.75));
  const [editPrevClose, setEditPrevClose] = useState(String(stocks[0]?.previousClose || 3111.55));

  // Announcement & direct notif state
  const [annTitle, setAnnTitle] = useState('');
  const [annMsg, setAnnMsg] = useState('');
  const [annPriority, setAnnPriority] = useState<'normal' | 'high'>('normal');
  const [targetUserUid, setTargetUserUid] = useState('');
  const [directTitle, setDirectTitle] = useState('');
  const [directMsg, setDirectMsg] = useState('');

  // New course state
  const [courseTitle, setCourseTitle] = useState('');
  const [courseDesc, setCourseDesc] = useState('');
  const [courseLevel, setCourseLevel] = useState<CourseItem['level']>('Beginner');

  // App config editor
  const [cfg, setCfg] = useState<AppConfig>(config);

  useEffect(() => {
    setCfg(config);
  }, [config]);

  useEffect(() => {
    if (!isAdmin) return;
    adminLoadAllUsers()
      .then((list) => {
        setUsers(list);
        if (list[0]) setTargetUserUid((prev) => prev || list[0].uid);
      })
      .catch((err) => {
        setErrMsg(err instanceof Error ? err.message : 'Unable to load users.');
      });
  }, [isAdmin]);

  useEffect(() => {
    const found = stocks.find((s) => s.symbol === editSymbol);
    if (found) {
      setEditPrice(String(found.price));
      setEditPrevClose(String(found.previousClose));
    }
  }, [editSymbol, stocks]);

  if (!isAdmin) {
    return (
      <div className="rounded-3xl bg-[#12101c] border border-red-500/35 p-10 text-center">
        <Shield className="w-10 h-10 text-red-400 mx-auto mb-3" />
        <h1 className="font-display text-xl font-bold text-white">Access Restricted</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Administrator permissions are verified by backend database security rules. Your account does not have admin access.
        </p>
      </div>
    );
  }

  const runAction = async (label: string, fn: () => Promise<void>) => {
    setStatusMsg('');
    setErrMsg('');
    setBusy(true);
    try {
      await fn();
      setStatusMsg(label);
      await onRefreshData();
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : 'Operation denied or failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleSeedCatalog = () =>
    runAction('Seeded simulated stocks and courses to Firestore.', async () => {
      await adminSeedCatalog(INITIAL_STOCKS, INITIAL_COURSES);
    });

  const handleUpdateStock = (e: React.FormEvent) => {
    e.preventDefault();
    const target = stocks.find((s) => s.symbol === editSymbol);
    const price = Number(editPrice);
    const prev = Number(editPrevClose);
    if (!target || !Number.isFinite(price) || price <= 0 || !Number.isFinite(prev) || prev <= 0) {
      setErrMsg('Please enter valid positive numbers for price and previous close.');
      return;
    }
    runAction(`Updated simulated quote for ${target.symbol}.`, async () => {
      await adminUpsertStock({
        ...target,
        price,
        previousClose: prev,
        high: Math.max(target.high, price),
        low: Math.min(target.low, price),
      });
    });
  };

  const handleToggleUserStatus = (u: UserProfile) => {
    const nextStatus = u.status === 'active' ? 'suspended' : 'active';
    runAction(`Set ${u.username} status to ${nextStatus}.`, async () => {
      await adminUpdateUserAccount(u.uid, { status: nextStatus });
      setUsers((prev) => prev.map((x) => (x.uid === u.uid ? { ...x, status: nextStatus } : x)));
    });
  };

  const handleToggleAdmin = (u: UserProfile) => {
    const nextRole = u.role === 'admin' ? 'user' : 'admin';
    runAction(`${u.username} role updated to ${nextRole}.`, async () => {
      if (nextRole === 'admin') {
        await adminGrantAdminRole(u.uid, adminUid);
      } else {
        await adminRevokeAdminRole(u.uid);
      }
      await adminUpdateUserAccount(u.uid, { role: nextRole });
      setUsers((prev) => prev.map((x) => (x.uid === u.uid ? { ...x, role: nextRole } : x)));
    });
  };

  const handleResetBalance = (u: UserProfile) => {
    runAction(`Reset ${u.username}'s virtual cash to ${formatINR(cfg.defaultVirtualBalance)}.`, async () => {
      await adminUpdateUserAccount(u.uid, { virtualBalance: cfg.defaultVirtualBalance });
      setUsers((prev) =>
        prev.map((x) => (x.uid === u.uid ? { ...x, virtualBalance: cfg.defaultVirtualBalance } : x)),
      );
    });
  };

  const handlePostAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annMsg.trim()) return;
    runAction('Published global announcement.', async () => {
      await adminCreateAnnouncement({
        title: annTitle,
        message: annMsg,
        priority: annPriority,
        adminUid,
      });
      setAnnTitle('');
      setAnnMsg('');
    });
  };

  const handleDirectNotification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUserUid || !directTitle.trim() || !directMsg.trim()) return;
    runAction('Sent direct notification to user.', async () => {
      await adminSendUserNotification({
        targetUid: targetUserUid,
        title: directTitle,
        message: directMsg,
        type: 'ADMIN',
      });
      setDirectTitle('');
      setDirectMsg('');
    });
  };

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseTitle.trim() || !courseDesc.trim()) return;
    const slug = courseTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40) || `course-${Date.now()}`;
    runAction(`Added course "${courseTitle.trim()}".`, async () => {
      await adminUpsertCourse({
        id: slug,
        title: courseTitle.trim(),
        description: courseDesc.trim(),
        level: courseLevel,
        durationMinutes: 20,
        category: 'Admin Module',
        order: courses.length + 1,
        published: true,
        lessons: [
          {
            id: `${slug}-l1`,
            title: 'Core Concept Overview',
            duration: '10 min',
            summary: courseDesc.trim(),
            keyTakeaways: [
              'Understand the simulated market concept before placing virtual trades.',
              'Review your risk limits and average entry price.',
            ],
          },
        ],
        quiz: [
          {
            id: `${slug}-q1`,
            question: `What is the primary focus of ${courseTitle.trim()}?`,
            options: [
              'Disciplined virtual trading education',
              'Real-money deposits',
              'Guaranteed profits',
              'Skipping risk management',
            ],
            correctIndex: 0,
            explanation: 'All PRIMUM TRADE modules focus on safe, disciplined trading education.',
          },
        ],
      });
      setCourseTitle('');
      setCourseDesc('');
    });
  };

  const tabs: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'stocks', label: 'Stocks', icon: TrendingUp },
    { id: 'courses', label: 'Courses', icon: BookOpen },
    { id: 'notifications', label: 'Alerts', icon: Megaphone },
    { id: 'leaderboard', label: 'Rankings', icon: Trophy },
    { id: 'config', label: 'Config', icon: Settings },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
            <Shield className="w-6 h-6 text-purple-400" />
            Admin Control Panel
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Secured by backend Firestore Security Rules · No admin credentials stored in client code
          </p>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={handleSeedCatalog}
          className="min-h-[42px] px-4 rounded-xl bg-purple-600/20 border border-purple-500/40 text-purple-200 hover:bg-purple-600/35 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <Database className="w-4 h-4" />
          Sync Default Catalog
        </button>
      </div>

      {statusMsg && (
        <div className="rounded-xl bg-emerald-500/12 border border-emerald-500/35 px-4 py-3 text-xs text-emerald-200">
          {statusMsg}
        </div>
      )}
      {errMsg && (
        <div className="rounded-xl bg-red-500/12 border border-red-500/35 px-4 py-3 text-xs text-red-200">
          {errMsg}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer ${
                tab === t.id
                  ? 'bg-purple-600 text-white'
                  : 'bg-[#12101c] border border-[#261f3b] text-zinc-300 hover:border-purple-500/40'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* ANALYTICS */}
      {tab === 'analytics' && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Registered Users', val: users.length },
            { label: 'Simulated Stocks', val: stocks.length },
            { label: 'Learning Courses', val: courses.length },
            { label: 'Leaderboard Entries', val: leaderboard.length },
          ].map((k) => (
            <div key={k.label} className="rounded-2xl bg-[#12101c] border border-[#261f3b] p-5">
              <p className="text-xs text-zinc-400">{k.label}</p>
              <p className="font-display text-3xl font-extrabold text-white tabular-nums mt-1">
                {k.val}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* USERS MANAGEMENT */}
      {tab === 'users' && (
        <div className="rounded-3xl bg-[#12101c] border border-[#261f3b] divide-y divide-[#211936] overflow-hidden">
          {users.length === 0 ? (
            <p className="p-8 text-center text-sm text-zinc-400">No users loaded yet.</p>
          ) : (
            users.map((u) => (
              <div
                key={u.uid}
                className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-white truncate">
                    {u.username}{' '}
                    <span className="text-xs font-normal text-purple-300">
                      · {u.role} · {u.status}
                    </span>
                  </p>
                  <p className="text-xs text-zinc-400 truncate tabular-nums">
                    {u.email} · Cash: {formatINR(u.virtualBalance)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleResetBalance(u)}
                    className="min-h-[36px] px-3 rounded-lg bg-[#1b152c] border border-[#2f2549] text-xs text-zinc-200 hover:border-purple-500 cursor-pointer"
                  >
                    Reset Balance
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleToggleUserStatus(u)}
                    className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                      u.status === 'active'
                        ? 'bg-red-500/15 border border-red-500/35 text-red-300'
                        : 'bg-emerald-500/15 border border-emerald-500/35 text-emerald-300'
                    }`}
                  >
                    {u.status === 'active' ? 'Suspend' : 'Activate'}
                  </button>
                  {u.uid !== adminUid && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleToggleAdmin(u)}
                      className="min-h-[36px] px-3 rounded-lg bg-purple-600/20 border border-purple-500/35 text-xs text-purple-200 cursor-pointer"
                    >
                      {u.role === 'admin' ? 'Revoke Admin' : 'Make Admin'}
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* STOCKS SIMULATOR MANAGEMENT */}
      {tab === 'stocks' && (
        <form
          onSubmit={handleUpdateStock}
          className="rounded-3xl bg-[#12101c] border border-[#261f3b] p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-bold text-white">Update Simulated Quote</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5" htmlFor="adm-stock">
                Symbol
              </label>
              <select
                id="adm-stock"
                value={editSymbol}
                onChange={(e) => setEditSymbol(e.target.value)}
                className="w-full min-h-[46px] rounded-xl bg-[#0c0a13] border border-[#2b2243] px-3 text-sm text-white"
              >
                {stocks.map((s) => (
                  <option key={s.symbol} value={s.symbol}>
                    {s.symbol} — {s.name}
                  </option>
                ))}
              </select>
            </div>
            {(() => {
              const isUsd = isUsdQuoted(stocks.find((s) => s.symbol === editSymbol));
              const unit = isUsd ? 'USD/oz' : '₹';
              const priceStep = isUsd ? '0.01' : '0.05';
              return (
                <>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5" htmlFor="adm-price">
                      Simulated Price ({unit})
                    </label>
                    <input
                      id="adm-price"
                      type="number"
                      step={priceStep}
                      value={editPrice}
                      onChange={(e) => setEditPrice(e.target.value)}
                      className="w-full min-h-[46px] rounded-xl bg-[#0c0a13] border border-[#2b2243] px-3 text-sm text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5" htmlFor="adm-prev">
                      Previous Close ({unit})
                    </label>
                    <input
                      id="adm-prev"
                      type="number"
                      step={priceStep}
                      value={editPrevClose}
                      onChange={(e) => setEditPrevClose(e.target.value)}
                      className="w-full min-h-[46px] rounded-xl bg-[#0c0a13] border border-[#2b2243] px-3 text-sm text-white font-mono"
                    />
                  </div>
                </>
              );
            })()}
          </div>
          <button
            type="submit"
            disabled={busy}
            className="min-h-[46px] px-6 rounded-xl primum-cta-glow text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Save Simulated Quote
          </button>
        </form>
      )}

      {/* COURSES MANAGEMENT */}
      {tab === 'courses' && (
        <div className="space-y-5">
          <form
            onSubmit={handleAddCourse}
            className="rounded-3xl bg-[#12101c] border border-[#261f3b] p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-white">Add Learning Course</h2>
            <input
              type="text"
              value={courseTitle}
              onChange={(e) => setCourseTitle(e.target.value)}
              placeholder="Course title"
              className="w-full min-h-[46px] rounded-xl bg-[#0c0a13] border border-[#2b2243] px-4 text-sm text-white"
              required
            />
            <textarea
              value={courseDesc}
              onChange={(e) => setCourseDesc(e.target.value)}
              placeholder="Course description and core learning objective"
              rows={3}
              className="w-full rounded-xl bg-[#0c0a13] border border-[#2b2243] px-4 py-3 text-sm text-white"
              required
            />
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={courseLevel}
                onChange={(e) => setCourseLevel(e.target.value as CourseItem['level'])}
                className="min-h-[44px] rounded-xl bg-[#0c0a13] border border-[#2b2243] px-3 text-sm text-white"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
              <button
                type="submit"
                disabled={busy}
                className="min-h-[44px] px-5 rounded-xl primum-cta-glow text-white text-sm font-semibold cursor-pointer"
              >
                Publish Course
              </button>
            </div>
          </form>

          <div className="rounded-3xl bg-[#12101c] border border-[#261f3b] divide-y divide-[#211936]">
            {courses.map((c) => (
              <div key={c.id} className="p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-white">{c.title}</p>
                  <p className="text-xs text-zinc-400">
                    {c.level} · {c.lessons.length} lessons · {c.published ? 'Published' : 'Hidden'}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    runAction(
                      `${c.title} ${c.published ? 'hidden' : 'published'}.`,
                      () => adminUpsertCourse({ ...c, published: !c.published }),
                    )
                  }
                  className="min-h-[38px] px-3.5 rounded-lg bg-[#1b152c] border border-[#2f2549] text-xs font-semibold text-white cursor-pointer"
                >
                  {c.published ? 'Unpublish' : 'Publish'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* NOTIFICATIONS & ANNOUNCEMENTS */}
      {tab === 'notifications' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <form
            onSubmit={handlePostAnnouncement}
            className="rounded-3xl bg-[#12101c] border border-[#261f3b] p-6 space-y-3.5"
          >
            <h2 className="font-display text-lg font-bold text-white">Broadcast Announcement</h2>
            <input
              type="text"
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="Announcement title"
              className="w-full min-h-[44px] rounded-xl bg-[#0c0a13] border border-[#2b2243] px-4 text-sm text-white"
              required
            />
            <textarea
              value={annMsg}
              onChange={(e) => setAnnMsg(e.target.value)}
              placeholder="Message visible to all learners"
              rows={3}
              className="w-full rounded-xl bg-[#0c0a13] border border-[#2b2243] px-4 py-3 text-sm text-white"
              required
            />
            <div className="flex items-center gap-3">
              <select
                value={annPriority}
                onChange={(e) => setAnnPriority(e.target.value as 'normal' | 'high')}
                className="min-h-[42px] rounded-xl bg-[#0c0a13] border border-[#2b2243] px-3 text-xs text-white"
              >
                <option value="normal">Normal Priority</option>
                <option value="high">High Priority</option>
              </select>
              <button
                type="submit"
                disabled={busy}
                className="min-h-[42px] px-5 rounded-xl primum-cta-glow text-white text-xs font-bold cursor-pointer"
              >
                Publish
              </button>
            </div>
            <div className="pt-3 border-t border-[#211936] space-y-2">
              {announcements.map((a) => (
                <div key={a.id} className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-zinc-200 truncate">{a.title}</span>
                  <button
                    type="button"
                    onClick={() =>
                      runAction('Deleted announcement.', () => adminDeleteAnnouncement(a.id))
                    }
                    className="p-2 text-red-400 hover:bg-red-500/15 rounded-lg cursor-pointer"
                    aria-label="Delete announcement"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </form>

          <form
            onSubmit={handleDirectNotification}
            className="rounded-3xl bg-[#12101c] border border-[#261f3b] p-6 space-y-3.5"
          >
            <h2 className="font-display text-lg font-bold text-white">Send Direct User Alert</h2>
            <select
              value={targetUserUid}
              onChange={(e) => setTargetUserUid(e.target.value)}
              className="w-full min-h-[44px] rounded-xl bg-[#0c0a13] border border-[#2b2243] px-3 text-sm text-white"
            >
              {users.map((u) => (
                <option key={u.uid} value={u.uid}>
                  {u.username} ({u.email})
                </option>
              ))}
            </select>
            <input
              type="text"
              value={directTitle}
              onChange={(e) => setDirectTitle(e.target.value)}
              placeholder="Notification title"
              className="w-full min-h-[44px] rounded-xl bg-[#0c0a13] border border-[#2b2243] px-4 text-sm text-white"
              required
            />
            <textarea
              value={directMsg}
              onChange={(e) => setDirectMsg(e.target.value)}
              placeholder="Direct message"
              rows={3}
              className="w-full rounded-xl bg-[#0c0a13] border border-[#2b2243] px-4 py-3 text-sm text-white"
              required
            />
            <button
              type="submit"
              disabled={busy || !targetUserUid}
              className="min-h-[42px] px-5 rounded-xl primum-cta-glow text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              Send Alert
            </button>
          </form>
        </div>
      )}

      {/* LEADERBOARD MANAGEMENT */}
      {tab === 'leaderboard' && (
        <div className="rounded-3xl bg-[#12101c] border border-[#261f3b] divide-y divide-[#211936]">
          {leaderboard.length === 0 ? (
            <p className="p-8 text-center text-sm text-zinc-400">No leaderboard entries yet.</p>
          ) : (
            leaderboard.map((entry) => (
              <div key={entry.uid} className="p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-white">{entry.username}</p>
                  <p className="text-xs text-zinc-400 tabular-nums">
                    Value {formatINR(entry.totalValue)} · Monthly {entry.monthlyReturnPct}%
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    runAction(`Removed ${entry.username} from leaderboard.`, () =>
                      adminDeleteLeaderboardEntry(entry.uid),
                    )
                  }
                  className="min-h-[38px] px-3 rounded-lg bg-red-500/15 border border-red-500/35 text-xs font-semibold text-red-300 cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* APP CONFIGURATION */}
      {tab === 'config' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runAction('Saved simulator configuration.', () => adminSaveAppConfig(cfg));
          }}
          className="rounded-3xl bg-[#12101c] border border-[#261f3b] p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-bold text-white">App Configuration</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">Default Virtual Balance (₹)</label>
              <input
                type="number"
                value={cfg.defaultVirtualBalance}
                onChange={(e) => setCfg({ ...cfg, defaultVirtualBalance: Number(e.target.value) })}
                className="w-full min-h-[44px] rounded-xl bg-[#0c0a13] border border-[#2b2243] px-4 text-sm text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">Max Virtual Top-Up (₹)</label>
              <input
                type="number"
                value={cfg.maxVirtualTopUp}
                onChange={(e) => setCfg({ ...cfg, maxVirtualTopUp: Number(e.target.value) })}
                className="w-full min-h-[44px] rounded-xl bg-[#0c0a13] border border-[#2b2243] px-4 text-sm text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">Banner Title</label>
              <input
                type="text"
                value={cfg.bannerTitle}
                onChange={(e) => setCfg({ ...cfg, bannerTitle: e.target.value })}
                className="w-full min-h-[44px] rounded-xl bg-[#0c0a13] border border-[#2b2243] px-4 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">Banner Subtitle</label>
              <input
                type="text"
                value={cfg.bannerSubtitle}
                onChange={(e) => setCfg({ ...cfg, bannerSubtitle: e.target.value })}
                className="w-full min-h-[44px] rounded-xl bg-[#0c0a13] border border-[#2b2243] px-4 text-sm text-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-2">
            <label className="inline-flex items-center gap-2.5 text-sm text-zinc-200 cursor-pointer">
              <input
                type="checkbox"
                checked={cfg.leaderboardEnabled}
                onChange={(e) => setCfg({ ...cfg, leaderboardEnabled: e.target.checked })}
                className="accent-purple-500 w-4 h-4"
              />
              Enable Public Leaderboard
            </label>
            <label className="inline-flex items-center gap-2.5 text-sm text-zinc-200 cursor-pointer">
              <input
                type="checkbox"
                checked={cfg.maintenanceMode}
                onChange={(e) => setCfg({ ...cfg, maintenanceMode: e.target.checked })}
                className="accent-purple-500 w-4 h-4"
              />
              Maintenance Mode Notice
            </label>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="min-h-[46px] px-6 rounded-xl primum-cta-glow text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Save Configuration
          </button>
        </form>
      )}
    </div>
  );
}
