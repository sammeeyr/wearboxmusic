import { AlertCircle, CheckCircle2, ShieldCheck } from 'lucide-react';
import { PIXEL_PATTERNS, validatePixelId } from '../lib/trackingPixels';
import { DEFAULT_SITE_CONFIG, SiteTrackingConfig, SiteTrackingEvents } from '../lib/siteConfig';

interface PixelsSettingsPageProps {
  tracking: SiteTrackingConfig;
  onChange: (next: SiteTrackingConfig) => void;
}

const inputCls =
  'mt-1 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#16161b] px-3 py-2 font-mono text-sm text-neutral-950 dark:text-neutral-100 placeholder:font-sans placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500';
const labelCls = 'block text-xs font-medium text-neutral-700 dark:text-neutral-300';

const EVENT_ROWS: {
  key: keyof SiteTrackingEvents;
  label: string;
  description: string;
  mapping: string;
}[] = [
  {
    key: 'pageView',
    label: 'Page views',
    description: 'Fires when a visitor lands on the public site.',
    mapping: 'page_view · PageView',
  },
  {
    key: 'lead',
    label: 'Quote requests',
    description: 'Fires after submitting the contact quote form.',
    mapping: 'generate_lead · Lead',
  },
  {
    key: 'whatsappClick',
    label: 'WhatsApp enquiry clicks',
    description: 'Fires on floating button and contact form WhatsApp links.',
    mapping: 'contact · Contact',
  },
  {
    key: 'addToCart',
    label: 'Add to cart',
    description: 'Fires when adding a book edition to the store bag.',
    mapping: 'add_to_cart · AddToCart',
  },
  {
    key: 'purchase',
    label: 'Store orders',
    description: 'Fires when completing checkout in the store modal.',
    mapping: 'purchase · Purchase',
  },
  {
    key: 'depositHold',
    label: 'Booking deposit holds',
    description: 'Fires when submitting a production date hold deposit.',
    mapping: 'begin_checkout · InitiateCheckout',
  },
];

function StatusNote({ status, hint }: { status: 'empty' | 'valid' | 'invalid'; hint: string }) {
  if (status === 'valid') {
    return (
      <span className="mt-1 inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
        <span>Valid format</span>
      </span>
    );
  }
  if (status === 'invalid') {
    return (
      <span className="mt-1 inline-flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
        <span>{hint}</span>
      </span>
    );
  }
  return <span className="mt-1 block text-xs text-neutral-500 dark:text-neutral-400">{hint}</span>;
}

export function PixelsSettingsPage({ tracking, onChange }: PixelsSettingsPageProps) {
  const cfg: SiteTrackingConfig = {
    ...DEFAULT_SITE_CONFIG.tracking!,
    ...tracking,
    events: {
      ...DEFAULT_SITE_CONFIG.tracking!.events,
      ...(tracking?.events ?? {}),
    },
  };

  const update = (patch: Partial<SiteTrackingConfig>) => {
    onChange({ ...cfg, ...patch });
  };

  const toggleEvent = (key: keyof SiteTrackingEvents) => {
    update({
      events: {
        ...cfg.events,
        [key]: !cfg.events[key],
      },
    });
  };

  const ga4Status = validatePixelId(cfg.ga4Id, PIXEL_PATTERNS.ga4);
  const gtmStatus = validatePixelId(cfg.gtmId, PIXEL_PATTERNS.gtm);
  const adsStatus = validatePixelId(cfg.googleAdsId, PIXEL_PATTERNS.googleAds);
  const adsLabelStatus = validatePixelId(cfg.googleAdsLeadLabel, PIXEL_PATTERNS.googleAdsLabel);
  const metaStatus = validatePixelId(cfg.metaPixelId, PIXEL_PATTERNS.meta);
  const tiktokStatus = validatePixelId(cfg.tiktokPixelId, PIXEL_PATTERNS.tiktok);
  const linkedinStatus = validatePixelId(cfg.linkedinPartnerId, PIXEL_PATTERNS.linkedin);
  const gVerifyStatus = validatePixelId(cfg.googleSiteVerification, PIXEL_PATTERNS.verification);
  const mVerifyStatus = validatePixelId(cfg.metaDomainVerification, PIXEL_PATTERNS.verification);

  const configuredCount = [
    ga4Status,
    gtmStatus,
    adsStatus,
    metaStatus,
    tiktokStatus,
    linkedinStatus,
  ].filter((s) => s === 'valid').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-neutral-950 dark:text-white">
          Pixels &amp; Tracking
        </h1>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
          Configure official analytics tags, advertising pixels, verification tokens, and conversion events. Click Save &amp; Publish to apply live.
        </p>
      </div>

      {/* Master controls */}
      <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-neutral-950 dark:text-white">
              Tracking Status
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
              {configuredCount} valid tag{configuredCount === 1 ? '' : 's'} configured. Admin sessions are always excluded.
            </p>
          </div>
          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={cfg.enabled}
              onChange={(e) => update({ enabled: e.target.checked })}
              className="h-4 w-4 rounded border-neutral-300 text-amber-500 focus:ring-amber-500 accent-amber-500"
            />
            <span className="text-sm font-semibold text-neutral-900 dark:text-white">
              {cfg.enabled ? 'Enabled' : 'Paused'}
            </span>
          </label>
        </div>

        <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={cfg.respectDoNotTrack}
              onChange={(e) => update({ respectDoNotTrack: e.target.checked })}
              className="mt-0.5 h-4 w-4 rounded border-neutral-300 accent-amber-500"
            />
            <span className="text-xs">
              <span className="block font-semibold text-neutral-900 dark:text-neutral-100">
                Respect browser Do Not Track
              </span>
              <span className="text-neutral-500 dark:text-neutral-400">
                Skips third-party pixels when a visitor enables DNT.
              </span>
            </span>
          </label>

          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={cfg.debugMode}
              onChange={(e) => update({ debugMode: e.target.checked })}
              className="mt-0.5 h-4 w-4 rounded border-neutral-300 accent-amber-500"
            />
            <span className="text-xs">
              <span className="block font-semibold text-neutral-900 dark:text-neutral-100">
                Console event debugging
              </span>
              <span className="text-neutral-500 dark:text-neutral-400">
                Logs outgoing conversion events in browser DevTools.
              </span>
            </span>
          </label>
        </div>

        <div className="rounded-md bg-neutral-100 dark:bg-[#19191f] px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-neutral-600 dark:text-neutral-400">
          <ShieldCheck className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
          <span>
            Only validated vendor IDs are loaded from official HTTPS endpoints. Raw custom script injection is disabled for security.
          </span>
        </div>
      </div>

      {/* Google Analytics, Tag Manager & Ads */}
      <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-neutral-950 dark:text-white">
          Google Analytics &amp; Tag Manager
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className={labelCls}>
            Google Analytics 4 Measurement ID
            <input
              className={inputCls}
              placeholder="G-XXXXXXXXXX"
              value={cfg.ga4Id}
              onChange={(e) => update({ ga4Id: e.target.value })}
            />
            <StatusNote status={ga4Status} hint="Format: G- followed by 4–20 letters/digits" />
          </label>

          <label className={labelCls}>
            Google Tag Manager Container ID
            <input
              className={inputCls}
              placeholder="GTM-XXXXXXX"
              value={cfg.gtmId}
              onChange={(e) => update({ gtmId: e.target.value })}
            />
            <StatusNote status={gtmStatus} hint="Format: GTM- followed by 4–12 letters/digits" />
          </label>

          <label className={labelCls}>
            Google Ads Conversion ID
            <input
              className={inputCls}
              placeholder="AW-123456789"
              value={cfg.googleAdsId}
              onChange={(e) => update({ googleAdsId: e.target.value })}
            />
            <StatusNote status={adsStatus} hint="Format: AW- followed by 6–15 digits" />
          </label>

          <label className={labelCls}>
            Google Ads Quote Lead Label (optional)
            <input
              className={inputCls}
              placeholder="AbCdEfGhIjK1234"
              value={cfg.googleAdsLeadLabel}
              onChange={(e) => update({ googleAdsLeadLabel: e.target.value })}
            />
            <StatusNote
              status={adsLabelStatus}
              hint="Sent with quote form leads when Ads ID is set"
            />
          </label>
        </div>
      </div>

      {/* Social & Ad Pixels */}
      <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-neutral-950 dark:text-white">
          Advertising Pixels
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className={labelCls}>
            Meta (Facebook) Pixel ID
            <input
              className={inputCls}
              placeholder="123456789012345"
              value={cfg.metaPixelId}
              onChange={(e) => update({ metaPixelId: e.target.value })}
            />
            <StatusNote status={metaStatus} hint="Numeric ID (8–20 digits)" />
          </label>

          <label className={labelCls}>
            TikTok Pixel ID
            <input
              className={inputCls}
              placeholder="CXXXXXXXXXXXXXXX"
              value={cfg.tiktokPixelId}
              onChange={(e) => update({ tiktokPixelId: e.target.value })}
            />
            <StatusNote status={tiktokStatus} hint="Alphanumeric (8–30 chars)" />
          </label>

          <label className={labelCls}>
            LinkedIn Insight Partner ID
            <input
              className={inputCls}
              placeholder="1234567"
              value={cfg.linkedinPartnerId}
              onChange={(e) => update({ linkedinPartnerId: e.target.value })}
            />
            <StatusNote status={linkedinStatus} hint="Numeric ID (4–15 digits)" />
          </label>
        </div>
      </div>

      {/* Domain Verification */}
      <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-neutral-950 dark:text-white">
          Domain Verification Meta Tags
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className={labelCls}>
            Google Search Console Token
            <input
              className={inputCls}
              placeholder="content value only"
              value={cfg.googleSiteVerification}
              onChange={(e) => update({ googleSiteVerification: e.target.value })}
            />
            <StatusNote
              status={gVerifyStatus}
              hint="Paste only the content value of google-site-verification"
            />
          </label>

          <label className={labelCls}>
            Meta Domain Verification Token
            <input
              className={inputCls}
              placeholder="content value only"
              value={cfg.metaDomainVerification}
              onChange={(e) => update({ metaDomainVerification: e.target.value })}
            />
            <StatusNote
              status={mVerifyStatus}
              hint="Paste only the content value of facebook-domain-verification"
            />
          </label>
        </div>
      </div>

      {/* Conversion Events Mapping */}
      <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-neutral-950 dark:text-white">
          Conversion Events
        </h2>
        <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
          {EVENT_ROWS.map((row) => (
            <li key={row.key} className="py-3.5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="text-sm font-medium text-neutral-950 dark:text-white">
                  {row.label}
                </div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400">
                  {row.description}
                </div>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <span className="hidden sm:inline font-mono text-xs text-neutral-500 dark:text-neutral-400">
                  {row.mapping}
                </span>
                <input
                  type="checkbox"
                  aria-label={`Track ${row.label}`}
                  checked={cfg.events[row.key]}
                  onChange={() => toggleEvent(row.key)}
                  className="h-4 w-4 rounded border-neutral-300 accent-amber-500 cursor-pointer"
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
