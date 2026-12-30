import {
  Activity,
  ArrowUpRight,
  GripVertical,
  MessageCircle,
  Pencil,
  RefreshCw,
  RotateCcw,
  Search,
  Smartphone,
  Users,
  FileText,
  Layers,
} from 'lucide-react';
import { DragEvent, ReactNode, useMemo, useState } from 'react';
import { AnalyticsEventRecord, SiteHealthResult } from '../lib/analytics';
import {
  BookingRecord,
  InquiryRecord,
  OrderRecord,
  SiteSearchMetrics,
  SiteServiceItem,
} from '../lib/siteConfig';

type KpiCardId =
  | 'visitors'
  | 'whatsapp'
  | 'quotes'
  | 'services'
  | 'devices'
  | 'search'
  | 'health';

type ColumnId = 'traffic' | 'conversions' | 'engagement' | 'search_health';

type BoardLayout = Record<ColumnId, KpiCardId[]>;

const STORAGE_KEY = 'mbp_admin_kpi_kanban_v1';

const DEFAULT_LAYOUT: BoardLayout = {
  traffic: ['visitors', 'devices'],
  conversions: ['quotes', 'whatsapp'],
  engagement: ['services'],
  search_health: ['search', 'health'],
};

const COLUMNS: { id: ColumnId; title: string }[] = [
  { id: 'traffic', title: 'Traffic & Reach' },
  { id: 'conversions', title: 'Conversions' },
  { id: 'engagement', title: 'Engagement' },
  { id: 'search_health', title: 'Search & Health' },
];

function loadSavedLayout(): BoardLayout {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_LAYOUT;
    const parsed = JSON.parse(raw) as Partial<BoardLayout>;
    const allDefault: KpiCardId[] = Object.values(DEFAULT_LAYOUT).flat();
    const seen = new Set<KpiCardId>();
    const next: BoardLayout = {
      traffic: [],
      conversions: [],
      engagement: [],
      search_health: [],
    };
    (Object.keys(next) as ColumnId[]).forEach((colId) => {
      const list = Array.isArray(parsed[colId]) ? parsed[colId]! : [];
      list.forEach((id) => {
        if (allDefault.includes(id) && !seen.has(id)) {
          next[colId].push(id);
          seen.add(id);
        }
      });
    });
    allDefault.forEach((id) => {
      if (!seen.has(id)) {
        const homeCol = (Object.keys(DEFAULT_LAYOUT) as ColumnId[]).find((c) =>
          DEFAULT_LAYOUT[c].includes(id),
        )!;
        next[homeCol].push(id);
      }
    });
    return next;
  } catch {
    return DEFAULT_LAYOUT;
  }
}

function saveLayout(layout: BoardLayout) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(layout));
  } catch {
    // ignore storage errors
  }
}

function layoutsEqual(a: BoardLayout, b: BoardLayout): boolean {
  return (Object.keys(DEFAULT_LAYOUT) as ColumnId[]).every(
    (col) => a[col].length === b[col].length && a[col].every((id, idx) => id === b[col][idx]),
  );
}

interface AnalyticsKanbanBoardProps {
  events: AnalyticsEventRecord[];
  inquiries: InquiryRecord[];
  orders: OrderRecord[];
  bookings: BookingRecord[];
  services: SiteServiceItem[];
  searchMetrics: SiteSearchMetrics;
  onSearchMetricsChange: (next: SiteSearchMetrics) => void;
  health: SiteHealthResult | null;
  probingHealth: boolean;
  onProbeHealth: () => void;
  onRefreshAnalytics: () => void;
  loadingAnalytics: boolean;
  onOpenInquiries: () => void;
  onOpenOrders: () => void;
}

export function AnalyticsKanbanBoard({
  events,
  inquiries,
  orders,
  bookings,
  services,
  searchMetrics,
  onSearchMetricsChange,
  health,
  probingHealth,
  onProbeHealth,
  onRefreshAnalytics,
  loadingAnalytics,
  onOpenInquiries,
  onOpenOrders,
}: AnalyticsKanbanBoardProps) {
  const [layout, setLayout] = useState<BoardLayout>(() => loadSavedLayout());
  const [draggedCard, setDraggedCard] = useState<KpiCardId | null>(null);
  const [hoverCol, setHoverCol] = useState<ColumnId | null>(null);
  const [editingSearch, setEditingSearch] = useState(false);

  const metrics = useMemo(() => {
    const now = Date.now();
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const todayMs = startOfToday.getTime();
    const sevenDaysMs = now - 7 * 24 * 60 * 60 * 1000;

    const visitEvents = events.filter((e) => e.type === 'visit');
    const totalVisits = visitEvents.length;
    const visitsToday = visitEvents.filter((e) => {
      const ms = e.createdAt?.toMillis?.() ?? 0;
      return ms >= todayMs;
    }).length;
    const visits7d = visitEvents.filter((e) => {
      const ms = e.createdAt?.toMillis?.() ?? 0;
      return ms >= sevenDaysMs;
    }).length;

    const whatsappEvents = events.filter((e) => e.type === 'whatsapp_click');
    const whatsappTotal = whatsappEvents.length;
    const whatsappFloating = whatsappEvents.filter((e) => e.target === 'floating').length;
    const whatsappContact = whatsappTotal - whatsappFloating;

    // Device split across visits (or all events if no visits logged yet)
    const devicePool = visitEvents.length > 0 ? visitEvents : events;
    const mobileCount = devicePool.filter((e) => e.device === 'mobile').length;
    const desktopCount = devicePool.filter((e) => e.device === 'desktop').length;
    const deviceTotal = mobileCount + desktopCount;
    const mobilePct = deviceTotal > 0 ? Math.round((mobileCount / deviceTotal) * 100) : 0;
    const desktopPct = deviceTotal > 0 ? 100 - mobilePct : 0;

    // Most visited service pages
    const serviceCounts = new Map<string, number>();
    services.forEach((s) => serviceCounts.set(s.title, 0));
    events
      .filter((e) => e.type === 'service_view' && e.target)
      .forEach((e) => {
        const key = e.target!;
        serviceCounts.set(key, (serviceCounts.get(key) ?? 0) + 1);
      });
    const rankedServices = Array.from(serviceCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    const maxServiceViews = rankedServices[0]?.count ?? 0;

    // Real page load samples
    const loadSamples = visitEvents
      .map((e) => e.loadMs)
      .filter((v): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0);
    const avgLoadMs =
      loadSamples.length > 0
        ? Math.round(loadSamples.reduce((sum, n) => sum + n, 0) / loadSamples.length)
        : health?.browserLoadMs ?? null;

    // Quotes & conversion
    const totalQuotes = inquiries.length;
    const newQuotes = inquiries.filter((i) => i.status === 'new').length;
    const bookedQuotes = inquiries.filter((i) => i.status === 'booked').length;
    const quoteRate =
      totalVisits > 0 ? ((totalQuotes / totalVisits) * 100).toFixed(1) : null;

    return {
      totalVisits,
      visitsToday,
      visits7d,
      whatsappTotal,
      whatsappFloating,
      whatsappContact,
      mobileCount,
      desktopCount,
      deviceTotal,
      mobilePct,
      desktopPct,
      rankedServices,
      maxServiceViews,
      avgLoadMs,
      loadSampleCount: loadSamples.length,
      totalQuotes,
      newQuotes,
      bookedQuotes,
      quoteRate,
    };
  }, [events, inquiries, services, health?.browserLoadMs]);

  const isCustomized = !layoutsEqual(layout, DEFAULT_LAYOUT);

  const moveCardToColumn = (cardId: KpiCardId, targetCol: ColumnId) => {
    setLayout((prev) => {
      const next: BoardLayout = {
        traffic: prev.traffic.filter((id) => id !== cardId),
        conversions: prev.conversions.filter((id) => id !== cardId),
        engagement: prev.engagement.filter((id) => id !== cardId),
        search_health: prev.search_health.filter((id) => id !== cardId),
      };
      next[targetCol] = [...next[targetCol], cardId];
      saveLayout(next);
      return next;
    });
  };

  const handleDragStart = (e: DragEvent<HTMLDivElement>, cardId: KpiCardId) => {
    setDraggedCard(cardId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', cardId);
  };

  const handleDrop = (e: DragEvent<HTMLElement>, targetCol: ColumnId) => {
    e.preventDefault();
    const cardId = (e.dataTransfer.getData('text/plain') as KpiCardId) || draggedCard;
    if (cardId) {
      moveCardToColumn(cardId, targetCol);
    }
    setDraggedCard(null);
    setHoverCol(null);
  };

  const handleResetBoard = () => {
    setLayout(DEFAULT_LAYOUT);
    saveLayout(DEFAULT_LAYOUT);
  };

  const searchCtr =
    searchMetrics.impressions > 0
      ? ((searchMetrics.clicks / searchMetrics.impressions) * 100).toFixed(2)
      : null;

  const renderCardBody = (id: KpiCardId): { title: string; icon: ReactNode; body: ReactNode } => {
    switch (id) {
      case 'visitors':
        return {
          title: 'Website visitors',
          icon: <Users className="h-4 w-4 text-amber-500 shrink-0" />,
          body: (
            <div>
              <div className="font-mono text-3xl font-semibold tabular-nums text-neutral-950 dark:text-white">
                {metrics.totalVisits.toLocaleString()}
              </div>
              <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                Tracked sessions (max 500 recent)
              </p>
              <div className="mt-4 pt-3 border-t border-neutral-200 dark:border-neutral-800 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-neutral-500 dark:text-neutral-400">Today</span>
                  <div className="mt-0.5 font-mono font-semibold tabular-nums text-neutral-950 dark:text-white">
                    {metrics.visitsToday}
                  </div>
                </div>
                <div>
                  <span className="text-neutral-500 dark:text-neutral-400">Last 7 days</span>
                  <div className="mt-0.5 font-mono font-semibold tabular-nums text-neutral-950 dark:text-white">
                    {metrics.visits7d}
                  </div>
                </div>
              </div>
            </div>
          ),
        };

      case 'devices':
        return {
          title: 'Mobile vs desktop engagement',
          icon: <Smartphone className="h-4 w-4 text-amber-500 shrink-0" />,
          body: (
            <div>
              {metrics.deviceTotal === 0 ? (
                <p className="text-xs text-neutral-500 dark:text-neutral-400 py-2">
                  Waiting for visitor sessions to record device breakdown.
                </p>
              ) : (
                <>
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <span className="font-mono text-2xl font-semibold tabular-nums text-neutral-950 dark:text-white">
                        {metrics.mobilePct}%
                      </span>
                      <span className="ml-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                        mobile
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-2xl font-semibold tabular-nums text-neutral-950 dark:text-white">
                        {metrics.desktopPct}%
                      </span>
                      <span className="ml-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                        desktop
                      </span>
                    </div>
                  </div>
                  <div
                    className="mt-3 h-2.5 w-full rounded-sm bg-neutral-200 dark:bg-neutral-800 overflow-hidden flex"
                    role="img"
                    aria-label={`${metrics.mobilePct}% mobile, ${metrics.desktopPct}% desktop`}
                  >
                    <div
                      className="h-full bg-amber-500 transition-all duration-300"
                      style={{ width: `${metrics.mobilePct}%` }}
                    />
                    <div
                      className="h-full bg-neutral-700 dark:bg-neutral-300 transition-all duration-300"
                      style={{ width: `${metrics.desktopPct}%` }}
                    />
                  </div>
                  <div className="mt-3 pt-3 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between text-xs text-neutral-600 dark:text-neutral-400">
                    <span className="font-mono tabular-nums">{metrics.mobileCount} mobile</span>
                    <span className="font-mono tabular-nums">{metrics.desktopCount} desktop</span>
                  </div>
                </>
              )}
            </div>
          ),
        };

      case 'quotes':
        return {
          title: 'Quote requests',
          icon: <FileText className="h-4 w-4 text-amber-500 shrink-0" />,
          body: (
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <div className="font-mono text-3xl font-semibold tabular-nums text-neutral-950 dark:text-white">
                  {metrics.totalQuotes}
                </div>
                {metrics.quoteRate !== null && (
                  <span className="font-mono text-xs tabular-nums text-amber-600 dark:text-amber-400">
                    {metrics.quoteRate}% conv.
                  </span>
                )}
              </div>
              <div className="mt-4 pt-3 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-2 text-xs">
                <span className="text-neutral-600 dark:text-neutral-400">
                  <span className="font-mono font-semibold tabular-nums text-neutral-950 dark:text-white">
                    {metrics.newQuotes}
                  </span>{' '}
                  new ·{' '}
                  <span className="font-mono font-semibold tabular-nums text-neutral-950 dark:text-white">
                    {metrics.bookedQuotes}
                  </span>{' '}
                  booked
                </span>
                <button
                  type="button"
                  onClick={onOpenInquiries}
                  className="inline-flex items-center gap-1 font-medium text-neutral-900 dark:text-white hover:text-amber-600 dark:hover:text-amber-400 cursor-pointer"
                >
                  <span>Open</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ),
        };

      case 'whatsapp':
        return {
          title: 'WhatsApp enquiry clicks',
          icon: <MessageCircle className="h-4 w-4 text-amber-500 shrink-0" />,
          body: (
            <div>
              <div className="font-mono text-3xl font-semibold tabular-nums text-neutral-950 dark:text-white">
                {metrics.whatsappTotal.toLocaleString()}
              </div>
              <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                Clicks on floating &amp; contact WhatsApp links
              </p>
              <div className="mt-4 pt-3 border-t border-neutral-200 dark:border-neutral-800 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-neutral-500 dark:text-neutral-400">Floating CTA</span>
                  <div className="mt-0.5 font-mono font-semibold tabular-nums text-neutral-950 dark:text-white">
                    {metrics.whatsappFloating}
                  </div>
                </div>
                <div>
                  <span className="text-neutral-500 dark:text-neutral-400">Contact form</span>
                  <div className="mt-0.5 font-mono font-semibold tabular-nums text-neutral-950 dark:text-white">
                    {metrics.whatsappContact}
                  </div>
                </div>
              </div>
            </div>
          ),
        };

      case 'services':
        return {
          title: 'Most visited service pages',
          icon: <Layers className="h-4 w-4 text-amber-500 shrink-0" />,
          body: (
            <div className="space-y-3">
              {metrics.rankedServices.map((svc, idx) => {
                const widthPct =
                  metrics.maxServiceViews > 0
                    ? Math.max(6, Math.round((svc.count / metrics.maxServiceViews) * 100))
                    : 0;
                return (
                  <div key={svc.name}>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-neutral-800 dark:text-neutral-200 truncate">
                        <span className="font-mono text-neutral-400 mr-1.5">{idx + 1}.</span>
                        {svc.name}
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-neutral-950 dark:text-white shrink-0">
                        {svc.count}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full rounded-sm bg-neutral-200 dark:bg-neutral-800 overflow-hidden">
                      <div
                        className="h-full bg-amber-500 transition-all duration-300"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
              <p className="pt-2 border-t border-neutral-200 dark:border-neutral-800 text-xs text-neutral-500 dark:text-neutral-400">
                Counts section views and service CTA clicks.
              </p>
            </div>
          ),
        };

      case 'search':
        return {
          title: 'Search impressions & clicks',
          icon: <Search className="h-4 w-4 text-amber-500 shrink-0" />,
          body: (
            <div>
              {editingSearch ? (
                <div className="space-y-2.5 text-xs">
                  <label className="block text-neutral-600 dark:text-neutral-400">
                    Impressions
                    <input
                      type="number"
                      min={0}
                      className="mt-1 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-transparent px-2.5 py-1.5 font-mono text-xs text-neutral-950 dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                      value={searchMetrics.impressions}
                      onChange={(e) =>
                        onSearchMetricsChange({
                          ...searchMetrics,
                          impressions: Math.max(0, Number(e.target.value) || 0),
                          updatedAt: new Date().toLocaleDateString(),
                        })
                      }
                    />
                  </label>
                  <label className="block text-neutral-600 dark:text-neutral-400">
                    Clicks
                    <input
                      type="number"
                      min={0}
                      className="mt-1 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-transparent px-2.5 py-1.5 font-mono text-xs text-neutral-950 dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                      value={searchMetrics.clicks}
                      onChange={(e) =>
                        onSearchMetricsChange({
                          ...searchMetrics,
                          clicks: Math.max(0, Number(e.target.value) || 0),
                          updatedAt: new Date().toLocaleDateString(),
                        })
                      }
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="block text-neutral-600 dark:text-neutral-400">
                      Avg pos.
                      <input
                        type="text"
                        placeholder="e.g. 12.4"
                        className="mt-1 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-transparent px-2.5 py-1.5 font-mono text-xs text-neutral-950 dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                        value={searchMetrics.avgPosition}
                        onChange={(e) =>
                          onSearchMetricsChange({
                            ...searchMetrics,
                            avgPosition: e.target.value,
                            updatedAt: new Date().toLocaleDateString(),
                          })
                        }
                      />
                    </label>
                    <label className="block text-neutral-600 dark:text-neutral-400">
                      Period
                      <input
                        type="text"
                        placeholder="Last 28 days"
                        className="mt-1 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-transparent px-2.5 py-1.5 text-xs text-neutral-950 dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                        value={searchMetrics.period}
                        onChange={(e) =>
                          onSearchMetricsChange({
                            ...searchMetrics,
                            period: e.target.value,
                            updatedAt: new Date().toLocaleDateString(),
                          })
                        }
                      />
                    </label>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-neutral-500 dark:text-neutral-400">
                      Click Save &amp; Publish to store
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditingSearch(false)}
                      className="font-semibold text-amber-600 dark:text-amber-400 cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="text-xs text-neutral-500 dark:text-neutral-400">
                        Impressions
                      </div>
                      <div className="mt-0.5 font-mono text-2xl font-semibold tabular-nums text-neutral-950 dark:text-white">
                        {searchMetrics.impressions > 0
                          ? searchMetrics.impressions.toLocaleString()
                          : '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-neutral-500 dark:text-neutral-400">Clicks</div>
                      <div className="mt-0.5 font-mono text-2xl font-semibold tabular-nums text-neutral-950 dark:text-white">
                        {searchMetrics.clicks > 0 ? searchMetrics.clicks.toLocaleString() : '—'}
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-2 text-xs">
                    <span className="text-neutral-500 dark:text-neutral-400">
                      {searchCtr !== null ? (
                        <>
                          CTR{' '}
                          <span className="font-mono font-semibold tabular-nums text-neutral-950 dark:text-white">
                            {searchCtr}%
                          </span>
                          {searchMetrics.avgPosition ? ` · Pos ${searchMetrics.avgPosition}` : ''}
                        </>
                      ) : (
                        'Log Search Console totals'
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditingSearch(true)}
                      className="inline-flex items-center gap-1 font-medium text-neutral-900 dark:text-white hover:text-amber-600 dark:hover:text-amber-400 cursor-pointer"
                    >
                      <Pencil className="h-3 w-3" />
                      <span>Edit</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          ),
        };

      case 'health':
        return {
          title: 'Website availability & performance',
          icon: <Activity className="h-4 w-4 text-amber-500 shrink-0" />,
          body: (
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <span
                  className={`font-display text-xl font-semibold ${
                    health === null
                      ? 'text-neutral-500'
                      : health.online
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {health === null ? 'Checking...' : health.online ? 'Available' : 'Unreachable'}
                </span>
                {health?.statusCode && (
                  <span className="font-mono text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
                    HTTP {health.statusCode}
                  </span>
                )}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-neutral-500 dark:text-neutral-400">Ping latency</span>
                  <div className="mt-0.5 font-mono text-base font-semibold tabular-nums text-neutral-950 dark:text-white">
                    {health?.responseMs !== null && health?.responseMs !== undefined
                      ? `${health.responseMs} ms`
                      : '—'}
                  </div>
                </div>
                <div>
                  <span className="text-neutral-500 dark:text-neutral-400">Avg load</span>
                  <div className="mt-0.5 font-mono text-base font-semibold tabular-nums text-neutral-950 dark:text-white">
                    {metrics.avgLoadMs !== null ? `${(metrics.avgLoadMs / 1000).toFixed(2)} s` : '—'}
                  </div>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-2 text-xs">
                <span className="text-neutral-500 dark:text-neutral-400">
                  {health ? `Checked ${health.checkedAt}` : 'Live probe'}
                  {metrics.loadSampleCount > 0 ? ` · ${metrics.loadSampleCount} samples` : ''}
                </span>
                <button
                  type="button"
                  disabled={probingHealth}
                  onClick={onProbeHealth}
                  className="inline-flex items-center gap-1 font-medium text-neutral-900 dark:text-white hover:text-amber-600 dark:hover:text-amber-400 disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className={`h-3 w-3 ${probingHealth ? 'animate-spin' : ''}`} />
                  <span>Check</span>
                </button>
              </div>
            </div>
          ),
        };
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-neutral-950 dark:text-white">
            Analytics Board
          </h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Drag KPI cards between columns to arrange your dashboard view.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isCustomized && (
            <button
              type="button"
              onClick={handleResetBoard}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-neutral-300 dark:border-neutral-700 text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset board</span>
            </button>
          )}
          <button
            type="button"
            disabled={loadingAnalytics}
            onClick={() => {
              onRefreshAnalytics();
              onProbeHealth();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#131317] text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:border-amber-500 disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingAnalytics ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Kanban Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
        {COLUMNS.map((column) => {
          const cards = layout[column.id];
          const isOver = hoverCol === column.id;
          return (
            <section
              key={column.id}
              onDragOver={(e) => {
                e.preventDefault();
                if (hoverCol !== column.id) setHoverCol(column.id);
              }}
              onDragLeave={() => setHoverCol((prev) => (prev === column.id ? null : prev))}
              onDrop={(e) => handleDrop(e, column.id)}
              className={`rounded-xl border p-3 min-h-[260px] transition-colors ${
                isOver
                  ? 'border-amber-500 bg-amber-500/5'
                  : 'border-neutral-200 dark:border-neutral-800/90 bg-neutral-100/80 dark:bg-[#101013]'
              }`}
            >
              <div className="px-1.5 pb-3 flex items-center justify-between gap-2">
                <h2 className="text-xs font-semibold tracking-wide text-neutral-600 dark:text-neutral-400">
                  {column.title}
                </h2>
                <span className="font-mono text-xs tabular-nums text-neutral-400 dark:text-neutral-500">
                  {cards.length}
                </span>
              </div>

              <div className="space-y-3">
                {cards.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-neutral-300 dark:border-neutral-700 p-5 text-center text-xs text-neutral-500 dark:text-neutral-400">
                    Drop a KPI card here
                  </div>
                ) : (
                  cards.map((cardId) => {
                    const { title, icon, body } = renderCardBody(cardId);
                    const dragging = draggedCard === cardId;
                    return (
                      <div
                        key={cardId}
                        draggable
                        onDragStart={(e) => handleDragStart(e, cardId)}
                        onDragEnd={() => {
                          setDraggedCard(null);
                          setHoverCol(null);
                        }}
                        className={`rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#15151a] p-4 transition-opacity cursor-grab active:cursor-grabbing ${
                          dragging ? 'opacity-45' : 'opacity-100'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <div className="flex items-center gap-2 min-w-0">
                            {icon}
                            <h3 className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 leading-snug">
                              {title}
                            </h3>
                          </div>
                          <GripVertical
                            aria-hidden="true"
                            className="h-4 w-4 text-neutral-400 shrink-0"
                          />
                        </div>
                        {body}
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          );
        })}
      </div>

      {/* Compact Secondary Operations Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
        <button
          type="button"
          onClick={onOpenOrders}
          className="text-left rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] p-4 hover:border-amber-500/60 transition-colors cursor-pointer"
        >
          <div className="text-xs text-neutral-500 dark:text-neutral-400">Store Orders</div>
          <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-neutral-950 dark:text-white">
            {orders.length}
          </div>
        </button>
        <button
          type="button"
          onClick={onOpenOrders}
          className="text-left rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] p-4 hover:border-amber-500/60 transition-colors cursor-pointer"
        >
          <div className="text-xs text-neutral-500 dark:text-neutral-400">Booking Deposits</div>
          <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-neutral-950 dark:text-white">
            {bookings.length}
          </div>
        </button>
        <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] p-4">
          <div className="text-xs text-neutral-500 dark:text-neutral-400">Services Active</div>
          <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-neutral-950 dark:text-white">
            {services.length}
          </div>
        </div>
        <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] p-4">
          <div className="text-xs text-neutral-500 dark:text-neutral-400">Analytics Events</div>
          <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-neutral-950 dark:text-white">
            {events.length}
          </div>
        </div>
      </div>
    </div>
  );
}
