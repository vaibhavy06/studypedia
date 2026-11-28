import React, { useState } from 'react';
import { Bell, Menu, Plus, Search, Sparkles } from 'lucide-react';
import { useStudy } from '../../store/StudyContext';
import { NAV_ITEMS } from './Sidebar';
import type { PageId } from '../../types/study';

export const TopBar: React.FC = () => {
  const {
    state,
    activePage,
    setActivePage,
    setSearchOpen,
    setQuickCaptureOpen,
    level,
    markNotificationRead,
    clearNotifications,
    timerRunning,
    timerSeconds,
  } = useStudy();

  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const unreadCount = state.notifications.filter((n) => !n.read).length;
  const activeTitle = NAV_ITEMS.find((n) => n.id === activePage)?.label ?? 'Dashboard';

  const mins = Math.floor(timerSeconds / 60);
  const secs = timerSeconds % 60;

  return (
    <header
      className="sticky top-0 z-30 h-16 px-4 lg:px-8 border-b flex items-center justify-between gap-3 backdrop-blur-md"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-app) 88%, transparent)',
        borderColor: 'var(--border-soft)',
      }}
    >
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="lg:hidden p-2 rounded-xl border cursor-pointer"
          style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-surface)' }}
          aria-label="Open menu"
        >
          <Menu className="w-4 h-4" />
        </button>
        <div className="lg:hidden text-lg">🌷</div>
        <h2 className="font-serif-display text-lg lg:text-xl font-semibold truncate">{activeTitle}</h2>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {timerRunning && activePage !== 'focus' && (
          <button
            onClick={() => setActivePage('focus')}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold tabular-nums cursor-pointer"
            style={{ backgroundColor: 'var(--bg-sage)', color: 'var(--text-primary)' }}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
          </button>
        )}

        {/* Global Search Trigger */}
        <button
          onClick={() => setSearchOpen(true)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs sm:text-sm transition hover:opacity-90 cursor-pointer"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-soft)',
            color: 'var(--text-secondary)',
          }}
        >
          <Search className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Search anything...</span>
          <kbd className="hidden sm:inline text-[10px] px-1.5 py-0.5 rounded bg-black/5">⌘K</kbd>
        </button>

        {/* Quick Capture */}
        <button
          onClick={() => setQuickCaptureOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium text-white shadow-sm transition hover:opacity-90 cursor-pointer"
          style={{ backgroundColor: 'var(--accent-primary)' }}
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Quick Add</span>
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setNotifOpen((v) => !v)}
            aria-label="Notifications"
            className="relative p-2 rounded-full border transition hover:opacity-80 cursor-pointer"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-soft)' }}
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span
                className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center text-white"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div
              className="absolute right-0 mt-2 w-80 bloom-card p-4 z-50"
              style={{ backgroundColor: 'var(--bg-surface)' }}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="font-semibold text-sm">Notifications</span>
                {state.notifications.length > 0 && (
                  <button
                    onClick={clearNotifications}
                    className="text-xs hover:underline cursor-pointer"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Clear all
                  </button>
                )}
              </div>
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {state.notifications.length === 0 ? (
                  <p className="text-xs py-6 text-center" style={{ color: 'var(--text-secondary)' }}>
                    All caught up! Soft & peaceful day ☁️
                  </p>
                ) : (
                  state.notifications.map((n) => (
                    <button
                      key={n.id}
                      onClick={() => markNotificationRead(n.id)}
                      className="w-full text-left p-2.5 rounded-xl transition cursor-pointer"
                      style={{
                        backgroundColor: n.read ? 'transparent' : 'var(--bg-elevated)',
                      }}
                    >
                      <div className="text-xs font-semibold">{n.title}</div>
                      <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                        {n.message}
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Pill */}
        <button
          onClick={() => setActivePage('settings')}
          className="hidden sm:flex items-center gap-2 pl-2 pr-3 py-1 rounded-full border cursor-pointer"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-soft)' }}
        >
          <span className="w-6 h-6 rounded-full flex items-center justify-center text-sm" style={{ backgroundColor: 'var(--bg-soft)' }}>
            {state.settings.avatar}
          </span>
          <span className="text-xs font-semibold">{state.settings.name || 'Student'}</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-full flex items-center gap-0.5 tabular-nums" style={{ backgroundColor: 'var(--bg-lavender)' }}>
            <Sparkles className="w-2.5 h-2.5" /> Lv.{level}
          </span>
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/30" onClick={() => setMobileMenuOpen(false)}>
          <div
            className="w-64 h-full p-4 space-y-1 overflow-y-auto"
            style={{ backgroundColor: 'var(--bg-surface)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 pb-4 mb-2 border-b" style={{ borderColor: 'var(--border-soft)' }}>
              <span className="text-xl">🌷</span>
              <span className="font-serif-display font-semibold">Study Bloom</span>
            </div>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActivePage(item.id as PageId);
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium cursor-pointer"
                  style={{
                    backgroundColor: activePage === item.id ? 'var(--bg-soft)' : 'transparent',
                  }}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};
