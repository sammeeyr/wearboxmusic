import { CookieConsentPreferences } from './consent';
import { SiteTrackingConfig, SiteTrackingEvents } from './siteConfig';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: ((...args: unknown[]) => void) & {
      callMethod?: (...args: unknown[]) => void;
      queue?: unknown[];
      loaded?: boolean;
      version?: string;
      push?: (...args: unknown[]) => void;
    };
    _fbq?: unknown;
    ttq?: {
      track?: (event: string, data?: Record<string, unknown>) => void;
      page?: () => void;
      load?: (id: string) => void;
      queue?: unknown[];
    };
    _linkedin_data_partner_ids?: string[];
    lintrk?: ((action: string, data?: Record<string, unknown>) => void) & {
      q?: unknown[];
    };
  }
}

export const PIXEL_PATTERNS = {
  ga4: /^G-[A-Z0-9]{4,20}$/i,
  gtm: /^GTM-[A-Z0-9]{4,12}$/i,
  googleAds: /^AW-[0-9]{6,15}$/i,
  googleAdsLabel: /^[A-Za-z0-9_-]{6,40}$/,
  meta: /^[0-9]{8,20}$/,
  tiktok: /^[A-Z0-9]{8,30}$/i,
  linkedin: /^[0-9]{4,15}$/,
  verification: /^[A-Za-z0-9._-]{8,120}$/,
};

export function validatePixelId(
  value: string,
  pattern: RegExp,
): 'empty' | 'valid' | 'invalid' {
  const trimmed = value.trim();
  if (!trimmed) return 'empty';
  return pattern.test(trimmed) ? 'valid' : 'invalid';
}

let activeConfig: SiteTrackingConfig | null = null;
let activeConsent: CookieConsentPreferences | null = null;
const loadedScripts = new Set<string>();

function loadExternalScript(id: string, src: string): void {
  if (loadedScripts.has(id) || document.getElementById(id)) return;
  const script = document.createElement('script');
  script.id = id;
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
  loadedScripts.add(id);
}

function setVerificationMeta(name: string, value: string): void {
  const trimmed = value.trim();
  const existing = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!trimmed || !PIXEL_PATTERNS.verification.test(trimmed)) {
    if (existing && existing.getAttribute('data-mbp-managed') === '1') {
      existing.remove();
    }
    return;
  }
  if (existing) {
    existing.setAttribute('content', trimmed);
    return;
  }
  const meta = document.createElement('meta');
  meta.name = name;
  meta.content = trimmed;
  meta.setAttribute('data-mbp-managed', '1');
  document.head.appendChild(meta);
}

function isDoNotTrackEnabled(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & { msDoNotTrack?: string };
  const win = window as Window & { doNotTrack?: string };
  const dnt = nav.doNotTrack || win.doNotTrack || nav.msDoNotTrack;
  return dnt === '1' || dnt === 'yes';
}

export function installTrackingPixels(
  config?: SiteTrackingConfig,
  consent?: CookieConsentPreferences | null,
): void {
  if (typeof window === 'undefined' || !config) return;

  // Always apply domain verification meta tags (non-tracking static ownership verification)
  setVerificationMeta('google-site-verification', config.googleSiteVerification);
  setVerificationMeta('facebook-domain-verification', config.metaDomainVerification);

  if (window.location.hash === '#admin') {
    activeConfig = null;
    activeConsent = null;
    return;
  }

  if (!config.enabled || !consent) {
    activeConfig = null;
    activeConsent = null;
    return;
  }

  if (!consent.analytics && !consent.marketing) {
    activeConfig = null;
    activeConsent = consent;
    return;
  }

  if (config.respectDoNotTrack && isDoNotTrackEnabled()) {
    activeConfig = null;
    activeConsent = null;
    return;
  }

  activeConfig = config;
  activeConsent = consent;

  // 1. Google Analytics 4 (requires Analytics consent) & Google Ads (requires Marketing consent)
  const ga4 = config.ga4Id.trim();
  const gAds = config.googleAdsId.trim();
  const validGa4 = consent.analytics && PIXEL_PATTERNS.ga4.test(ga4);
  const validGAds = consent.marketing && PIXEL_PATTERNS.googleAds.test(gAds);

  if (validGa4 || validGAds) {
    const primaryId = validGa4 ? ga4 : gAds;
    window.dataLayer = window.dataLayer || [];
    if (!window.gtag) {
      window.gtag = (...args: unknown[]) => {
        window.dataLayer?.push(args);
      };
      window.gtag('js', new Date());
    }
    loadExternalScript(
      `mbp-gtag-${primaryId}`,
      `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(primaryId)}`,
    );
    if (validGa4) {
      window.gtag('config', ga4, {
        send_page_view: config.events.pageView,
        anonymize_ip: true,
      });
    }
    if (validGAds) {
      window.gtag('config', gAds);
    }
  }

  // 2. Google Tag Manager (requires Analytics consent)
  const gtm = config.gtmId.trim();
  if (consent.analytics && PIXEL_PATTERNS.gtm.test(gtm) && !document.getElementById(`mbp-gtm-${gtm}`)) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    loadExternalScript(
      `mbp-gtm-${gtm}`,
      `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtm)}`,
    );
  }

  // 3. Meta (Facebook) Pixel (requires Marketing consent)
  const metaId = config.metaPixelId.trim();
  if (consent.marketing && PIXEL_PATTERNS.meta.test(metaId)) {
    if (!window.fbq) {
      const fbqFn = function (...args: unknown[]) {
        if (fbqFn.callMethod) {
          fbqFn.callMethod(...args);
        } else {
          fbqFn.queue?.push(args);
        }
      } as NonNullable<Window['fbq']>;
      fbqFn.push = (...args: unknown[]) => fbqFn(...args);
      fbqFn.loaded = true;
      fbqFn.version = '2.0';
      fbqFn.queue = [];
      window.fbq = fbqFn;
      window._fbq = fbqFn;
    }
    loadExternalScript('mbp-meta-pixel', 'https://connect.facebook.net/en_US/fbevents.js');
    if (!loadedScripts.has(`meta-init-${metaId}`)) {
      window.fbq('init', metaId);
      loadedScripts.add(`meta-init-${metaId}`);
      if (config.events.pageView) {
        window.fbq('track', 'PageView');
      }
    }
  }

  // 4. TikTok Pixel (requires Marketing consent)
  const tiktokId = config.tiktokPixelId.trim();
  if (consent.marketing && PIXEL_PATTERNS.tiktok.test(tiktokId)) {
    if (!window.ttq) {
      window.ttq = { queue: [] };
    }
    loadExternalScript('mbp-tiktok-pixel', 'https://analytics.tiktok.com/i18n/pixel/events.js');
    if (!loadedScripts.has(`tiktok-init-${tiktokId}`)) {
      window.ttq.load?.(tiktokId);
      if (config.events.pageView) {
        window.ttq.page?.();
      }
      loadedScripts.add(`tiktok-init-${tiktokId}`);
    }
  }

  // 5. LinkedIn Insight Tag (requires Marketing consent)
  const liId = config.linkedinPartnerId.trim();
  if (consent.marketing && PIXEL_PATTERNS.linkedin.test(liId)) {
    window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
    if (!window._linkedin_data_partner_ids.includes(liId)) {
      window._linkedin_data_partner_ids.push(liId);
    }
    if (!window.lintrk) {
      const lintrkFn = function (action: string, data?: Record<string, unknown>) {
        lintrkFn.q?.push([action, data]);
      } as NonNullable<Window['lintrk']>;
      lintrkFn.q = [];
      window.lintrk = lintrkFn;
    }
    loadExternalScript(
      'mbp-linkedin-insight',
      'https://snap.licdn.com/li.lms-analytics/insight.min.js',
    );
  }
}

export function trackConversionEvent(
  eventKey: keyof SiteTrackingEvents,
  params?: Record<string, string | number>,
): void {
  const cfg = activeConfig;
  const consent = activeConsent;
  if (!cfg || !cfg.enabled || !cfg.events[eventKey] || !consent) return;

  if (cfg.debugMode) {
    console.info('[MBP Tracking]', eventKey, params ?? {});
  }

  const eventMap: Record<
    keyof SiteTrackingEvents,
    { ga: string; meta: string; tiktok: string }
  > = {
    pageView: { ga: 'page_view', meta: 'PageView', tiktok: 'ViewContent' },
    lead: { ga: 'generate_lead', meta: 'Lead', tiktok: 'SubmitForm' },
    whatsappClick: { ga: 'contact', meta: 'Contact', tiktok: 'Contact' },
    addToCart: { ga: 'add_to_cart', meta: 'AddToCart', tiktok: 'AddToCart' },
    purchase: { ga: 'purchase', meta: 'Purchase', tiktok: 'CompletePayment' },
    depositHold: { ga: 'begin_checkout', meta: 'InitiateCheckout', tiktok: 'InitiateCheckout' },
  };

  const mapped = eventMap[eventKey];

  try {
    if (consent.analytics && window.gtag) {
      window.gtag('event', mapped.ga, params ?? {});
    }
    if (
      consent.marketing &&
      window.gtag &&
      eventKey === 'lead' &&
      PIXEL_PATTERNS.googleAds.test(cfg.googleAdsId.trim()) &&
      PIXEL_PATTERNS.googleAdsLabel.test(cfg.googleAdsLeadLabel.trim())
    ) {
      window.gtag('event', 'conversion', {
        send_to: `${cfg.googleAdsId.trim()}/${cfg.googleAdsLeadLabel.trim()}`,
      });
    }
    if (consent.analytics && window.dataLayer) {
      window.dataLayer.push({ event: `mbp_${eventKey}`, ...(params ?? {}) });
    }
    if (consent.marketing && window.fbq) {
      window.fbq('track', mapped.meta, params ?? {});
    }
    if (consent.marketing && window.ttq?.track) {
      window.ttq.track(mapped.tiktok, params ?? {});
    }
  } catch (err) {
    console.warn('Pixel event skipped:', err);
  }
}
