import { Bell, BellRing, Check, Inbox, Receipt, Volume2, VolumeX, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export interface AdminAlertItem {
  id: string;
  kind: 'inquiry' | 'order' | 'booking' | 'action' | 'error';
  title: string;
  detail: string;
  time: string;
  targetTab?: 'inquiries' | 'orders';
  read: boolean;
}

export interface AdminAlertPrefs {
  soundEnabled: boolean;
  browserEnabled: boolean;
}

const PREFS_KEY = 'mbp_admin_alert_prefs_v1';

export function loadAdminAlertPrefs(): AdminAlertPrefs {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return { soundEnabled: true, browserEnabled: false };
    const parsed = JSON.parse(raw) as Partial<AdminAlertPrefs>;
    return {
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      browserEnabled: typeof parsed.browserEnabled === 'boolean' ? parsed.browserEnabled : false,
    };
  } catch {
    return { soundEnabled: true, browserEnabled: false };
  }
}

export function saveAdminAlertPrefs(prefs: AdminAlertPrefs): void {
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage errors
  }
}

export function playAlertChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playTone = (freq: number, start: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.11, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    };

    playTone(660, now, 0.16);
    playTone(880, now + 0.14, 0.22);
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 600);
  } catch {
    // ignore audio autoplay restrictions
  }
}

export function sendBrowserNotification(title: string, body: string): void {
  try {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;
    new Notification(title, {
      body,
      icon: '/assets/musicbox/logo_header.png',
    });
  } catch {
    // ignore notification errors in sandboxed iframes
  }
}

interface AdminAlertBellProps {
  alerts: AdminAlertItem[];
  pendingInquiries: number;
  pendingOrders: number;
  pendingBookings: number;
  prefs: AdminAlertPrefs;
  onPrefsChange: (next: AdminAlertPrefs) => void;
  onMarkAllRead: () => void;
  onClearAlerts: () => void;
  onTestAlert: () => void;
  onJumpToTab: (tab: 'inquiries' | 'orders') => void;
}

interface PanelPosition {
  isMobile: boolean;
  top: number;
  right: number;
  maxHeight: number;
}

export function AdminAlertBell({
  alerts,
  pendingInquiries,
  pendingOrders,
  pendingBookings,
  prefs,
  onPrefsChange,
  onMarkAllRead,
  onClearAlerts,
  onTestAlert,
  onJumpToTab,
}: AdminAlertBellProps) {
  const [open, setOpen] = useState(false);
  const [permState, setPermState] = useState<string>(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  });
  const [panelPos, setPanelPos] = useState<PanelPosition>({
    isMobile: false,
    top: 72,
    right: 16,
    maxHeight: 520,
  });
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const unreadAlerts = alerts.filter((a) => !a.read).length;
  const totalPending = pendingInquiries + pendingOrders + pendingBookings;
  const badgeCount = Math.max(unreadAlerts, totalPending);

  useEffect(() => {
    if (!open) return;

    const updatePosition = () => {
      const vw = window.innerWidth;
      const vh = window.visualViewport?.height ?? window.innerHeight;
      const isMobile = vw < 640;
      const rect = triggerRef.current?.getBoundingClientRect();
      const top = rect ? Math.round(rect.bottom + 8) : 72;
      const safeTop = Math.max(12, Math.min(top, vh - 180));
      const right = rect ? Math.max(12, Math.round(vw - rect.right)) : 16;
      const maxHeight = Math.max(220, Math.round(vh - safeTop - 16));
      setPanelPos({ isMobile, top: safeTop, right, maxHeight });
    };

    updatePosition();

    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (
        panelRef.current?.contains(target) ||
        triggerRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('touchstart', onPointerDown, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    window.visualViewport?.addEventListener('resize', updatePosition);

    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('touchstart', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      window.visualViewport?.removeEventListener('resize', updatePosition);
    };
  }, [open]);

  const handleToggleBrowser = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermState('unsupported');
      return;
    }
    if (prefs.browserEnabled) {
      onPrefsChange({ ...prefs, browserEnabled: false });
      return;
    }
    if (Notification.permission === 'granted') {
      setPermState('granted');
      onPrefsChange({ ...prefs, browserEnabled: true });
      return;
    }
    if (Notification.permission === 'denied') {
      setPermState('denied');
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setPermState(result);
      onPrefsChange({ ...prefs, browserEnabled: result === 'granted' });
    } catch {
      setPermState('denied');
    }
  };

  const dialog =
    open && typeof document !== 'undefined'
      ? createPortal(
          <>
            {panelPos.isMobile && (
              <div
                aria-hidden="true"
                onClick={() => setOpen(false)}
                className="fixed inset-0 bg-black/45 backdrop-blur-[1px] z-[60]"
              />
            )}
            <div
              ref={panelRef}
              role="dialog"
              aria-modal={panelPos.isMobile ? 'true' : undefined}
              aria-label="Admin action alerts"
              style={
                panelPos.isMobile
                  ? {
                      top: `${panelPos.top}px`,
                      maxHeight: `${panelPos.maxHeight}px`,
                    }
                  : {
                      top: `${panelPos.top}px`,
                      right: `${panelPos.right}px`,
                      maxHeight: `${panelPos.maxHeight}px`,
                    }
              }
              className={`fixed z-[70] flex flex-col rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418] shadow-2xl shadow-black/30 overflow-hidden ${
                panelPos.isMobile ? 'inset-x-3' : 'w-96 max-w-[calc(100vw-2rem)]'
              }`}
            >
              <div className="px-4 py-3 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-2 shrink-0">
                <div className="min-w-0">
                  <h2 className="text-xs font-semibold text-neutral-950 dark:text-white">
                    Action Alerts
                  </h2>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    Live while Admin is open
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {unreadAlerts > 0 && (
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      className="text-[11px] font-medium text-amber-600 dark:text-amber-400 hover:underline cursor-pointer whitespace-nowrap"
                    >
                      Mark read
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label="Close alerts"
                    onClick={() => setOpen(false)}
                    className="p-1 -mr-1 text-neutral-400 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Pending action shortcuts */}
              <div className="px-3.5 sm:px-4 py-3 border-b border-neutral-200 dark:border-neutral-800 grid grid-cols-2 gap-2 bg-neutral-50/70 dark:bg-[#101014] shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onJumpToTab('inquiries');
                    setOpen(false);
                  }}
                  className="min-w-0 flex items-center justify-between gap-1.5 px-2.5 sm:px-3 py-2 rounded-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#16161c] hover:border-amber-500 text-left cursor-pointer"
                >
                  <span className="min-w-0 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-800 dark:text-neutral-200">
                    <Inbox className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                    <span className="truncate">Inquiries</span>
                  </span>
                  <span className="font-mono text-xs font-semibold tabular-nums text-amber-600 dark:text-amber-400 shrink-0">
                    {pendingInquiries}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onJumpToTab('orders');
                    setOpen(false);
                  }}
                  className="min-w-0 flex items-center justify-between gap-1.5 px-2.5 sm:px-3 py-2 rounded-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#16161c] hover:border-amber-500 text-left cursor-pointer"
                >
                  <span className="min-w-0 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-800 dark:text-neutral-200">
                    <Receipt className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                    <span className="truncate">Orders / Holds</span>
                  </span>
                  <span className="font-mono text-xs font-semibold tabular-nums text-amber-600 dark:text-amber-400 shrink-0">
                    {pendingOrders + pendingBookings}
                  </span>
                </button>
              </div>

              {/* Live alert preferences */}
              <div className="px-3.5 sm:px-4 py-2.5 border-b border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-2 text-[11px] shrink-0">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    onClick={() => onPrefsChange({ ...prefs, soundEnabled: !prefs.soundEnabled })}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded border transition-colors cursor-pointer whitespace-nowrap ${
                      prefs.soundEnabled
                        ? 'border-amber-500/60 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                        : 'border-neutral-300 dark:border-neutral-700 text-neutral-500'
                    }`}
                  >
                    {prefs.soundEnabled ? (
                      <Volume2 className="h-3 w-3 shrink-0" />
                    ) : (
                      <VolumeX className="h-3 w-3 shrink-0" />
                    )}
                    <span>Sound {prefs.soundEnabled ? 'on' : 'off'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={permState === 'unsupported' || permState === 'denied'}
                    onClick={() => void handleToggleBrowser()}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded border transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed ${
                      prefs.browserEnabled && permState === 'granted'
                        ? 'border-amber-500/60 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                        : 'border-neutral-300 dark:border-neutral-700 text-neutral-500'
                    }`}
                  >
                    <Bell className="h-3 w-3 shrink-0" />
                    <span>
                      {permState === 'unsupported'
                        ? 'Desktop n/a'
                        : permState === 'denied'
                          ? 'Blocked'
                          : prefs.browserEnabled
                            ? 'Desktop on'
                            : 'Enable desktop'}
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onTestAlert}
                  className="font-medium text-neutral-700 dark:text-neutral-300 hover:text-amber-600 dark:hover:text-amber-400 cursor-pointer whitespace-nowrap"
                >
                  Test alert
                </button>
              </div>

              {/* Activity & incoming alert feed */}
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain sm:max-h-72">
                {alerts.length === 0 ? (
                  <div className="px-4 py-7 text-center text-xs text-neutral-500 dark:text-neutral-400">
                    <Check className="h-4 w-4 mx-auto mb-1.5 text-neutral-400" />
                    No new alerts yet. Incoming inquiries, orders, bookings, and admin changes will appear here in real time.
                  </div>
                ) : (
                  <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
                    {alerts.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => {
                            if (item.targetTab) {
                              onJumpToTab(item.targetTab);
                              setOpen(false);
                            }
                          }}
                          className={`w-full text-left px-4 py-2.5 transition-colors ${
                            item.targetTab
                              ? 'hover:bg-neutral-50 dark:hover:bg-neutral-800/60 cursor-pointer'
                              : 'cursor-default'
                          } ${!item.read ? 'bg-amber-500/5' : ''}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span
                              className={`text-xs font-semibold break-words min-w-0 ${
                                item.kind === 'error'
                                  ? 'text-red-600 dark:text-red-400'
                                  : 'text-neutral-950 dark:text-white'
                              }`}
                            >
                              {item.title}
                            </span>
                            <span className="font-mono text-[10px] text-neutral-400 shrink-0">
                              {item.time}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-neutral-600 dark:text-neutral-400 line-clamp-2 break-words">
                            {item.detail}
                          </p>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {alerts.length > 0 && (
                <div className="px-4 py-2 border-t border-neutral-200 dark:border-neutral-800 text-right shrink-0">
                  <button
                    type="button"
                    onClick={onClearAlerts}
                    className="text-[11px] text-neutral-500 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
                  >
                    Clear feed
                  </button>
                </div>
              )}
            </div>
          </>,
          document.body,
        )
      : null;

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Action alerts${badgeCount > 0 ? ` (${badgeCount} pending)` : ''}`}
        aria-expanded={open}
        className="relative inline-flex items-center justify-center h-9 w-9 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#15151a] text-neutral-700 dark:text-neutral-200 hover:border-amber-500 transition-colors cursor-pointer shrink-0"
      >
        {badgeCount > 0 ? (
          <BellRing className="h-4 w-4 text-amber-500" />
        ) : (
          <Bell className="h-4 w-4" />
        )}
        {badgeCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-500 text-neutral-950 font-mono text-[10px] font-bold flex items-center justify-center tabular-nums shadow-sm">
            {badgeCount > 99 ? '99+' : badgeCount}
          </span>
        )}
      </button>

      {dialog}
    </div>
  );
}
