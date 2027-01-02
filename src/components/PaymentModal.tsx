import { CheckCircle2, CreditCard, Globe, Landmark, Smartphone, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CURRENCIES,
  CurrencyCode,
  formatCurrency,
  LocalizedContent,
} from '../data/content';
import { submitBooking } from '../lib/siteConfig';
import { trackConversionEvent } from '../lib/trackingPixels';
import { LegalTab } from './LegalModal';

type PaymentMethodId = 'card' | 'paypal' | 'wallet' | 'bank';

interface PaymentModalProps {
  open: boolean;
  initialAmountUsd?: number;
  content: LocalizedContent['payment'];
  onOpenLegal?: (tab: LegalTab) => void;
  onClose: () => void;
}

export function PaymentModal({
  open,
  initialAmountUsd = 500,
  content,
  onOpenLegal,
  onClose,
}: PaymentModalProps) {
  const [selectedId, setSelectedId] = useState<string>('live-hold');
  const [customAmount, setCustomAmount] = useState<string>('');
  const [currencyCode, setCurrencyCode] = useState<CurrencyCode>('USD');
  const [method, setMethod] = useState<PaymentMethodId>('card');
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [receipt, setReceipt] = useState<{
    reference: string;
    totalFormatted: string;
    methodLabel: string;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    if (!initialAmountUsd || initialAmountUsd <= 0) {
      setSelectedId('custom');
      setCustomAmount('500');
    } else {
      const match = content.options.find((opt) => opt.amountUsd === initialAmountUsd);
      if (match) {
        setSelectedId(match.id);
        setCustomAmount('');
      } else {
        setSelectedId('custom');
        setCustomAmount(String(initialAmountUsd));
      }
    }
    setError('');
    setTermsAccepted(false);
    setReceipt(null);
    setProcessing(false);
  }, [open, initialAmountUsd, content.options]);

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

  const currency = CURRENCIES.find((c) => c.code === currencyCode) || CURRENCIES[0];
  const activeOption = content.options.find((o) => o.id === selectedId);
  const parsedCustom = customAmount.trim() === '' ? NaN : Number(customAmount);
  const customValid = Number.isFinite(parsedCustom) && parsedCustom >= 25 && parsedCustom <= 100000;
  const amountUsd =
    selectedId === 'custom'
      ? customValid
        ? parsedCustom
        : 0
      : activeOption?.amountUsd ?? 500;

  const formattedTotal = formatCurrency(amountUsd, currency);

  const methodOptions: { id: PaymentMethodId; label: string; icon: typeof CreditCard }[] = [
    { id: 'card', label: content.methodCard, icon: CreditCard },
    { id: 'paypal', label: content.methodPaypal, icon: Globe },
    { id: 'wallet', label: content.methodWallet, icon: Smartphone },
    { id: 'bank', label: content.methodBank, icon: Landmark },
  ];

  const activeMethodLabel = (
    selectedId === 'custom'
      ? `Custom Offer · ${methodOptions.find((m) => m.id === method)?.label ?? content.methodCard}`
      : methodOptions.find((m) => m.id === method)?.label ?? content.methodCard
  ).slice(0, 60);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = clientName.trim();
    const trimmedEmail = clientEmail.trim();
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);

    if (!trimmedName || !emailValid) {
      setError(content.validationMsg);
      return;
    }
    if (selectedId === 'custom' && !customValid) {
      setError('Please enter a custom budget offer between $25 and $100,000 USD.');
      return;
    }
    if (amountUsd < 25 || amountUsd > 100000) {
      setError('Please choose a deposit or offer between $25 and $100,000 USD.');
      return;
    }
    if (!termsAccepted) {
      setError('Please agree to the Terms of Service, Refund Policy, and confirm you are 18+ (or have guardian permission).');
      return;
    }
    setError('');
    setProcessing(true);

    const refNum = `MBP-${String(Math.floor(100000 + Math.random() * 900000))}`;
    try {
      await submitBooking({
        reference: refNum,
        clientName: trimmedName,
        clientEmail: trimmedEmail,
        eventDate,
        currency: currency.code,
        amountUsd,
        paymentMethod: activeMethodLabel,
      });
      trackConversionEvent('depositHold', {
        transaction_id: refNum,
        value: Number(amountUsd.toFixed(2)),
        currency: 'USD',
      });
      setReceipt({
        reference: refNum,
        totalFormatted: formattedTotal,
        methodLabel: activeMethodLabel,
      });
    } catch {
      setError(
        'Could not save your deposit request right now. Please check your connection and try again, or email Tech@wearboxmusic.com.',
      );
    } finally {
      setProcessing(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-[2px] modal-backdrop-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl bg-white dark:bg-[#141418] text-neutral-900 dark:text-neutral-100 border border-neutral-200 dark:border-neutral-800 shadow-2xl p-6 sm:p-8 modal-panel-in">
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <h2
              id="payment-modal-title"
              className="font-display text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white"
            >
              {content.modalTitle}
            </h2>
            <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
              {content.modalSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="inline-flex items-center justify-center h-10 w-10 rounded-md text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-amber-800 dark:text-amber-300/90 bg-amber-500/10 border border-amber-500/25 rounded-md px-3.5 py-2.5">
          Reference estimates only — MusicBox Productions prices projects by custom quote (no fixed rates are published on wearboxmusic.com). Choose a suggested deposit hold or submit your own custom budget offer below. {content.prototypeNotice}
        </p>

        {receipt ? (
          <div className="py-8 text-center">
            <CheckCircle2 className="h-12 w-12 text-amber-500 mx-auto" />
            <h3 className="mt-4 font-display text-2xl font-semibold text-neutral-950 dark:text-white">
              {content.successTitle}
            </h3>
            <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400 max-w-md mx-auto">
              {content.successSubtitle}
            </p>
            <dl className="mt-6 mx-auto max-w-sm border-t border-b border-neutral-200 dark:border-neutral-800 divide-y divide-neutral-200 dark:divide-neutral-800 text-sm">
              <div className="py-3 flex items-center justify-between gap-4">
                <dt className="text-neutral-500 dark:text-neutral-400">{content.receiptRef}</dt>
                <dd className="font-mono font-medium tabular-nums text-neutral-950 dark:text-white">
                  {receipt.reference}
                </dd>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <dt className="text-neutral-500 dark:text-neutral-400">{content.receiptMethod}</dt>
                <dd className="font-medium text-neutral-950 dark:text-white">
                  {receipt.methodLabel}
                </dd>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <dt className="text-neutral-500 dark:text-neutral-400">{content.receiptTotal}</dt>
                <dd className="font-mono font-semibold tabular-nums text-amber-600 dark:text-amber-400">
                  {receipt.totalFormatted} ({currency.code})
                </dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 px-6 py-2.5 text-sm font-semibold text-neutral-950 bg-amber-500 hover:bg-amber-400 rounded-md transition-colors cursor-pointer"
            >
              {content.doneButton}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-6">
            {/* Step 1: Deposit selection + Currency */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                  {content.stepRetainer}
                </span>
                <label className="inline-flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400">
                  <span>{content.currencyLabel}</span>
                  <select
                    value={currencyCode}
                    onChange={(e) => setCurrencyCode(e.target.value as CurrencyCode)}
                    className="rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1b1b21] px-2 py-1 text-xs font-mono text-neutral-900 dark:text-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} ({c.symbol})
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {content.options.map((opt) => {
                  const selected = selectedId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(opt.id);
                        setCustomAmount('');
                      }}
                      className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                        selected
                          ? 'border-amber-500 bg-amber-500/10'
                          : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-600'
                      }`}
                    >
                      <div className="font-mono text-sm font-semibold tabular-nums text-amber-600 dark:text-amber-400">
                        {formatCurrency(opt.amountUsd, currency)}
                      </div>
                      <div className="mt-1 text-sm font-semibold text-neutral-900 dark:text-white leading-snug">
                        {opt.title}
                      </div>
                      <div className="mt-1 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                        {opt.description}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 rounded-lg border p-3.5 transition-colors border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-[#191920]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <button
                      type="button"
                      onClick={() => setSelectedId('custom')}
                      className="text-left text-xs font-semibold text-neutral-950 dark:text-white cursor-pointer"
                    >
                      Submit a custom budget offer (USD)
                    </button>
                    <p className="mt-0.5 text-xs text-neutral-600 dark:text-neutral-400">
                      Propose any budget or deposit hold ($25 – $100,000 USD) and we&apos;ll confirm a tailored quote.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-neutral-500">$</span>
                    <input
                      type="number"
                      aria-label="Custom budget offer in USD"
                      min={25}
                      max={100000}
                      step={25}
                      placeholder="e.g. 1200"
                      value={customAmount}
                      onFocus={() => setSelectedId('custom')}
                      onChange={(e) => {
                        setCustomAmount(e.target.value);
                        setSelectedId('custom');
                      }}
                      className={`w-36 rounded-md border px-3 py-1.5 text-sm font-mono tabular-nums text-neutral-900 dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                        selectedId === 'custom'
                          ? 'border-amber-500 bg-white dark:bg-[#141418]'
                          : 'border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1b1b21]'
                      }`}
                    />
                  </div>
                </div>
                {selectedId === 'custom' && amountUsd >= 25 && (
                  <p className="mt-2 text-xs font-mono text-amber-700 dark:text-amber-400 tabular-nums">
                    Offer preview: {formattedTotal} ({currency.code}) · Final billing confirmed in USD
                  </p>
                )}
              </div>
            </div>

            {/* Client details */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="block">
                <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                  {content.clientNameLabel}
                </span>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="mt-1 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1b1b21] px-3 py-2 text-sm text-neutral-900 dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                  {content.clientEmailLabel}
                </span>
                <input
                  type="email"
                  required
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  className="mt-1 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1b1b21] px-3 py-2 text-sm text-neutral-900 dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                  {content.eventDateLabel}
                </span>
                <input
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="mt-1 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1b1b21] px-3 py-2 text-sm text-neutral-900 dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                />
              </label>
            </div>

            {/* Step 2: Payment method selector */}
            <div>
              <span className="block text-sm font-semibold text-neutral-900 dark:text-neutral-100 mb-3">
                {content.stepMethod}
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {methodOptions.map((item) => {
                  const Icon = item.icon;
                  const active = method === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setMethod(item.id)}
                      className={`flex flex-col items-start gap-1.5 p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-amber-500 bg-amber-500/10 text-neutral-950 dark:text-white'
                          : 'border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-neutral-400 dark:hover:border-neutral-600'
                      }`}
                    >
                      <Icon className={`h-4 w-4 ${active ? 'text-amber-500' : ''}`} />
                      <span className="text-xs font-semibold leading-tight">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 pt-4 border-t border-neutral-200 dark:border-neutral-800">
                {method === 'card' && (
                  <p className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400 rounded-md border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#191920] px-3 py-2.5">
                    Demo mode — for your privacy and security, no card number, expiry, or CVC is collected or stored here. Confirmed deposits carry zero hidden fees and credit toward your final production invoice.
                  </p>
                )}
                {method === 'paypal' && (
                  <p className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {content.paypalNote}
                  </p>
                )}
                {method === 'wallet' && (
                  <p className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {content.walletNote}
                  </p>
                )}
                {method === 'bank' && (
                  <p className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {content.bankNote}
                  </p>
                )}
              </div>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-neutral-700 dark:text-neutral-300 cursor-pointer">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-amber-500 shrink-0 cursor-pointer"
              />
              <span>
                I agree to the{' '}
                <button
                  type="button"
                  onClick={() => onOpenLegal?.('terms')}
                  className="underline font-medium text-neutral-950 dark:text-white cursor-pointer"
                >
                  Terms of Service
                </button>{' '}
                and{' '}
                <button
                  type="button"
                  onClick={() => onOpenLegal?.('refund')}
                  className="underline font-medium text-neutral-950 dark:text-white cursor-pointer"
                >
                  Refund Policy
                </button>
                , and confirm I am 18+ (or have parent/guardian permission).
              </span>
            </label>

            {error && (
              <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={processing}
              className="w-full py-3 px-6 rounded-md bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-neutral-950 font-semibold text-sm transition-colors cursor-pointer tabular-nums"
            >
              {processing
                ? content.processing
                : `${content.payNowPrefix} · ${formattedTotal}`}
            </button>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
}
