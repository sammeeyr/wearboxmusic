import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
} from 'firebase/firestore';
import { hasAnalyticsConsent } from './consent';
import { db, handleFirestoreError, OperationType } from './firebase';

export type AnalyticsEventType = 'visit' | 'whatsapp_click' | 'service_view';
export type AnalyticsDevice = 'mobile' | 'desktop';

export interface AnalyticsEventRecord {
  id: string;
  type: AnalyticsEventType;
  device: AnalyticsDevice;
  target?: string;
  loadMs?: number;
  createdAt?: Timestamp;
}

export interface SiteHealthResult {
  online: boolean;
  statusCode: number | null;
  responseMs: number | null;
  browserLoadMs: number | null;
  checkedAt: string;
}

function makeEventId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`;
}

function detectDevice(): AnalyticsDevice {
  if (typeof window === 'undefined') return 'desktop';
  const isMobileViewport = window.innerWidth < 768;
  const isMobileUa = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
  return isMobileViewport || isMobileUa ? 'mobile' : 'desktop';
}

function getNavigationLoadMs(): number | null {
  if (typeof window === 'undefined' || typeof performance === 'undefined') return null;
  const navEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  const nav = navEntries[0];
  if (nav && nav.loadEventEnd > 0) {
    const ms = Math.round(nav.loadEventEnd - nav.startTime);
    if (ms >= 0 && ms <= 60000) return ms;
  }
  if (nav && nav.domContentLoadedEventEnd > 0) {
    const ms = Math.round(nav.domContentLoadedEventEnd - nav.startTime);
    if (ms >= 0 && ms <= 60000) return ms;
  }
  return null;
}

async function writeAnalyticsEvent(payload: {
  type: AnalyticsEventType;
  target?: string;
  loadMs?: number | null;
}): Promise<void> {
  if (!hasAnalyticsConsent()) return;
  const id = makeEventId('evt');
  const data: Record<string, unknown> = {
    type: payload.type,
    device: detectDevice(),
    createdAt: serverTimestamp(),
  };
  if (payload.target) {
    data.target = payload.target.trim().slice(0, 80);
  }
  if (typeof payload.loadMs === 'number' && Number.isFinite(payload.loadMs)) {
    const clamped = Math.max(0, Math.min(60000, Math.round(payload.loadMs)));
    data.loadMs = clamped;
  }
  try {
    await setDoc(doc(db, 'analyticsEvents', id), data);
  } catch (error) {
    // Keep public UX smooth if rules or network block anonymous telemetry
    console.warn('Analytics event skipped:', error);
  }
}

export function trackWebsiteVisit(): void {
  try {
    if (window.location.hash === '#admin') return;
    if (window.sessionStorage.getItem('mbp_visit_logged') === '1') return;
    window.sessionStorage.setItem('mbp_visit_logged', '1');
  } catch {
    return;
  }

  const send = () => {
    void writeAnalyticsEvent({
      type: 'visit',
      loadMs: getNavigationLoadMs(),
    });
  };

  if (document.readyState === 'complete') {
    window.setTimeout(send, 150);
  } else {
    window.addEventListener('load', () => window.setTimeout(send, 150), { once: true });
  }
}

export function trackWhatsAppClick(source: 'floating' | 'contact' | 'confirmation'): void {
  void writeAnalyticsEvent({
    type: 'whatsapp_click',
    target: source,
  });
}

export function trackServiceView(serviceLabel: string): void {
  const cleanLabel = serviceLabel.trim().slice(0, 80);
  if (!cleanLabel) return;
  const key = `mbp_svc_${cleanLabel.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`;
  try {
    if (window.location.hash === '#admin') return;
    if (window.sessionStorage.getItem(key) === '1') return;
    window.sessionStorage.setItem(key, '1');
  } catch {
    return;
  }
  void writeAnalyticsEvent({
    type: 'service_view',
    target: cleanLabel,
  });
}

export async function fetchAnalyticsEvents(): Promise<AnalyticsEventRecord[]> {
  const path = 'analyticsEvents';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(500));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<AnalyticsEventRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function probeSiteHealth(): Promise<SiteHealthResult> {
  const start = performance.now();
  try {
    const res = await fetch(`${window.location.origin}/`, {
      method: 'GET',
      cache: 'no-store',
    });
    const responseMs = Math.round(performance.now() - start);
    return {
      online: res.ok,
      statusCode: res.status,
      responseMs,
      browserLoadMs: getNavigationLoadMs(),
      checkedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
  } catch {
    return {
      online: false,
      statusCode: null,
      responseMs: null,
      browserLoadMs: getNavigationLoadMs(),
      checkedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
  }
}
