import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  CalendarDays,
  Check,
  ChevronRight,
  ExternalLink,
  Eye,
  Film,
  Globe,
  Image as ImageIcon,
  Inbox,
  Layers,
  LayoutDashboard,
  LogOut,
  PanelLeft,
  Plus,
  Receipt,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  Type,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AnalyticsEventRecord,
  fetchAnalyticsEvents,
  probeSiteHealth,
  SiteHealthResult,
} from '../lib/analytics';
import { auth, BOOTSTRAPPED_ADMIN_EMAIL, googleProvider } from '../lib/firebase';
import { sanitizeMailto } from '../lib/safeUrl';
import {
  AdminAlertBell,
  AdminAlertItem,
  AdminAlertPrefs,
  loadAdminAlertPrefs,
  playAlertChime,
  saveAdminAlertPrefs,
  sendBrowserNotification,
} from './AdminAlertBell';
import { AnalyticsKanbanBoard } from './AnalyticsKanbanBoard';
import { EventsReelsAdminPage } from './EventsReelsAdminPage';
import { GearAboutAdminPage } from './GearAboutAdminPage';
import { HeroMediaEditor } from './HeroMediaEditor';
import { MediaUploadField } from './MediaUploadField';
import { PixelsSettingsPage } from './PixelsSettingsPage';
import { SectionsManagerPage } from './SectionsManagerPage';
import {
  BookingRecord,
  DEFAULT_SITE_CONFIG,
  deleteBooking,
  deleteInquiry,
  deleteOrder,
  InquiryRecord,
  OrderRecord,
  saveSiteConfig,
  SiteConfig,
  subscribeBookings,
  subscribeInquiries,
  subscribeOrders,
  updateBookingStatus,
  updateInquiryStatus,
  updateOrderStatus,
} from '../lib/siteConfig';

type AdminTab =
  | 'overview'
  | 'sections'
  | 'hero'
  | 'services'
  | 'events'
  | 'store'
  | 'gearAbout'
  | 'founder'
  | 'series'
  | 'gallery'
  | 'seo'
  | 'pixels'
  | 'inquiries'
  | 'orders';

interface AdminPanelProps {
  config: SiteConfig;
  onConfigPublished: (next: SiteConfig) => void;
  onExit: () => void;
}

const NAV_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'sections', label: 'Sections & Visibility', icon: Eye },
  { id: 'hero', label: 'Hero & Stats', icon: Type },
  { id: 'services', label: 'Services', icon: Briefcase },
  { id: 'events', label: 'Events & Reels', icon: CalendarDays },
  { id: 'store', label: 'Store', icon: BookOpen },
  { id: 'gearAbout', label: 'Gear & About', icon: Layers },
  { id: 'founder', label: 'Founder', icon: UserIcon },
  { id: 'series', label: 'SoundGuyTLE', icon: Film },
  { id: 'gallery', label: 'Gallery & Clients', icon: ImageIcon },
  { id: 'seo', label: 'Contact & SEO', icon: Globe },
  { id: 'pixels', label: 'Pixels & Tracking', icon: SlidersHorizontal },
  { id: 'inquiries', label: 'Inquiries', icon: Inbox },
  { id: 'orders', label: 'Orders & Deposits', icon: Receipt },
];

const inputCls =
  'mt-1 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#16161b] px-3 py-2 text-sm text-neutral-950 dark:text-neutral-100 placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500';
const labelCls = 'block text-xs font-medium text-neutral-600 dark:text-neutral-400';

export function AdminPanel({ config, onConfigPublished, onExit }: AdminPanelProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState('');
  const [tab, setTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const autoHideTimerRef = useRef<number | null>(null);
  const [draft, setDraft] = useState<SiteConfig>(() => structuredClone(config));
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState('');
  const [saveError, setSaveError] = useState('');

  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [analyticsEvents, setAnalyticsEvents] = useState<AnalyticsEventRecord[]>([]);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const [siteHealth, setSiteHealth] = useState<SiteHealthResult | null>(null);
  const [probingHealth, setProbingHealth] = useState(false);
  const [loadingInbox, setLoadingInbox] = useState(false);
  const [inboxError, setInboxError] = useState('');
  const [alertPrefs, setAlertPrefs] = useState<AdminAlertPrefs>(() => loadAdminAlertPrefs());
  const alertPrefsRef = useRef<AdminAlertPrefs>(alertPrefs);
  alertPrefsRef.current = alertPrefs;
  const [alerts, setAlerts] = useState<AdminAlertItem[]>([]);
  const [toasts, setToasts] = useState<AdminAlertItem[]>([]);
  const seenInqRef = useRef<Set<string> | null>(null);
  const seenOrdRef = useRef<Set<string> | null>(null);
  const seenBkgRef = useRef<Set<string> | null>(null);
  const toastTimersRef = useRef<Map<string, number>>(new Map());

  const clearAutoHide = useCallback(() => {
    if (autoHideTimerRef.current !== null) {
      window.clearTimeout(autoHideTimerRef.current);
      autoHideTimerRef.current = null;
    }
  }, []);

  const scheduleAutoHide = useCallback(() => {
    clearAutoHide();
    autoHideTimerRef.current = window.setTimeout(() => {
      setSidebarOpen(false);
      autoHideTimerRef.current = null;
    }, 520);
  }, [clearAutoHide]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sidebarOpen]);

  useEffect(() => {
    return () => clearAutoHide();
  }, [clearAutoHide]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (current) => {
      setUser(current);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    setDraft(structuredClone(config));
  }, [config]);

  const isAuthorizedAdmin =
    Boolean(user) &&
    Boolean(user?.emailVerified) &&
    user?.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

  const runHealthProbe = useCallback(async () => {
    setProbingHealth(true);
    try {
      const result = await probeSiteHealth();
      setSiteHealth(result);
    } finally {
      setProbingHealth(false);
    }
  }, []);

  const refreshAnalytics = useCallback(async () => {
    if (!authReady || !isAuthorizedAdmin) return;
    setLoadingAnalytics(true);
    try {
      const evts = await fetchAnalyticsEvents();
      setAnalyticsEvents(evts);
    } catch (err) {
      console.warn('Unable to load analytics events:', err);
    } finally {
      setLoadingAnalytics(false);
    }
  }, [authReady, isAuthorizedAdmin]);

  const dismissToast = useCallback((id: string) => {
    const timer = toastTimersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushAlert = useCallback(
    (
      alert: Omit<AdminAlertItem, 'id' | 'time' | 'read'>,
      options?: { notify?: boolean; toast?: boolean },
    ) => {
      const id = `alt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const item: AdminAlertItem = { ...alert, id, time, read: false };
      setAlerts((prev) => [item, ...prev].slice(0, 30));

      if (options?.toast !== false) {
        setToasts((prev) => [item, ...prev].slice(0, 4));
        const timer = window.setTimeout(() => {
          toastTimersRef.current.delete(id);
          setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 6500);
        toastTimersRef.current.set(id, timer);
      }

      if (options?.notify) {
        if (alertPrefsRef.current.soundEnabled) {
          playAlertChime();
        }
        if (alertPrefsRef.current.browserEnabled) {
          sendBrowserNotification(item.title, item.detail);
        }
      }
    },
    [],
  );

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const handleAlertPrefsChange = useCallback((next: AdminAlertPrefs) => {
    setAlertPrefs(next);
    saveAdminAlertPrefs(next);
  }, []);

  // Real-time listeners for incoming inquiries, store orders, and deposit holds
  useEffect(() => {
    if (!authReady || !isAuthorizedAdmin) {
      seenInqRef.current = null;
      seenOrdRef.current = null;
      seenBkgRef.current = null;
      return;
    }

    setLoadingInbox(true);
    setInboxError('');
    let settledCount = 0;
    const markSettled = () => {
      settledCount += 1;
      if (settledCount >= 3) setLoadingInbox(false);
    };

    const unsubInq = subscribeInquiries(
      (rows) => {
        if (seenInqRef.current === null) {
          seenInqRef.current = new Set(rows.map((r) => r.id));
          markSettled();
        } else {
          const fresh = rows.filter((r) => !seenInqRef.current!.has(r.id));
          rows.forEach((r) => seenInqRef.current!.add(r.id));
          fresh.forEach((r) => {
            pushAlert(
              {
                kind: 'inquiry',
                title: 'New quote inquiry',
                detail: `${r.name} · ${r.service}`,
                targetTab: 'inquiries',
              },
              { notify: true },
            );
          });
        }
        setInquiries(rows);
      },
      (msg) => {
        setInboxError(msg);
        markSettled();
      },
    );

    const unsubOrd = subscribeOrders(
      (rows) => {
        if (seenOrdRef.current === null) {
          seenOrdRef.current = new Set(rows.map((r) => r.id));
          markSettled();
        } else {
          const fresh = rows.filter((r) => !seenOrdRef.current!.has(r.id));
          rows.forEach((r) => seenOrdRef.current!.add(r.id));
          fresh.forEach((r) => {
            pushAlert(
              {
                kind: 'order',
                title: 'New store order',
                detail: `${r.fullName} · $${r.totalUsd.toFixed(2)} USD`,
                targetTab: 'orders',
              },
              { notify: true },
            );
          });
        }
        setOrders(rows);
      },
      (msg) => {
        setInboxError(msg);
        markSettled();
      },
    );

    const unsubBkg = subscribeBookings(
      (rows) => {
        if (seenBkgRef.current === null) {
          seenBkgRef.current = new Set(rows.map((r) => r.id));
          markSettled();
        } else {
          const fresh = rows.filter((r) => !seenBkgRef.current!.has(r.id));
          rows.forEach((r) => seenBkgRef.current!.add(r.id));
          fresh.forEach((r) => {
            pushAlert(
              {
                kind: 'booking',
                title: 'New booking deposit hold',
                detail: `${r.clientName} · $${r.amountUsd.toFixed(2)} USD`,
                targetTab: 'orders',
              },
              { notify: true },
            );
          });
        }
        setBookings(rows);
      },
      (msg) => {
        setInboxError(msg);
        markSettled();
      },
    );

    let cancelled = false;
    setLoadingAnalytics(true);
    void fetchAnalyticsEvents()
      .then((evts) => {
        if (!cancelled) setAnalyticsEvents(evts);
      })
      .catch((err) => {
        console.warn('Unable to load analytics events:', err);
      })
      .finally(() => {
        if (!cancelled) setLoadingAnalytics(false);
      });
    void runHealthProbe();

    return () => {
      cancelled = true;
      unsubInq();
      unsubOrd();
      unsubBkg();
    };
  }, [authReady, isAuthorizedAdmin, pushAlert, runHealthProbe]);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed. Please try again.');
    }
  };

  const estimatedDocKb = Math.round(new Blob([JSON.stringify(draft)]).size / 1024);

  const handlePublish = async () => {
    if (!user || !isAuthorizedAdmin) return;
    if (draft.hero.media?.mode === 'video' && draft.hero.media.videoUrl.startsWith('blob:')) {
      setSaveError(
        'Cannot publish a local browser preview video. Paste a hosted MP4/WebM, YouTube, or Vimeo URL in Hero Media first.',
      );
      setTab('hero');
      return;
    }
    const hasBlobReel = (draft.reels ?? []).some((r) => r.videoUrl.startsWith('blob:'));
    if (hasBlobReel) {
      setSaveError(
        'One or more reels use a local browser video preview. Paste a hosted MP4/WebM, YouTube, or Vimeo URL in Events & Reels before publishing.',
      );
      setTab('events');
      return;
    }
    if (estimatedDocKb > 940) {
      setSaveError(
        `Site content is ${estimatedDocKb} KB, above the 940 KB save limit. Replace one or two uploaded images with external URLs and try again.`,
      );
      return;
    }
    setSaving(true);
    setSaveError('');
    setSaveNotice('');
    try {
      await saveSiteConfig(draft, user.uid);
      onConfigPublished(structuredClone(draft));
      setSaveNotice('Published live');
      pushAlert({
        kind: 'action',
        title: 'Changes published live',
        detail: 'Updated site content is now saved to your live database.',
      });
      window.setTimeout(() => setSaveNotice(''), 2500);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save changes.';
      setSaveError(msg);
      pushAlert({ kind: 'error', title: 'Publish failed', detail: msg });
    } finally {
      setSaving(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F7F5] dark:bg-[#0C0C0E] text-sm text-neutral-500">
        Loading admin workspace...
      </div>
    );
  }

  if (!user || !isAuthorizedAdmin) {
    return (
      <div className="min-h-screen bg-[#F7F7F5] dark:bg-[#0C0C0E] text-neutral-900 dark:text-neutral-100 flex items-center justify-center p-5">
        <div className="w-full max-w-md rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] p-8">
          <div className="flex items-center justify-between gap-4">
            <ShieldCheck className="h-6 w-6 text-amber-500" />
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-neutral-950 dark:hover:text-white cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to site</span>
            </button>
          </div>
          <h1 className="mt-5 font-display text-2xl font-semibold text-neutral-950 dark:text-white">
            Site Admin
          </h1>
          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Sign in with the owner Google account to edit website content, SEO metadata, gallery photos, store editions, and view incoming leads.
          </p>

          {user && !isAuthorizedAdmin && (
            <div className="mt-4 rounded-md border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-700 dark:text-red-300">
              Signed in as <span className="font-mono">{user.email}</span>, which does not have admin access.
              <button
                type="button"
                onClick={() => void signOut(auth)}
                className="block mt-2 font-semibold underline cursor-pointer"
              >
                Sign out and switch account
              </button>
            </div>
          )}

          {authError && (
            <p className="mt-4 text-xs text-red-600 dark:text-red-400">{authError}</p>
          )}

          <button
            type="button"
            onClick={handleSignIn}
            className="mt-6 w-full py-2.5 px-4 rounded-md bg-amber-500 hover:bg-amber-400 text-neutral-950 text-sm font-semibold transition-colors cursor-pointer"
          >
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  const activeNav = NAV_ITEMS.find((n) => n.id === tab) ?? NAV_ITEMS[0];
  const newInquiriesCount = inquiries.filter((i) => i.status === 'new').length;
  const pendingOrdersCount = orders.filter((o) => o.status === 'pending').length;
  const pendingBookingsCount = bookings.filter((b) => b.status === 'hold').length;
  const ordersAndHoldsCount = pendingOrdersCount + pendingBookingsCount;
  const totalPendingAlerts = newInquiriesCount + ordersAndHoldsCount;

  const selectTab = (nextTab: AdminTab) => {
    clearAutoHide();
    setTab(nextTab);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F7F7F5] dark:bg-[#0C0C0E] text-neutral-900 dark:text-neutral-100 relative overflow-x-clip page-fade-in">
      {/* Tap-to-reveal edge handle when sidebar is hidden */}
      <button
        type="button"
        onClick={() => {
          clearAutoHide();
          setSidebarOpen(true);
        }}
        onMouseEnter={() => {
          if (window.matchMedia('(hover: hover)').matches) {
            clearAutoHide();
            setSidebarOpen(true);
          }
        }}
        aria-label="Reveal admin navigation"
        className={`fixed left-0 top-1/2 -translate-y-1/2 z-30 h-16 w-6 rounded-r-lg border border-l-0 border-neutral-300 dark:border-neutral-700 bg-white/95 dark:bg-[#15151a]/95 text-neutral-600 dark:text-neutral-300 hover:text-amber-600 dark:hover:text-amber-400 hover:w-7 flex items-center justify-center shadow-sm transition-all duration-200 cursor-pointer ${
          sidebarOpen ? 'opacity-0 pointer-events-none -translate-x-2' : 'opacity-100 translate-x-0'
        }`}
      >
        <ChevronRight className="h-4 w-4" />
      </button>

      {/* Backdrop scrim for tap-outside auto-hide */}
      <div
        aria-hidden="true"
        onClick={() => setSidebarOpen(false)}
        className={`fixed inset-0 z-40 bg-black/45 backdrop-blur-[1px] transition-opacity duration-300 ${
          sidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Animated Auto-Hide Slide-Over Sidebar */}
      <aside
        aria-label="Admin navigation"
        onMouseEnter={clearAutoHide}
        onMouseLeave={() => {
          if (window.matchMedia('(hover: hover)').matches) {
            scheduleAutoHide();
          }
        }}
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[84vw] border-r border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#101013] p-4 flex flex-col gap-4 shadow-2xl shadow-black/20 transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between gap-2 px-2 py-1">
          <span className="font-display text-base font-semibold tracking-tight text-neutral-950 dark:text-white">
            MusicBox Admin
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onExit}
              aria-label="Open live site"
              className="h-8 w-8 rounded-md inline-flex items-center justify-center text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer"
            >
              <ExternalLink className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Hide navigation"
              className="h-8 w-8 rounded-md inline-flex items-center justify-center text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <nav className="flex-1 flex flex-col gap-1 overflow-y-auto pr-1">
          {NAV_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTab(item.id)}
                style={{
                  transitionDelay: sidebarOpen ? `${Math.min(idx * 22, 180)}ms` : '0ms',
                }}
                className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer ${
                  sidebarOpen ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2'
                } ${
                  active
                    ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                    : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800/70 hover:text-neutral-950 dark:hover:text-white hover:translate-x-0.5'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.id === 'inquiries' && newInquiriesCount > 0 && (
                  <span className="font-mono text-xs tabular-nums px-1.5 py-0.5 rounded bg-amber-500 text-neutral-950 font-semibold">
                    {newInquiriesCount}
                  </span>
                )}
                {item.id === 'orders' && ordersAndHoldsCount > 0 && (
                  <span className="font-mono text-xs tabular-nums px-1.5 py-0.5 rounded bg-amber-500 text-neutral-950 font-semibold">
                    {ordersAndHoldsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto pt-4 border-t border-neutral-200 dark:border-neutral-800 px-2 space-y-2">
          <div className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
            {user.email}
          </div>
          <button
            type="button"
            onClick={() => void signOut(auth)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="sticky top-0 z-20 h-16 px-4 sm:px-8 border-b border-neutral-200 dark:border-neutral-800 bg-[#F7F7F5]/95 dark:bg-[#0C0C0E]/95 backdrop-blur-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                clearAutoHide();
                setSidebarOpen((prev) => !prev);
              }}
              aria-label="Toggle admin menu"
              aria-expanded={sidebarOpen}
              className="inline-flex items-center gap-2 px-2.5 py-2 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#15151a] text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:border-amber-500 transition-colors cursor-pointer shrink-0"
            >
              <PanelLeft className="h-4 w-4 text-amber-500" />
              <span className="hidden sm:inline">Menu</span>
              {totalPendingAlerts > 0 && (
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-amber-500"
                />
              )}
            </button>

            <div className="text-sm font-medium text-neutral-500 dark:text-neutral-400 truncate">
              Admin / <span className="text-neutral-950 dark:text-white">{activeNav.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              title="Total published site content size (max 940 KB)"
              className={`hidden md:inline-block font-mono text-xs tabular-nums ${
                estimatedDocKb > 820
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-neutral-400 dark:text-neutral-500'
              }`}
            >
              {estimatedDocKb} KB
            </span>
            {saveNotice && (
              <span className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 page-fade-in">
                <Check className="h-3.5 w-3.5" />
                <span>{saveNotice}</span>
              </span>
            )}
            <AdminAlertBell
              alerts={alerts}
              pendingInquiries={newInquiriesCount}
              pendingOrders={pendingOrdersCount}
              pendingBookings={pendingBookingsCount}
              prefs={alertPrefs}
              onPrefsChange={handleAlertPrefsChange}
              onMarkAllRead={() =>
                setAlerts((prev) => prev.map((a) => ({ ...a, read: true })))
              }
              onClearAlerts={() => setAlerts([])}
              onTestAlert={() =>
                pushAlert(
                  {
                    kind: 'action',
                    title: 'Test action alert',
                    detail: 'Live admin alerts are working while this tab is open.',
                  },
                  { notify: true },
                )
              }
              onJumpToTab={(nextTab) => selectTab(nextTab)}
            />
            <button
              type="button"
              onClick={onExit}
              className="hidden sm:inline-flex px-3 py-2 rounded-md border border-neutral-300 dark:border-neutral-700 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              View Site
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handlePublish()}
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-md bg-amber-500 hover:bg-amber-400 active:scale-[0.98] disabled:opacity-60 text-neutral-950 text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? 'Publishing...' : 'Publish'}</span>
            </button>
          </div>
        </header>

        {/* Live Action Alert Toast Stack */}
        {toasts.length > 0 && (
          <div
            aria-live="polite"
            className="fixed top-20 right-4 z-50 w-80 max-w-[calc(100vw-2rem)] space-y-2 pointer-events-none"
          >
            {toasts.map((toast) => (
              <div
                key={toast.id}
                className={`pointer-events-auto rounded-lg border px-4 py-3 shadow-xl backdrop-blur-sm text-xs transition-all ${
                  toast.kind === 'error'
                    ? 'border-red-500/40 bg-red-950/95 text-red-100'
                    : 'border-amber-500/45 bg-white/95 dark:bg-[#16161c]/95 text-neutral-950 dark:text-white'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold">{toast.title}</div>
                    <p
                      className={`mt-0.5 text-[11px] ${
                        toast.kind === 'error'
                          ? 'text-red-200'
                          : 'text-neutral-600 dark:text-neutral-400'
                      }`}
                    >
                      {toast.detail}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Dismiss alert"
                    onClick={() => dismissToast(toast.id)}
                    className="text-neutral-400 hover:text-neutral-900 dark:hover:text-white cursor-pointer shrink-0"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                {toast.targetTab && (
                  <button
                    type="button"
                    onClick={() => {
                      selectTab(toast.targetTab!);
                      dismissToast(toast.id);
                    }}
                    className="mt-2 font-semibold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                  >
                    View now
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        <main
          key={tab}
          className={`flex-1 mx-auto p-5 sm:p-8 w-full page-fade-in ${tab === 'overview' ? 'max-w-7xl' : 'max-w-4xl'}`}
        >
          {saveError && (
            <div className="mb-6 rounded-md border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-700 dark:text-red-300">
              {saveError}
            </div>
          )}

          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-8">
              <AnalyticsKanbanBoard
                events={analyticsEvents}
                inquiries={inquiries}
                orders={orders}
                bookings={bookings}
                services={draft.services}
                searchMetrics={
                  draft.searchMetrics ?? DEFAULT_SITE_CONFIG.searchMetrics!
                }
                onSearchMetricsChange={(next) =>
                  setDraft({ ...draft, searchMetrics: next })
                }
                health={siteHealth}
                probingHealth={probingHealth}
                onProbeHealth={() => void runHealthProbe()}
                onRefreshAnalytics={() => void refreshAnalytics()}
                loadingAnalytics={loadingAnalytics}
                onOpenInquiries={() => setTab('inquiries')}
                onOpenOrders={() => setTab('orders')}
              />

              <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
                    Restore Default Site Content
                  </h2>
                  <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                    Loads the bundled default content back into the editor. Click Save &amp; Publish to apply live.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDraft(structuredClone(DEFAULT_SITE_CONFIG))}
                  className="px-4 py-2 rounded-md border border-neutral-300 dark:border-neutral-700 text-xs font-medium hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                >
                  Load Defaults
                </button>
              </div>
            </div>
          )}

          {/* HERO & STATS */}
          {tab === 'hero' && (
            <div className="space-y-6">
              <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] p-6 space-y-4">
                <h2 className="font-display text-lg font-semibold">Hero Section</h2>
                <label className={labelCls}>
                  Location / Top Line
                  <input
                    className={inputCls}
                    value={draft.hero.kicker}
                    onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, kicker: e.target.value } })}
                  />
                </label>
                <label className={labelCls}>
                  Headline
                  <input
                    className={inputCls}
                    value={draft.hero.headline}
                    onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, headline: e.target.value } })}
                  />
                </label>
                <label className={labelCls}>
                  Subheadline
                  <textarea
                    rows={3}
                    className={inputCls}
                    value={draft.hero.subheadline}
                    onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, subheadline: e.target.value } })}
                  />
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className={labelCls}>
                    Primary Button
                    <input
                      className={inputCls}
                      value={draft.hero.primaryCta}
                      onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, primaryCta: e.target.value } })}
                    />
                  </label>
                  <label className={labelCls}>
                    Secondary Button
                    <input
                      className={inputCls}
                      value={draft.hero.secondaryCta}
                      onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, secondaryCta: e.target.value } })}
                    />
                  </label>
                </div>
              </div>

              <HeroMediaEditor
                hero={draft.hero}
                onChange={(nextHero) => setDraft({ ...draft, hero: nextHero })}
              />

              <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] p-6 space-y-4">
                <h2 className="font-display text-lg font-semibold">Fact Strip (Below Hero)</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className={labelCls}>
                    Stat 1 Heading
                    <input
                      className={inputCls}
                      value={draft.stats.yearsLabel}
                      onChange={(e) => setDraft({ ...draft, stats: { ...draft.stats, yearsLabel: e.target.value } })}
                    />
                  </label>
                  <label className={labelCls}>
                    Stat 1 Label
                    <input
                      className={inputCls}
                      value={draft.stats.yearsSub}
                      onChange={(e) => setDraft({ ...draft, stats: { ...draft.stats, yearsSub: e.target.value } })}
                    />
                  </label>
                  <label className={labelCls}>
                    Stat 2 Heading
                    <input
                      className={inputCls}
                      value={draft.stats.pillarsLabel}
                      onChange={(e) => setDraft({ ...draft, stats: { ...draft.stats, pillarsLabel: e.target.value } })}
                    />
                  </label>
                  <label className={labelCls}>
                    Stat 2 Label
                    <input
                      className={inputCls}
                      value={draft.stats.pillarsSub}
                      onChange={(e) => setDraft({ ...draft, stats: { ...draft.stats, pillarsSub: e.target.value } })}
                    />
                  </label>
                  <label className={labelCls}>
                    Stat 3 Heading
                    <input
                      className={inputCls}
                      value={draft.stats.brandsLabel}
                      onChange={(e) => setDraft({ ...draft, stats: { ...draft.stats, brandsLabel: e.target.value } })}
                    />
                  </label>
                  <label className={labelCls}>
                    Stat 3 Label
                    <input
                      className={inputCls}
                      value={draft.stats.brandsSub}
                      onChange={(e) => setDraft({ ...draft, stats: { ...draft.stats, brandsSub: e.target.value } })}
                    />
                  </label>
                  <label className={labelCls}>
                    Stat 4 Heading
                    <input
                      className={inputCls}
                      value={draft.stats.locationLabel}
                      onChange={(e) => setDraft({ ...draft, stats: { ...draft.stats, locationLabel: e.target.value } })}
                    />
                  </label>
                  <label className={labelCls}>
                    Stat 4 Label
                    <input
                      className={inputCls}
                      value={draft.stats.locationSub}
                      onChange={(e) => setDraft({ ...draft, stats: { ...draft.stats, locationSub: e.target.value } })}
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* SERVICES */}
          {tab === 'services' && (
            <div className="space-y-6">
              {draft.services.map((srv, idx) => (
                <div
                  key={srv.id}
                  className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] p-6 space-y-4"
                >
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="font-display text-lg font-semibold">
                      Service {idx + 1}: {srv.title}
                    </h2>
                    {draft.services.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            services: draft.services.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-neutral-400 hover:text-red-500 cursor-pointer"
                        aria-label="Remove service"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <label className={`${labelCls} sm:col-span-2`}>
                      Title
                      <input
                        className={inputCls}
                        value={srv.title}
                        onChange={(e) => {
                          const next = [...draft.services];
                          next[idx] = { ...srv, title: e.target.value };
                          setDraft({ ...draft, services: next });
                        }}
                      />
                    </label>
                    <label className={labelCls}>
                      Deposit (USD)
                      <input
                        type="number"
                        className={`${inputCls} font-mono`}
                        value={srv.depositUsd}
                        onChange={(e) => {
                          const next = [...draft.services];
                          next[idx] = { ...srv, depositUsd: Number(e.target.value) || 0 };
                          setDraft({ ...draft, services: next });
                        }}
                      />
                    </label>
                  </div>
                  <label className={labelCls}>
                    Description
                    <textarea
                      rows={3}
                      className={inputCls}
                      value={srv.description}
                      onChange={(e) => {
                        const next = [...draft.services];
                        next[idx] = { ...srv, description: e.target.value };
                        setDraft({ ...draft, services: next });
                      }}
                    />
                  </label>
                  <label className={labelCls}>
                    Highlights (one per line)
                    <textarea
                      rows={4}
                      className={inputCls}
                      value={srv.highlights.join('\n')}
                      onChange={(e) => {
                        const next = [...draft.services];
                        next[idx] = {
                          ...srv,
                          highlights: e.target.value
                            .split('\n')
                            .map((line) => line.trim())
                            .filter(Boolean),
                        };
                        setDraft({ ...draft, services: next });
                      }}
                    />
                  </label>
                  <div className="space-y-3">
                    <MediaUploadField
                      label="Service Image"
                      value={srv.image}
                      alt={srv.imageAlt}
                      kind="image"
                      aspectClass="aspect-[4/3]"
                      maxWidth={960}
                      targetMaxBytes={65_000}
                      onChange={(nextUrl) => {
                        const next = [...draft.services];
                        next[idx] = { ...srv, image: nextUrl };
                        setDraft({ ...draft, services: next });
                      }}
                    />
                    <label className={labelCls}>
                      Image Alt Text (SEO)
                      <input
                        className={inputCls}
                        value={srv.imageAlt}
                        onChange={(e) => {
                          const next = [...draft.services];
                          next[idx] = { ...srv, imageAlt: e.target.value };
                          setDraft({ ...draft, services: next });
                        }}
                      />
                    </label>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    services: [
                      ...draft.services,
                      {
                        id: `service-${Date.now()}`,
                        title: 'New Service',
                        description: 'Describe what is included.',
                        highlights: ['Custom scoped quote'],
                        ctaLabel: 'Book Service',
                        depositUsd: 500,
                        image: '/assets/musicbox/home_featured.jpg',
                        imageAlt: 'MusicBox Productions service photo',
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-neutral-300 dark:border-neutral-700 text-xs font-medium hover:border-amber-500 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Add Service</span>
              </button>
            </div>
          )}

          {/* STORE */}
          {tab === 'store' && (
            <div className="space-y-6">
              <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] p-6 space-y-4">
                <h2 className="font-display text-lg font-semibold">Featured Product</h2>
                <label className={labelCls}>
                  Product Title
                  <input
                    className={inputCls}
                    value={draft.store.title}
                    onChange={(e) => setDraft({ ...draft, store: { ...draft.store, title: e.target.value } })}
                  />
                </label>
                <label className={labelCls}>
                  Subtitle
                  <input
                    className={inputCls}
                    value={draft.store.subtitle}
                    onChange={(e) => setDraft({ ...draft, store: { ...draft.store, subtitle: e.target.value } })}
                  />
                </label>
                <label className={labelCls}>
                  Intro Paragraph
                  <textarea
                    rows={2}
                    className={inputCls}
                    value={draft.store.shortIntro}
                    onChange={(e) => setDraft({ ...draft, store: { ...draft.store, shortIntro: e.target.value } })}
                  />
                </label>
                <label className={labelCls}>
                  Full Description
                  <textarea
                    rows={3}
                    className={inputCls}
                    value={draft.store.description}
                    onChange={(e) => setDraft({ ...draft, store: { ...draft.store, description: e.target.value } })}
                  />
                </label>
                <label className={labelCls}>
                  Quote
                  <input
                    className={inputCls}
                    value={draft.store.quote}
                    onChange={(e) => setDraft({ ...draft, store: { ...draft.store, quote: e.target.value } })}
                  />
                </label>
                <div className="space-y-4">
                  <MediaUploadField
                    label="Product Cover Image"
                    value={draft.store.coverImage}
                    alt={draft.store.coverAlt}
                    kind="image"
                    aspectClass="aspect-[3/4]"
                    maxWidth={720}
                    targetMaxBytes={65_000}
                    objectFit="contain"
                    lightBg
                    onChange={(nextUrl) => setDraft({ ...draft, store: { ...draft.store, coverImage: nextUrl } })}
                  />
                  <MediaUploadField
                    label="Launch Flyer Image"
                    value={draft.store.flyerImage}
                    alt={draft.store.flyerAlt}
                    kind="image"
                    aspectClass="aspect-[4/5]"
                    maxWidth={720}
                    targetMaxBytes={65_000}
                    objectFit="contain"
                    lightBg
                    onChange={(nextUrl) => setDraft({ ...draft, store: { ...draft.store, flyerImage: nextUrl } })}
                  />
                  <label className={labelCls}>
                    Cover Alt Text (SEO)
                    <input
                      className={inputCls}
                      value={draft.store.coverAlt}
                      onChange={(e) => setDraft({ ...draft, store: { ...draft.store, coverAlt: e.target.value } })}
                    />
                  </label>
                </div>
                <label className={labelCls}>
                  Topics Covered (one per line)
                  <textarea
                    rows={4}
                    className={inputCls}
                    value={draft.store.topics.join('\n')}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        store: {
                          ...draft.store,
                          topics: e.target.value
                            .split('\n')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        },
                      })
                    }
                  />
                </label>
              </div>

              <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] p-6 space-y-4">
                <h2 className="font-display text-lg font-semibold">Editions &amp; Pricing</h2>
                {draft.store.variants.map((v, idx) => (
                  <div key={v.id} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                    <label className={`${labelCls} sm:col-span-5`}>
                      Edition Name
                      <input
                        className={inputCls}
                        value={v.name}
                        onChange={(e) => {
                          const next = [...draft.store.variants];
                          next[idx] = { ...v, name: e.target.value };
                          setDraft({ ...draft, store: { ...draft.store, variants: next } });
                        }}
                      />
                    </label>
                    <label className={`${labelCls} sm:col-span-2`}>
                      USD
                      <input
                        type="number"
                        className={`${inputCls} font-mono`}
                        value={v.priceUsd}
                        onChange={(e) => {
                          const next = [...draft.store.variants];
                          next[idx] = { ...v, priceUsd: Number(e.target.value) || 0 };
                          setDraft({ ...draft, store: { ...draft.store, variants: next } });
                        }}
                      />
                    </label>
                    <label className={`${labelCls} sm:col-span-5`}>
                      Note
                      <input
                        className={inputCls}
                        value={v.note}
                        onChange={(e) => {
                          const next = [...draft.store.variants];
                          next[idx] = { ...v, note: e.target.value };
                          setDraft({ ...draft, store: { ...draft.store, variants: next } });
                        }}
                      />
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* FOUNDER */}
          {tab === 'founder' && (
            <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] p-6 space-y-4">
              <h2 className="font-display text-lg font-semibold">Founder Profile</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className={labelCls}>
                  Name
                  <input
                    className={inputCls}
                    value={draft.founder.name}
                    onChange={(e) => setDraft({ ...draft, founder: { ...draft.founder, name: e.target.value } })}
                  />
                </label>
                <label className={labelCls}>
                  Handle
                  <input
                    className={`${inputCls} font-mono`}
                    value={draft.founder.handle}
                    onChange={(e) => setDraft({ ...draft, founder: { ...draft.founder, handle: e.target.value } })}
                  />
                </label>
              </div>
              <label className={labelCls}>
                Bio Line
                <input
                  className={inputCls}
                  value={draft.founder.bioLine}
                  onChange={(e) => setDraft({ ...draft, founder: { ...draft.founder, bioLine: e.target.value } })}
                />
              </label>
              <div className="grid grid-cols-3 gap-4">
                <label className={labelCls}>
                  Posts
                  <input
                    className={`${inputCls} font-mono`}
                    value={draft.founder.posts}
                    onChange={(e) => setDraft({ ...draft, founder: { ...draft.founder, posts: e.target.value } })}
                  />
                </label>
                <label className={labelCls}>
                  Followers
                  <input
                    className={`${inputCls} font-mono`}
                    value={draft.founder.followers}
                    onChange={(e) => setDraft({ ...draft, founder: { ...draft.founder, followers: e.target.value } })}
                  />
                </label>
                <label className={labelCls}>
                  Following
                  <input
                    className={`${inputCls} font-mono`}
                    value={draft.founder.following}
                    onChange={(e) => setDraft({ ...draft, founder: { ...draft.founder, following: e.target.value } })}
                  />
                </label>
              </div>
              <div className="space-y-4">
                <MediaUploadField
                  label="Founder Portrait"
                  value={draft.founder.portrait}
                  alt={draft.founder.portraitAlt}
                  kind="image"
                  aspectClass="aspect-square"
                  maxWidth={720}
                  targetMaxBytes={60_000}
                  onChange={(nextUrl) => setDraft({ ...draft, founder: { ...draft.founder, portrait: nextUrl } })}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className={labelCls}>
                    Portrait Alt Text (SEO)
                    <input
                      className={inputCls}
                      value={draft.founder.portraitAlt}
                      onChange={(e) => setDraft({ ...draft, founder: { ...draft.founder, portraitAlt: e.target.value } })}
                    />
                  </label>
                  <label className={labelCls}>
                    Instagram URL
                    <input
                      className={inputCls}
                      value={draft.founder.instagramUrl}
                      onChange={(e) => setDraft({ ...draft, founder: { ...draft.founder, instagramUrl: e.target.value } })}
                    />
                  </label>
                  <label className={`${labelCls} sm:col-span-2`}>
                    Website URL
                    <input
                      className={inputCls}
                      value={draft.founder.websiteUrl}
                      onChange={(e) => setDraft({ ...draft, founder: { ...draft.founder, websiteUrl: e.target.value } })}
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* SERIES */}
          {tab === 'series' && (
            <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] p-6 space-y-4">
              <h2 className="font-display text-lg font-semibold">Sound Guy: The Last Engineer</h2>
              <label className={labelCls}>
                Series Title
                <input
                  className={inputCls}
                  value={draft.series.heading}
                  onChange={(e) => setDraft({ ...draft, series: { ...draft.series, heading: e.target.value } })}
                />
              </label>
              <label className={labelCls}>
                Opening Hook
                <input
                  className={inputCls}
                  value={draft.series.lead}
                  onChange={(e) => setDraft({ ...draft, series: { ...draft.series, lead: e.target.value } })}
                />
              </label>
              <label className={labelCls}>
                Description
                <textarea
                  rows={3}
                  className={inputCls}
                  value={draft.series.body}
                  onChange={(e) => setDraft({ ...draft, series: { ...draft.series, body: e.target.value } })}
                />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className={labelCls}>
                  Episode 1 Link (YouTube / Reel)
                  <input
                    className={inputCls}
                    value={draft.series.youtubeUrl}
                    onChange={(e) => setDraft({ ...draft, series: { ...draft.series, youtubeUrl: e.target.value } })}
                  />
                </label>
                <label className={labelCls}>
                  Instagram URL (@SoundGuyTLE)
                  <input
                    className={inputCls}
                    value={draft.series.instagramUrl}
                    onChange={(e) => setDraft({ ...draft, series: { ...draft.series, instagramUrl: e.target.value } })}
                  />
                </label>
                <label className={labelCls}>
                  Episode 1 Title
                  <input
                    className={inputCls}
                    value={draft.series.episode1Title}
                    onChange={(e) => setDraft({ ...draft, series: { ...draft.series, episode1Title: e.target.value } })}
                  />
                </label>
                <label className={labelCls}>
                  Episode 2 Title
                  <input
                    className={inputCls}
                    value={draft.series.episode2Title}
                    onChange={(e) => setDraft({ ...draft, series: { ...draft.series, episode2Title: e.target.value } })}
                  />
                </label>
                <div className="sm:col-span-2">
                  <MediaUploadField
                    label="Series Thumbnail / Poster"
                    value={draft.series.thumbnail}
                    alt={draft.series.thumbnailAlt}
                    kind="image"
                    aspectClass="aspect-[16/9]"
                    maxWidth={960}
                    targetMaxBytes={65_000}
                    onChange={(nextUrl) => setDraft({ ...draft, series: { ...draft.series, thumbnail: nextUrl } })}
                  />
                </div>
                <label className={`${labelCls} sm:col-span-2`}>
                  Thumbnail Alt Text (SEO)
                  <input
                    className={inputCls}
                    value={draft.series.thumbnailAlt}
                    onChange={(e) => setDraft({ ...draft, series: { ...draft.series, thumbnailAlt: e.target.value } })}
                  />
                </label>
              </div>
            </div>
          )}

          {/* GALLERY & CLIENTS */}
          {tab === 'gallery' && (
            <div className="space-y-6">
              <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] p-6 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-lg font-semibold">Gallery Photos</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        gallery: [
                          {
                            src: '/assets/musicbox/home_featured.jpg',
                            title: 'New Production',
                            category: 'Live Production',
                            alt: 'MusicBox Productions live event production',
                          },
                          ...draft.gallery,
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-neutral-300 dark:border-neutral-700 text-xs font-medium hover:border-amber-500 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Photo</span>
                  </button>
                </div>

                <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
                  {draft.gallery.map((item, idx) => (
                    <div key={`${item.src}-${idx}`} className="py-5 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <MediaUploadField
                            label={`Photo ${idx + 1}`}
                            value={item.src}
                            alt={item.alt}
                            kind="image"
                            aspectClass="aspect-[4/3]"
                            maxWidth={960}
                            targetMaxBytes={60_000}
                            objectFit={item.objectFit}
                            lightBg={item.lightBg}
                            onChange={(nextUrl) => {
                              const next = [...draft.gallery];
                              next[idx] = { ...item, src: nextUrl };
                              setDraft({ ...draft, gallery: next });
                            }}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              gallery: draft.gallery.filter((_, i) => i !== idx),
                            })
                          }
                          aria-label="Delete photo"
                          className="mt-6 text-neutral-400 hover:text-red-500 cursor-pointer shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          className={inputCls}
                          placeholder="Title"
                          value={item.title}
                          onChange={(e) => {
                            const next = [...draft.gallery];
                            next[idx] = { ...item, title: e.target.value };
                            setDraft({ ...draft, gallery: next });
                          }}
                        />
                        <input
                          className={inputCls}
                          placeholder="Category"
                          value={item.category}
                          onChange={(e) => {
                            const next = [...draft.gallery];
                            next[idx] = { ...item, category: e.target.value };
                            setDraft({ ...draft, gallery: next });
                          }}
                        />
                        <input
                          className={`${inputCls} sm:col-span-2`}
                          placeholder="Descriptive Alt Text (SEO)"
                          value={item.alt}
                          onChange={(e) => {
                            const next = [...draft.gallery];
                            next[idx] = { ...item, alt: e.target.value };
                            setDraft({ ...draft, gallery: next });
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] p-6 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-lg font-semibold">Client Logos</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        clients: [
                          ...draft.clients,
                          { name: 'New Client', src: '/assets/musicbox/client_1.jpg' },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-neutral-300 dark:border-neutral-700 text-xs font-medium hover:border-amber-500 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Logo</span>
                  </button>
                </div>

                <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
                  {draft.clients.map((client, idx) => (
                    <div key={`${client.name}-${idx}`} className="py-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-3">
                        <input
                          className={inputCls}
                          placeholder="Client name"
                          value={client.name}
                          onChange={(e) => {
                            const next = [...draft.clients];
                            next[idx] = { ...client, name: e.target.value };
                            setDraft({ ...draft, clients: next });
                          }}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              clients: draft.clients.filter((_, i) => i !== idx),
                            })
                          }
                          aria-label="Delete client logo"
                          className="mt-1 text-neutral-400 hover:text-red-500 cursor-pointer shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <MediaUploadField
                        value={client.src}
                        alt={client.name}
                        kind="image"
                        compact
                        maxWidth={420}
                        targetMaxBytes={22_000}
                        objectFit="contain"
                        lightBg
                        onChange={(nextUrl) => {
                          const next = [...draft.clients];
                          next[idx] = { ...client, src: nextUrl };
                          setDraft({ ...draft, clients: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* CONTACT & SEO */}
          {tab === 'seo' && (
            <div className="space-y-6">
              <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] p-6 space-y-4">
                <h2 className="font-display text-lg font-semibold">Contact Details</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className={`${labelCls} sm:col-span-2`}>
                    Business Address
                    <input
                      className={inputCls}
                      value={draft.contact.address}
                      onChange={(e) => setDraft({ ...draft, contact: { ...draft.contact, address: e.target.value } })}
                    />
                  </label>
                  <label className={labelCls}>
                    Phone Display
                    <input
                      className={`${inputCls} font-mono`}
                      value={draft.contact.phoneDisplay}
                      onChange={(e) => setDraft({ ...draft, contact: { ...draft.contact, phoneDisplay: e.target.value } })}
                    />
                  </label>
                  <label className={labelCls}>
                    Primary Email
                    <input
                      className={inputCls}
                      value={draft.contact.email}
                      onChange={(e) => setDraft({ ...draft, contact: { ...draft.contact, email: e.target.value } })}
                    />
                  </label>
                  <label className={labelCls}>
                    Secondary Email
                    <input
                      className={inputCls}
                      value={draft.contact.secondaryEmail}
                      onChange={(e) => setDraft({ ...draft, contact: { ...draft.contact, secondaryEmail: e.target.value } })}
                    />
                  </label>
                  <label className={labelCls}>
                    WhatsApp Preset Message
                    <input
                      className={inputCls}
                      value={draft.contact.whatsappPreset}
                      onChange={(e) => setDraft({ ...draft, contact: { ...draft.contact, whatsappPreset: e.target.value } })}
                    />
                  </label>
                </div>
              </div>

              <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] p-6 space-y-4">
                <h2 className="font-display text-lg font-semibold">SEO &amp; AEO Metadata</h2>
                <label className={labelCls}>
                  Page Title (30–60 chars recommended)
                  <input
                    className={inputCls}
                    value={draft.seo.title}
                    onChange={(e) => setDraft({ ...draft, seo: { ...draft.seo, title: e.target.value } })}
                  />
                </label>
                <label className={labelCls}>
                  Meta Description (120–160 chars recommended)
                  <textarea
                    rows={2}
                    className={inputCls}
                    value={draft.seo.description}
                    onChange={(e) => setDraft({ ...draft, seo: { ...draft.seo, description: e.target.value } })}
                  />
                </label>
                <label className={labelCls}>
                  Target Keywords (comma-separated)
                  <textarea
                    rows={2}
                    className={inputCls}
                    value={draft.seo.keywords}
                    onChange={(e) => setDraft({ ...draft, seo: { ...draft.seo, keywords: e.target.value } })}
                  />
                </label>
                <div className="space-y-4">
                  <label className={labelCls}>
                    Service Area
                    <input
                      className={inputCls}
                      value={draft.seo.areaServed}
                      onChange={(e) => setDraft({ ...draft, seo: { ...draft.seo, areaServed: e.target.value } })}
                    />
                  </label>
                  <MediaUploadField
                    label="Social Share Image (OpenGraph)"
                    value={draft.seo.ogImage}
                    alt={draft.seo.title}
                    kind="image"
                    aspectClass="aspect-[16/9]"
                    maxWidth={1200}
                    targetMaxBytes={90_000}
                    onChange={(nextUrl) => setDraft({ ...draft, seo: { ...draft.seo, ogImage: nextUrl } })}
                  />
                </div>
              </div>

              <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] p-6 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-lg font-semibold">Answer Engine FAQs (JSON-LD)</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        seo: {
                          ...draft.seo,
                          faqs: [...draft.seo.faqs, { question: 'New question?', answer: 'Clear concise answer.' }],
                        },
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-neutral-300 dark:border-neutral-700 text-xs font-medium hover:border-amber-500 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add FAQ</span>
                  </button>
                </div>
                {draft.seo.faqs.map((faq, idx) => (
                  <div key={idx} className="pt-3 border-t border-neutral-200 dark:border-neutral-800 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <input
                        className={inputCls}
                        value={faq.question}
                        onChange={(e) => {
                          const next = [...draft.seo.faqs];
                          next[idx] = { ...faq, question: e.target.value };
                          setDraft({ ...draft, seo: { ...draft.seo, faqs: next } });
                        }}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            seo: {
                              ...draft.seo,
                              faqs: draft.seo.faqs.filter((_, i) => i !== idx),
                            },
                          })
                        }
                        aria-label="Remove FAQ"
                        className="mt-1 text-neutral-400 hover:text-red-500 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      className={inputCls}
                      value={faq.answer}
                      onChange={(e) => {
                        const next = [...draft.seo.faqs];
                        next[idx] = { ...faq, answer: e.target.value };
                        setDraft({ ...draft, seo: { ...draft.seo, faqs: next } });
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* INQUIRIES */}
          {tab === 'inquiries' && (
            <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] p-6">
              <h2 className="font-display text-lg font-semibold">Incoming Leads &amp; Inquiries</h2>
              {loadingInbox && (
                <p className="mt-4 text-sm text-neutral-500">Loading inquiries...</p>
              )}
              {inboxError && (
                <p className="mt-4 text-xs text-red-600 dark:text-red-400">{inboxError}</p>
              )}
              {!loadingInbox && inquiries.length === 0 && (
                <p className="mt-4 text-sm text-neutral-500 dark:text-neutral-400">
                  No inquiries yet. Submissions from the contact form will appear here.
                </p>
              )}
              <ul className="mt-4 divide-y divide-neutral-200 dark:divide-neutral-800">
                {inquiries.map((inq) => (
                  <li key={inq.id} className="py-4 space-y-2">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-semibold text-neutral-950 dark:text-white">
                          {inq.name} · <span className="font-normal text-neutral-500">{inq.service}</span>
                        </div>
                        <a
                          href={sanitizeMailto(inq.email)}
                          className="text-xs font-mono text-amber-600 dark:text-amber-400 hover:underline"
                        >
                          {inq.email}
                        </a>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          aria-label="Inquiry status"
                          value={inq.status}
                          onChange={async (e) => {
                            const status = e.target.value as InquiryRecord['status'];
                            setInboxError('');
                            try {
                              await updateInquiryStatus(inq.id, status);
                              setInquiries((prev) =>
                                prev.map((row) => (row.id === inq.id ? { ...row, status } : row)),
                              );
                              pushAlert({
                                kind: 'action',
                                title: 'Inquiry updated',
                                detail: `${inq.name} marked as ${status}.`,
                              });
                            } catch (err) {
                              const msg = err instanceof Error ? err.message : 'Unable to update inquiry status.';
                              setInboxError(msg);
                              pushAlert({ kind: 'error', title: 'Update failed', detail: msg });
                            }
                          }}
                          className="rounded border border-neutral-300 dark:border-neutral-700 bg-transparent px-2 py-1 text-xs cursor-pointer"
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="booked">Booked</option>
                          <option value="archived">Archived</option>
                        </select>
                        <button
                          type="button"
                          aria-label="Delete inquiry"
                          onClick={async () => {
                            setInboxError('');
                            try {
                              await deleteInquiry(inq.id);
                              setInquiries((prev) => prev.filter((row) => row.id !== inq.id));
                              pushAlert({
                                kind: 'action',
                                title: 'Inquiry deleted',
                                detail: `Removed inquiry from ${inq.name}.`,
                              });
                            } catch (err) {
                              const msg = err instanceof Error ? err.message : 'Unable to delete inquiry.';
                              setInboxError(msg);
                              pushAlert({ kind: 'error', title: 'Delete failed', detail: msg });
                            }
                          }}
                          className="text-neutral-400 hover:text-red-500 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-neutral-700 dark:text-neutral-300 whitespace-pre-wrap">
                      {inq.message}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* ORDERS & BOOKINGS */}
          {tab === 'orders' && (
            <div className="space-y-6">
              {inboxError && (
                <div role="alert" className="rounded-md border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-700 dark:text-red-300">
                  {inboxError}
                </div>
              )}
              <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] p-6">
                <h2 className="font-display text-lg font-semibold">Store Orders</h2>
                {orders.length === 0 ? (
                  <p className="mt-3 text-sm text-neutral-500">No store orders recorded yet.</p>
                ) : (
                  <ul className="mt-4 divide-y divide-neutral-200 dark:divide-neutral-800">
                    {orders.map((ord) => (
                      <li key={ord.id} className="py-4 flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="text-sm font-semibold">
                            <span className="font-mono">{ord.orderId}</span> · {ord.fullName}
                          </div>
                          <div className="text-xs text-neutral-500 mt-0.5">
                            {ord.email} · {ord.itemSummary}
                          </div>
                          <div className="text-xs font-mono tabular-nums text-amber-600 dark:text-amber-400 mt-1">
                            ${ord.totalUsd.toFixed(2)} USD ({ord.currency}) · {ord.paymentMethod}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <select
                            aria-label="Order status"
                            value={ord.status}
                            onChange={async (e) => {
                              const status = e.target.value as OrderRecord['status'];
                              setInboxError('');
                              try {
                                await updateOrderStatus(ord.id, status);
                                setOrders((prev) =>
                                  prev.map((row) => (row.id === ord.id ? { ...row, status } : row)),
                                );
                                pushAlert({
                                  kind: 'action',
                                  title: 'Order updated',
                                  detail: `${ord.orderId} marked as ${status}.`,
                                });
                              } catch (err) {
                                const msg = err instanceof Error ? err.message : 'Unable to update order status.';
                                setInboxError(msg);
                                pushAlert({ kind: 'error', title: 'Update failed', detail: msg });
                              }
                            }}
                            className="rounded border border-neutral-300 dark:border-neutral-700 bg-transparent px-2 py-1 text-xs cursor-pointer"
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="fulfilled">Fulfilled</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                          <button
                            type="button"
                            aria-label="Delete order"
                            onClick={async () => {
                              setInboxError('');
                              try {
                                await deleteOrder(ord.id);
                                setOrders((prev) => prev.filter((row) => row.id !== ord.id));
                                pushAlert({
                                  kind: 'action',
                                  title: 'Order deleted',
                                  detail: `Removed order ${ord.orderId}.`,
                                });
                              } catch (err) {
                                const msg = err instanceof Error ? err.message : 'Unable to delete order.';
                                setInboxError(msg);
                                pushAlert({ kind: 'error', title: 'Delete failed', detail: msg });
                              }
                            }}
                            className="text-neutral-400 hover:text-red-500 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] p-6">
                <h2 className="font-display text-lg font-semibold">Production Deposit Holds</h2>
                {bookings.length === 0 ? (
                  <p className="mt-3 text-sm text-neutral-500">No deposit holds recorded yet.</p>
                ) : (
                  <ul className="mt-4 divide-y divide-neutral-200 dark:divide-neutral-800">
                    {bookings.map((bkg) => (
                      <li key={bkg.id} className="py-4 flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="text-sm font-semibold">
                            <span className="font-mono">{bkg.reference}</span> · {bkg.clientName}
                          </div>
                          <div className="text-xs text-neutral-500 mt-0.5">
                            {bkg.clientEmail} {bkg.eventDate ? `· Event: ${bkg.eventDate}` : ''}
                          </div>
                          <div className="text-xs font-mono tabular-nums text-amber-600 dark:text-amber-400 mt-1">
                            ${bkg.amountUsd.toFixed(2)} USD ({bkg.currency}) · {bkg.paymentMethod}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <select
                            aria-label="Booking status"
                            value={bkg.status}
                            onChange={async (e) => {
                              const status = e.target.value as BookingRecord['status'];
                              setInboxError('');
                              try {
                                await updateBookingStatus(bkg.id, status);
                                setBookings((prev) =>
                                  prev.map((row) => (row.id === bkg.id ? { ...row, status } : row)),
                                );
                                pushAlert({
                                  kind: 'action',
                                  title: 'Booking updated',
                                  detail: `${bkg.reference} marked as ${status}.`,
                                });
                              } catch (err) {
                                const msg = err instanceof Error ? err.message : 'Unable to update booking status.';
                                setInboxError(msg);
                                pushAlert({ kind: 'error', title: 'Update failed', detail: msg });
                              }
                            }}
                            className="rounded border border-neutral-300 dark:border-neutral-700 bg-transparent px-2 py-1 text-xs cursor-pointer"
                          >
                            <option value="hold">Hold</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                          <button
                            type="button"
                            aria-label="Delete booking"
                            onClick={async () => {
                              setInboxError('');
                              try {
                                await deleteBooking(bkg.id);
                                setBookings((prev) => prev.filter((row) => row.id !== bkg.id));
                                pushAlert({
                                  kind: 'action',
                                  title: 'Booking deleted',
                                  detail: `Removed booking ${bkg.reference}.`,
                                });
                              } catch (err) {
                                const msg = err instanceof Error ? err.message : 'Unable to delete booking.';
                                setInboxError(msg);
                                pushAlert({ kind: 'error', title: 'Delete failed', detail: msg });
                              }
                            }}
                            className="text-neutral-400 hover:text-red-500 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {/* EVENTS & REELS */}
          {tab === 'events' && (
            <EventsReelsAdminPage
              events={draft.events ?? DEFAULT_SITE_CONFIG.events ?? []}
              reels={draft.reels ?? DEFAULT_SITE_CONFIG.reels ?? []}
              onEventsChange={(next) => setDraft({ ...draft, events: next })}
              onReelsChange={(next) => setDraft({ ...draft, reels: next })}
            />
          )}

          {/* SECTIONS & VISIBILITY */}
          {tab === 'sections' && (
            <SectionsManagerPage
              sections={draft.sections ?? DEFAULT_SITE_CONFIG.sections!}
              onChange={(next) => setDraft({ ...draft, sections: next })}
            />
          )}

          {/* GEAR & ABOUT */}
          {tab === 'gearAbout' && (
            <GearAboutAdminPage
              gear={draft.gear ?? DEFAULT_SITE_CONFIG.gear!}
              about={draft.about ?? DEFAULT_SITE_CONFIG.about!}
              onGearChange={(next) => setDraft({ ...draft, gear: next })}
              onAboutChange={(next) => setDraft({ ...draft, about: next })}
            />
          )}

          {/* PIXELS & TRACKING */}
          {tab === 'pixels' && (
            <PixelsSettingsPage
              tracking={draft.tracking ?? DEFAULT_SITE_CONFIG.tracking!}
              onChange={(next) => setDraft({ ...draft, tracking: next })}
            />
          )}
        </main>
      </div>
    </div>
  );
}
