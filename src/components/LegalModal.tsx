import { CheckCircle2, Trash2, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { clearAllBrowserData } from '../lib/consent';
import { sanitizeMailto } from '../lib/safeUrl';
import { submitInquiry } from '../lib/siteConfig';

export type LegalTab =
  | 'privacy'
  | 'terms'
  | 'refund'
  | 'cookies'
  | 'delete'
  | 'unsubscribe'
  | 'media';

interface LegalModalProps {
  open: boolean;
  initialTab: LegalTab;
  contact: {
    company: string;
    address: string;
    phoneDisplay: string;
    email: string;
    website: string;
  };
  onClose: () => void;
  onBrowserDataCleared: () => void;
}

const TABS: { id: LegalTab; label: string }[] = [
  { id: 'privacy', label: 'Privacy Policy' },
  { id: 'terms', label: 'Terms of Service' },
  { id: 'refund', label: 'Refund Policy' },
  { id: 'cookies', label: 'Cookie Policy' },
  { id: 'delete', label: 'Delete Data' },
  { id: 'unsubscribe', label: 'Unsubscribe' },
  { id: 'media', label: 'Media Attribution' },
];

const LAST_UPDATED = 'December 30, 2026';

export function LegalModal({
  open,
  initialTab,
  contact,
  onClose,
  onBrowserDataCleared,
}: LegalModalProps) {
  const [tab, setTab] = useState<LegalTab>(initialTab);
  const [browserCleared, setBrowserCleared] = useState(false);

  const [delName, setDelName] = useState('');
  const [delEmail, setDelEmail] = useState('');
  const [delDetails, setDelDetails] = useState('');
  const [delSubmitting, setDelSubmitting] = useState(false);
  const [delDone, setDelDone] = useState(false);
  const [delError, setDelError] = useState('');

  const [unsubEmail, setUnsubEmail] = useState('');
  const [unsubSubmitting, setUnsubSubmitting] = useState(false);
  const [unsubDone, setUnsubDone] = useState(false);
  const [unsubError, setUnsubError] = useState('');

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setBrowserCleared(false);
      setDelDone(false);
      setDelError('');
      setUnsubDone(false);
      setUnsubError('');
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleClearBrowser = () => {
    clearAllBrowserData();
    setBrowserCleared(true);
    onBrowserDataCleared();
  };

  const handleDeletionSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(delEmail.trim());
    if (!delName.trim() || !validEmail) {
      setDelError('Please enter your name and a valid email address.');
      return;
    }
    setDelError('');
    setDelSubmitting(true);
    try {
      await submitInquiry({
        name: delName,
        email: delEmail,
        service: 'Data Deletion Request',
        message: delDetails.trim() || 'Requesting deletion of all stored personal records associated with this email.',
      });
      setDelDone(true);
    } catch {
      setDelError(`Could not submit automatically. Please email ${contact.email} with subject "Data Deletion Request".`);
    } finally {
      setDelSubmitting(false);
    }
  };

  const handleUnsubscribeSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(unsubEmail.trim());
    if (!validEmail) {
      setUnsubError('Please enter a valid email address.');
      return;
    }
    setUnsubError('');
    setUnsubSubmitting(true);
    try {
      await submitInquiry({
        name: 'Email Unsubscribe',
        email: unsubEmail,
        service: 'Email Unsubscribe Request',
        message: `Please remove ${unsubEmail.trim()} from all marketing and promotional email lists.`,
      });
      setUnsubDone(true);
    } catch {
      setUnsubError(`Could not submit automatically. Please email ${contact.email} with subject "Unsubscribe".`);
    } finally {
      setUnsubSubmitting(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-[2px] modal-backdrop-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-3xl max-h-[90vh] flex flex-col rounded-xl bg-white dark:bg-[#141418] text-neutral-900 dark:text-neutral-100 border border-neutral-200 dark:border-neutral-800 shadow-2xl overflow-hidden modal-panel-in">
        <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-start justify-between gap-4">
          <div>
            <h2
              id="legal-modal-title"
              className="font-display text-xl font-semibold text-neutral-950 dark:text-white"
            >
              Legal, Privacy &amp; Your Choices
            </h2>
            <p className="mt-0.5 text-xs text-neutral-600 dark:text-neutral-400">
              {contact.company} · {contact.address} · Updated {LAST_UPDATED}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close legal and privacy panel"
            className="h-9 w-9 rounded-md inline-flex items-center justify-center text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav
          aria-label="Legal sections"
          className="px-6 py-2.5 border-b border-neutral-200 dark:border-neutral-800 flex items-center gap-1.5 overflow-x-auto bg-neutral-50 dark:bg-[#101014]"
        >
          {TABS.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                    : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/70 dark:hover:bg-neutral-800'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
          {tab === 'privacy' && (
            <>
              <h3 className="font-display text-lg font-semibold text-neutral-950 dark:text-white">
                Privacy Policy
              </h3>
              <p>
                {contact.company} (&ldquo;we,&rdquo; &ldquo;us&rdquo;), located at {contact.address}, collects only the minimum information needed to answer your quote inquiries, fulfill book orders, manage booking deposit requests, and operate this website.
              </p>
              <h4 className="font-semibold text-neutral-950 dark:text-white pt-2">
                Information We Collect
              </h4>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Quote &amp; Inquiry Forms:</strong> name, email address, selected service, and project message.</li>
                <li><strong>Store &amp; Deposit Requests (Demo):</strong> name, email address, optional event date or shipping address, and selected currency/items. We do <strong>not</strong> collect or store credit card numbers, expiry dates, or CVC codes on this website.</li>
                <li><strong>Optional Analytics:</strong> only if you grant Analytics consent, anonymous visit counts, device category (mobile/desktop), service section views, WhatsApp button clicks, and page load timings.</li>
              </ul>
              <h4 className="font-semibold text-neutral-950 dark:text-white pt-2">
                How We Use &amp; Protect Data
              </h4>
              <p>
                We never sell personal data. Inquiry, order, and booking records are stored in Google Cloud Firestore with access restricted strictly to verified business administrators. We retain inquiry records only as long as necessary to respond or meet legal/accounting obligations.
              </p>
              <h4 className="font-semibold text-neutral-950 dark:text-white pt-2">
                Children&apos;s Privacy (Under 13 / COPPA)
              </h4>
              <p>
                This website is intended for adults and organizations booking production services. We do not knowingly collect personal information from children under 13. Submitting a quote, order, or booking request requires being 18 or older, or having verifiable parent/guardian permission.
              </p>
              <h4 className="font-semibold text-neutral-950 dark:text-white pt-2">
                Your Rights
              </h4>
              <p>
                You may request access, correction, export, or deletion of your data at any time via the <strong>Delete Data</strong> tab or by emailing{' '}
                <a href={sanitizeMailto(contact.email)} className="underline font-medium text-neutral-950 dark:text-white">
                  {contact.email}
                </a>
                .
              </p>
            </>
          )}

          {tab === 'terms' && (
            <>
              <h3 className="font-display text-lg font-semibold text-neutral-950 dark:text-white">
                Terms of Service
              </h3>
              <p>
                By using {contact.website} you agree to these terms provided by {contact.company}, {contact.address}.
              </p>
              <h4 className="font-semibold text-neutral-950 dark:text-white pt-2">
                Quotes, Bookings &amp; Prototype Checkout
              </h4>
              <p>
                Service quotes are customized based on event venue, crew, gear, and schedule. Store and deposit hold checkouts on this site currently operate in <strong>demo mode</strong>—no real payment charges or automatic shipments are executed here. Final terms, pricing, and applicable taxes are confirmed in writing before any binding contract or charge.
              </p>
              <h4 className="font-semibold text-neutral-950 dark:text-white pt-2">
                Eligibility &amp; Age Requirement
              </h4>
              <p>
                To place a booking inquiry, store order request, or date hold deposit, you must be at least 18 years old or acting with the consent and supervision of a parent or legal guardian.
              </p>
              <h4 className="font-semibold text-neutral-950 dark:text-white pt-2">
                Pricing Transparency &amp; Intellectual Property
              </h4>
              <p>
                All prices displayed are transparent estimates with no hidden platform fees. Currency conversions shown for convenience are approximate references; final billing is confirmed in USD. All brand names, stage photographs, book excerpts, and @SoundGuyTLE video content belong to {contact.company} or their respective owners.
              </p>
              <h4 className="font-semibold text-neutral-950 dark:text-white pt-2">
                Contact &amp; Legal Notices
              </h4>
              <p>
                Questions about these terms may be sent to {contact.email} or by phone at {contact.phoneDisplay}.
              </p>
            </>
          )}

          {tab === 'refund' && (
            <>
              <h3 className="font-display text-lg font-semibold text-neutral-950 dark:text-white">
                Refund &amp; Cancellation Policy
              </h3>
              <p>
                Because checkout on this prototype currently operates in demo mode, no real payments are charged here. For live orders and contracts executed directly with {contact.company}, the following standard policies apply (unless superseded by a signed production agreement):
              </p>
              <h4 className="font-semibold text-neutral-950 dark:text-white pt-2">
                Event Production Deposit Holds
              </h4>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>14+ days before event date:</strong> Deposit holds are eligible for a full refund or one-time transfer to an alternate available date.</li>
                <li><strong>Less than 14 days before event date:</strong> Refunds are reviewed based on committed crew, sub-rental, and travel costs; rescheduling credit is offered whenever feasible.</li>
                <li><strong>Applied to balance:</strong> Confirmed deposits are credited in full toward your final production invoice.</li>
              </ul>
              <h4 className="font-semibold text-neutral-950 dark:text-white pt-2">
                Store Orders (The Last Audio Guide)
              </h4>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Print editions:</strong> Unused copies in original condition may be returned or exchanged within 30 days of delivery.</li>
                <li><strong>Digital / PDF editions:</strong> Due to instant delivery, digital downloads are generally non-refundable once accessed, except for duplicate purchases or defective files.</li>
                <li><strong>Shipping disclosure:</strong> Standard shipping is $7.50 USD on orders under $100 USD and free on orders of $100 USD or more.</li>
              </ul>
              <p>
                To request a refund or reschedule, email{' '}
                <a href={sanitizeMailto(contact.email)} className="underline font-medium text-neutral-950 dark:text-white">
                  {contact.email}
                </a>{' '}
                with your reference number.
              </p>
            </>
          )}

          {tab === 'cookies' && (
            <>
              <h3 className="font-display text-lg font-semibold text-neutral-950 dark:text-white">
                Cookie &amp; Local Storage Policy
              </h3>
              <p>
                We honor <strong>Do Not Track</strong> browser headers and never activate non-essential analytics or advertising tags until you grant permission in the Cookie &amp; Privacy Choices banner.
              </p>
              <div className="overflow-x-auto rounded-lg border border-neutral-200 dark:border-neutral-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-neutral-100 dark:bg-[#1a1a21] text-neutral-950 dark:text-white">
                    <tr>
                      <th className="px-3 py-2 font-semibold">Category</th>
                      <th className="px-3 py-2 font-semibold">Storage / SDK</th>
                      <th className="px-3 py-2 font-semibold">Purpose</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                    <tr>
                      <td className="px-3 py-2 font-medium">Essential</td>
                      <td className="px-3 py-2 font-mono">mbp_theme, mbp_lang, mbp_cart, mbp_cookie_consent_v1</td>
                      <td className="px-3 py-2">Saves theme, language, cart items, and your consent choice locally.</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-medium">Analytics (opt-in)</td>
                      <td className="px-3 py-2 font-mono">Firebase analyticsEvents, optional GA4 / GTM</td>
                      <td className="px-3 py-2">Anonymous visit, device type, service view, and load-speed stats.</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-medium">Marketing (opt-in)</td>
                      <td className="px-3 py-2 font-mono">Optional Google Ads, Meta, TikTok, LinkedIn</td>
                      <td className="px-3 py-2">Only loads if both configured by admin AND accepted by you.</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-medium">Admin Security</td>
                      <td className="px-3 py-2 font-mono">Firebase Auth</td>
                      <td className="px-3 py-2">Authenticates only the site owner when signing into #admin.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-neutral-600 dark:text-neutral-400">
                Third-party SDK audit: No ad brokers, session recorders, or fingerprinting scripts are bundled. Optional vendor tags are loaded only by validated ID after your explicit opt-in.
              </p>
            </>
          )}

          {tab === 'delete' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-display text-lg font-semibold text-neutral-950 dark:text-white">
                  Delete Your Data
                </h3>
                <p className="mt-1">
                  You can clear all data saved in this browser immediately, or submit a request to delete inquiry, order, or booking records stored with {contact.company}.
                </p>
              </div>

              <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 p-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h4 className="text-sm font-semibold text-neutral-950 dark:text-white">
                    Clear Browser Data Immediately
                  </h4>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
                    Removes your cart, saved theme/language, cookie choice, and session flags on this device.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleClearBrowser}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-red-500/40 text-red-700 dark:text-red-400 hover:bg-red-500/10 text-xs font-semibold transition-colors cursor-pointer shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{browserCleared ? 'Browser Data Cleared' : 'Clear Browser Data'}</span>
                </button>
              </div>

              <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 p-4 space-y-3">
                <h4 className="text-sm font-semibold text-neutral-950 dark:text-white">
                  Request Deletion of Submitted Records
                </h4>
                {delDone ? (
                  <div className="flex items-start gap-2.5 text-xs text-emerald-700 dark:text-emerald-400 py-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>
                      Your deletion request was logged for administrator review. We respond to deletion requests promptly via {contact.email}.
                    </span>
                  </div>
                ) : (
                  <form onSubmit={handleDeletionSubmit} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300">
                        Full Name
                        <input
                          required
                          value={delName}
                          onChange={(e) => setDelName(e.target.value)}
                          className="mt-1 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2 text-sm text-neutral-950 dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                        />
                      </label>
                      <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300">
                        Email Address
                        <input
                          type="email"
                          required
                          value={delEmail}
                          onChange={(e) => setDelEmail(e.target.value)}
                          className="mt-1 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2 text-sm text-neutral-950 dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                        />
                      </label>
                    </div>
                    <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300">
                      Optional details (reference number or specific records)
                      <textarea
                        rows={2}
                        value={delDetails}
                        onChange={(e) => setDelDetails(e.target.value)}
                        className="mt-1 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2 text-sm text-neutral-950 dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                      />
                    </label>
                    {delError && <p className="text-xs text-red-600 dark:text-red-400">{delError}</p>}
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="submit"
                        disabled={delSubmitting}
                        className="px-4 py-2 rounded-md bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-neutral-950 text-xs font-semibold cursor-pointer"
                      >
                        {delSubmitting ? 'Submitting...' : 'Submit Deletion Request'}
                      </button>
                      <a
                        href={sanitizeMailto(contact.email, 'Data Deletion Request')}
                        className="text-xs underline text-neutral-700 dark:text-neutral-300"
                      >
                        Email instead
                      </a>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}

          {tab === 'unsubscribe' && (
            <div className="space-y-4">
              <h3 className="font-display text-lg font-semibold text-neutral-950 dark:text-white">
                Unsubscribe from Marketing Emails
              </h3>
              <p>
                Enter your email below to opt out of promotional messages, newsletter updates, or @SoundGuyTLE release notifications at any time. Essential transactional replies to an inquiry you sent remain unaffected.
              </p>
              {unsubDone ? (
                <div className="flex items-start gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-800 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>Unsubscribe request received for {unsubEmail}. You will be removed from promotional emails.</span>
                </div>
              ) : (
                <form onSubmit={handleUnsubscribeSubmit} className="space-y-3 max-w-md">
                  <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300">
                    Email Address
                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={unsubEmail}
                      onChange={(e) => setUnsubEmail(e.target.value)}
                      className="mt-1 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2 text-sm text-neutral-950 dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                    />
                  </label>
                  {unsubError && <p className="text-xs text-red-600 dark:text-red-400">{unsubError}</p>}
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      disabled={unsubSubmitting}
                      className="px-4 py-2 rounded-md bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-neutral-950 text-xs font-semibold cursor-pointer"
                    >
                      {unsubSubmitting ? 'Submitting...' : 'Unsubscribe'}
                    </button>
                    <a
                      href={sanitizeMailto(contact.email, 'Unsubscribe')}
                      className="text-xs underline text-neutral-700 dark:text-neutral-300"
                    >
                      Unsubscribe via email
                    </a>
                  </div>
                </form>
              )}
            </div>
          )}

          {tab === 'media' && (
            <>
              <h3 className="font-display text-lg font-semibold text-neutral-950 dark:text-white">
                Media Licensing &amp; Attribution
              </h3>
              <p>
                Stage photography, installation images, product flyers, founder portraits, and @SoundGuyTLE reel videos featured on this website are supplied directly by {contact.company} and founder Demar Brown.
              </p>
              <p>
                Client logos displayed in the Clients section belong to their respective organizations and are shown strictly to identify past or partner venues, schools, and brands.
              </p>
              <p>
                No unlicensed third-party stock photos are used. If you believe any image or video requires updated credit, licensing verification, or removal, contact{' '}
                <a href={sanitizeMailto(contact.email)} className="underline font-medium text-neutral-950 dark:text-white">
                  {contact.email}
                </a>{' '}
                and we will address it promptly.
              </p>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
