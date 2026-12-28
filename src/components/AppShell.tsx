import React, { useState } from 'react';
import {
  Bell,
  BookOpen,
  Briefcase,
  Gift,
  HelpCircle,
  Home,
  LineChart,
  LogOut,
  Menu,
  Shield,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { AppScreen, UserProfile } from '../types/trading';
import { PrimumLogoMark, PrimumWordmark, TraderAvatar } from './BrandMark';

interface AppShellProps {
  screen: AppScreen;
  profile: UserProfile;
  isAdmin: boolean;
  unreadCount: number;
  onNavigate: (screen: AppScreen) => void;
  onLogout: () => void;
  children: React.ReactNode;
}

const BOTTOM_TABS: { id: AppScreen; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'HOME', icon: Home },
  { id: 'markets', label: 'MARKETS', icon: LineChart },
  { id: 'portfolio', label: 'PORTFOLIO', icon: Briefcase },
  { id: 'learn', label: 'LEARN', icon: BookOpen },
  { id: 'profile', label: 'PROFILE', icon: User },
];

export function AppShell({
  screen,
  profile,
  isAdmin,
  unreadCount,
  onNavigate,
  onLogout,
  children,
}: AppShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isNavActive = (id: AppScreen) => {
    if (id === 'markets' && screen === 'stock-detail') return true;
    return screen === id;
  };

  const handleNav = (next: AppScreen) => {
    setDrawerOpen(false);
    onNavigate(next);
  };

  return (
    <div className="min-h-screen bg-[#08070d] text-[#f3f1fa] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 bg-[#0d0a14] border-r border-[#211936] z-30">
        <div className="px-5 py-5 flex items-center gap-3 border-b border-[#1c152e]">
          <PrimumLogoMark size={38} />
          <PrimumWordmark size="md" />
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto scrollbar-thin">
          {BOTTOM_TABS.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-purple-600/20 text-white border border-purple-500/35'
                    : 'text-zinc-400 hover:text-white hover:bg-[#161124] border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-purple-400' : ''}`} />
                <span>{item.label.charAt(0) + item.label.slice(1).toLowerCase()}</span>
              </button>
            );
          })}

          <div className="pt-4 mt-4 border-t border-[#1e1730] space-y-1">
            <button
              type="button"
              onClick={() => handleNav('leaderboard')}
              className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                screen === 'leaderboard'
                  ? 'bg-purple-600/20 text-white border border-purple-500/35'
                  : 'text-zinc-400 hover:text-white hover:bg-[#161124] border border-transparent'
              }`}
            >
              <Trophy className={`w-4 h-4 shrink-0 ${screen === 'leaderboard' ? 'text-amber-400' : ''}`} />
              <span>Leaderboard</span>
            </button>

            <button
              type="button"
              onClick={() => handleNav('rewards')}
              className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                screen === 'rewards'
                  ? 'bg-purple-600/20 text-white border border-purple-500/35'
                  : 'text-zinc-400 hover:text-white hover:bg-[#161124] border border-transparent'
              }`}
            >
              <Gift className={`w-4 h-4 shrink-0 ${screen === 'rewards' ? 'text-orange-400' : ''}`} />
              <span>Rewards</span>
            </button>

            <button
              type="button"
              onClick={() => handleNav('notifications')}
              className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center justify-between text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                screen === 'notifications'
                  ? 'bg-purple-600/20 text-white border border-purple-500/35'
                  : 'text-zinc-400 hover:text-white hover:bg-[#161124] border border-transparent'
              }`}
            >
              <span className="flex items-center gap-3">
                <Bell className={`w-4 h-4 shrink-0 ${screen === 'notifications' ? 'text-purple-400' : ''}`} />
                Notifications
              </span>
              {unreadCount > 0 && (
                <span className="text-[11px] font-mono font-bold text-purple-300 tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={() => handleNav('admin')}
                className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  screen === 'admin'
                    ? 'bg-purple-600/25 text-white border border-purple-400/45'
                    : 'text-purple-300 hover:text-white hover:bg-purple-900/25 border border-transparent'
                }`}
              >
                <Shield className="w-4 h-4 shrink-0 text-purple-400" />
                <span>Admin Panel</span>
              </button>
            )}
          </div>
        </nav>

        <div className="p-3 border-t border-[#1c152e]">
          <button
            type="button"
            onClick={() => handleNav('profile')}
            className="w-full p-2.5 rounded-xl hover:bg-[#161124] flex items-center gap-3 text-left transition-colors cursor-pointer mb-1"
          >
            <TraderAvatar src={profile.photoURL} name={profile.username} size={36} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white truncate">{profile.username}</p>
              <p className="text-[11px] text-zinc-400 truncate">
                {isAdmin ? 'Administrator' : 'Virtual Trader'}
              </p>
            </div>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="w-full min-h-[40px] px-3 rounded-xl flex items-center gap-2.5 text-xs font-medium text-red-300 hover:bg-red-500/12 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* Mobile Top Bar (matches reference phone header: Menu | Notification Bell + Avatar) */}
        <header className="lg:hidden sticky top-0 z-30 h-14 px-4 bg-[#08070d]/92 backdrop-blur-md border-b border-[#1c152e] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center text-zinc-200 hover:text-white cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => handleNav('home')}
              className="flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <PrimumWordmark size="sm" />
            </button>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => handleNav('notifications')}
              aria-label="Open notifications"
              className="relative min-w-[44px] min-h-[44px] flex items-center justify-center text-zinc-200 hover:text-white cursor-pointer"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-2.5 right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-purple-500 text-[10px] font-bold text-white flex items-center justify-center tabular-nums">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => handleNav('profile')}
              aria-label="Open profile"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
            >
              <TraderAvatar src={profile.photoURL} name={profile.username} size={32} />
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-24 lg:py-8">
          {children}
        </main>
      </div>

      {/* Mobile Fixed 5-Tab Bottom Navigation */}
      <nav
        aria-label="Primary navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0d0a15]/95 backdrop-blur-md border-t border-[#211936] pb-safe"
      >
        <div className="grid grid-cols-5 h-16 items-center">
          {BOTTOM_TABS.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  active ? 'text-purple-400' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mobile Slide-Out Navigation Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/70 backdrop-blur-sm flex"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-72 max-w-[85vw] h-full bg-[#0e0b17] border-r border-[#271e3f] p-5 flex flex-col"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2.5">
                <PrimumLogoMark size={34} />
                <PrimumWordmark size="sm" />
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#151123] border border-[#271e3f] flex items-center gap-3 mb-5">
              <TraderAvatar src={profile.photoURL} name={profile.username} size={42} />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">{profile.username}</p>
                <p className="text-xs text-zinc-400 truncate">{profile.email}</p>
              </div>
            </div>

            <div className="flex-1 space-y-1 overflow-y-auto">
              {[
                { id: 'leaderboard' as AppScreen, label: 'Leaderboard', icon: Trophy },
                { id: 'rewards' as AppScreen, label: 'Rewards & Streaks', icon: Gift },
                { id: 'notifications' as AppScreen, label: 'Notifications', icon: Bell },
                { id: 'profile' as AppScreen, label: 'Help & Privacy', icon: HelpCircle },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className="w-full min-h-[46px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-medium text-zinc-200 hover:bg-[#19132b] cursor-pointer"
                  >
                    <Icon className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => handleNav('admin')}
                  className="w-full min-h-[46px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-semibold text-purple-200 bg-purple-600/15 border border-purple-500/35 hover:bg-purple-600/25 cursor-pointer mt-2"
                >
                  <Shield className="w-4 h-4 text-purple-400 shrink-0" />
                  <span>Admin Panel</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                onLogout();
              }}
              className="w-full min-h-[46px] mt-4 rounded-xl bg-red-500/12 border border-red-500/30 text-red-300 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
