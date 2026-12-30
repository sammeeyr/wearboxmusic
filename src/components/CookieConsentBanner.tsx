import { Cookie, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CookieConsentPreferences } from '../lib/consent';

interface CookieConsentBannerProps {
  open: boolean;
  initialPreferences: CookieConsentPreferences | null;
  onSave: (prefs: { analytics: boolean; marketing: boolean }) => void;
  onOpenCookiePolicy: () => void;
  onClose?: () => void;
}

export function CookieConsentBanner({
  open,
  initialPreferences,
  onSave,
  onOpenCookiePolicy,
  onClose,
}: CookieConsentBannerProps) {
  const [expanded, setExpanded] = useState(false);
  const [analytics, setAnalytics] = useState(initialPreferences?.analytics ?? false);
  const [marketing, setMarketing] = useState(initialPreferences?.marketing ?? false);

  useEffect(() => {
    setAnalytics(initialPreferences?.analytics ?? false);
    setMarketing(initialPreferences?.marketing ?? false);
  }, [initialPreferences, open]);

  if (!open) return null;

  return (
    <div
      role="region"
      aria-label="Cookie and privacy preferences"
      className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-lg z-50 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#141419] text-neutral-900 dark:text-neutral-100 shadow-2xl shadow-black/25 p-5 modal-panel-in"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <Cookie className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <h2 className="font-display text-sm font-semibold text-neutral-950 dark:text-white">
            Cookie &amp; Privacy Choices
          </h2>
        </div>
        {onClose && initialPreferences && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cookie preferences"
            className="h-7 w-7 rounded-md inline-flex items-center justify-center text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <p className="mt-2 text-xs leading-relaxed text-neutral-700 dark:text-neutral-300">
        Essential storage keeps your cart, theme, and language working. Optional analytics and marketing tags stay off unless you choose to enable them.{' '}
        <button
          type="button"
          onClick={onOpenCookiePolicy}
          className="underline font-medium text-neutral-950 dark:text-white hover:text-amber-700 dark:hover:text-amber-400 cursor-pointer"
        >
          Read Cookie Policy
        </button>
        .
      </p>

      {expanded && (
        <div className="mt-4 pt-3 border-t border-neutral-200 dark:border-neutral-800 space-y-3 text-xs">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-semibold text-neutral-950 dark:text-white">Essential</div>
              <p className="text-neutral-600 dark:text-neutral-400">
                Required for theme, language, cart items, and saving your privacy choice.
              </p>
            </div>
            <span className="font-mono text-neutral-600 dark:text-neutral-400 shrink-0 pt-0.5">
              Always on
            </span>
          </div>

          <label className="flex items-start justify-between gap-3 cursor-pointer">
            <div>
              <div className="font-semibold text-neutral-950 dark:text-white">Analytics</div>
              <p className="text-neutral-600 dark:text-neutral-400">
                Helps measure site visits, popular services, and page performance (plus GA4/GTM if configured).
              </p>
            </div>
            <input
              type="checkbox"
              checked={analytics}
              onChange={(e) => setAnalytics(e.target.checked)}
              className="mt-1 h-4 w-4 accent-amber-500 cursor-pointer shrink-0"
            />
          </label>

          <label className="flex items-start justify-between gap-3 cursor-pointer">
            <div>
              <div className="font-semibold text-neutral-950 dark:text-white">Marketing</div>
              <p className="text-neutral-600 dark:text-neutral-400">
                Optional ad conversion tags (Google Ads, Meta, TikTok, LinkedIn) when enabled by the owner.
              </p>
            </div>
            <input
              type="checkbox"
              checked={marketing}
              onChange={(e) => setMarketing(e.target.checked)}
              className="mt-1 h-4 w-4 accent-amber-500 cursor-pointer shrink-0"
            />
          </label>
        </div>
      )}

      {/* Equal-weight choices (no dark patterns) */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onSave({ analytics: false, marketing: false })}
          className="flex-1 min-w-[120px] px-3.5 py-2 rounded-md border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-[#1d1d24] hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-semibold text-neutral-950 dark:text-white transition-colors cursor-pointer"
        >
          Reject Optional
        </button>

        <button
          type="button"
          onClick={() => onSave({ analytics: true, marketing: true })}
          className="flex-1 min-w-[120px] px-3.5 py-2 rounded-md bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-semibold transition-colors cursor-pointer"
        >
          Accept All
        </button>

        {expanded ? (
          <button
            type="button"
            onClick={() => onSave({ analytics, marketing })}
            className="w-full px-3.5 py-2 rounded-md border border-amber-500 text-xs font-semibold text-neutral-950 dark:text-white hover:bg-amber-500/10 transition-colors cursor-pointer"
          >
            Save Selected Preferences
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Customize</span>
          </button>
        )}
      </div>
    </div>
  );
}
