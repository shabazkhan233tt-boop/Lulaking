import React from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  CheckCheck,
  Gift,
  Megaphone,
  Trash2,
} from 'lucide-react';
import { AnnouncementItem, NotificationItem } from '../types/trading';

interface NotificationsScreenProps {
  notifications: NotificationItem[];
  announcements: AnnouncementItem[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
}

export function NotificationsScreen({
  notifications,
  announcements,
  onMarkRead,
  onMarkAllRead,
  onClearAll,
}: NotificationsScreenProps) {
  const unreadCount = notifications.filter((n) => !n.read).length;

  const getIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'BUY':
        return <ArrowUpRight className="w-4 h-4 text-emerald-400" />;
      case 'SELL':
        return <ArrowDownRight className="w-4 h-4 text-red-400" />;
      case 'LEARN':
        return <BookOpen className="w-4 h-4 text-sky-400" />;
      case 'REWARD':
        return <Gift className="w-4 h-4 text-amber-400" />;
      default:
        return <Megaphone className="w-4 h-4 text-purple-400" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Notifications
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            {unreadCount} unread alert{unreadCount === 1 ? '' : 's'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={unreadCount === 0}
            onClick={onMarkAllRead}
            className="min-h-[40px] px-3.5 rounded-xl bg-[#151123] border border-[#2a2142] text-xs font-semibold text-purple-200 hover:border-purple-500 disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <CheckCheck className="w-4 h-4" />
            Mark all read
          </button>
          <button
            type="button"
            disabled={notifications.length === 0}
            onClick={onClearAll}
            className="min-h-[40px] px-3.5 rounded-xl bg-red-500/12 border border-red-500/30 text-xs font-semibold text-red-300 hover:bg-red-500/20 disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            Clear
          </button>
        </div>
      </div>

      {/* Global Admin Announcements */}
      {announcements.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-base font-bold text-white flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-purple-400" />
            Announcements
          </h2>
          <div className="space-y-3">
            {announcements.map((a) => (
              <div
                key={a.id}
                className={`rounded-2xl p-4 border ${
                  a.priority === 'high'
                    ? 'bg-purple-950/35 border-purple-500/45'
                    : 'bg-[#12101c] border-[#261f3b]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-white">{a.title}</p>
                  <span className="text-[11px] text-purple-300">
                    {a.priority === 'high' ? 'Important' : 'Update'}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-zinc-300 mt-1 leading-relaxed">{a.message}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Personal Activity Notifications */}
      <section className="space-y-3">
        <h2 className="font-display text-base font-bold text-white">Your Activity</h2>
        {notifications.length === 0 ? (
          <div className="rounded-3xl bg-[#12101c] border border-[#261f3b] p-10 text-center">
            <Bell className="w-9 h-9 text-zinc-600 mx-auto mb-2.5" />
            <p className="font-display text-base font-bold text-white">All caught up</p>
            <p className="text-xs text-zinc-400 mt-1">
              Trade confirmations and course achievements will appear here.
            </p>
          </div>
        ) : (
          <div className="rounded-3xl bg-[#12101c] border border-[#261f3b] divide-y divide-[#211936] overflow-hidden">
            {notifications.map((n) => {
              const timeText = n.createdAt?.toDate
                ? n.createdAt.toDate().toLocaleString('en-IN', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })
                : 'Just now';

              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    if (!n.read) onMarkRead(n.id);
                  }}
                  className={`w-full p-4 flex items-start gap-3.5 text-left transition-colors cursor-pointer ${
                    n.read ? 'opacity-70 hover:opacity-100' : 'bg-purple-600/8 hover:bg-purple-600/14'
                  }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-[#1a142a] border border-[#2c2345] flex items-center justify-center shrink-0 mt-0.5">
                    {getIcon(n.type)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-white truncate">{n.title}</p>
                      {!n.read && (
                        <span className="text-[11px] font-semibold text-purple-300 shrink-0">
                          New
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-zinc-300 mt-0.5 leading-relaxed">
                      {n.message}
                    </p>
                    <p className="text-[11px] text-zinc-500 mt-1.5">{timeText}</p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
