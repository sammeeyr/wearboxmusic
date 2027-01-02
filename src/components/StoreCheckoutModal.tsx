import { CheckCircle2, CreditCard, Globe, Landmark, Smartphone, Trash2, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  BOOK_PRODUCT,
  CURRENCIES,
  CurrencyCode,
  formatCurrency,
} from '../data/content';
import { submitOrder } from '../lib/siteConfig';
import { trackConversionEvent } from '../lib/trackingPixels';
import { LegalTab } from './LegalModal';

export interface CartItem {
  variantId: string;
  name: string;
  priceUsd: number;
  quantity: number;
  note: string;
}

type PaymentMethodId = 'card' | 'paypal' | 'wallet' | 'bank';

interface StoreCheckoutModalProps {
  open: boolean;
  items: CartItem[];
  currencyCode: CurrencyCode;
  onCurrencyChange: (code: CurrencyCode) => void;
  onUpdateQty: (variantId: string, delta: number) => void;
  onRemoveItem: (variantId: string) => void;
  onClearCart: () => void;
  onOpenLegal?: (tab: LegalTab) => void;
  onClose: () => void;
}

export function StoreCheckoutModal({
  open,
  items,
  currencyCode,
  onCurrencyChange,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOpenLegal,
  onClose,
}: StoreCheckoutModalProps) {
  const [method, setMethod] = useState<PaymentMethodId>('card');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('United States');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [receipt, setReceipt] = useState<{
    orderId: string;
    totalFormatted: string;
    methodLabel: string;
    itemCount: number;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    setError('');
    setTermsAccepted(false);
    setProcessing(false);
    setReceipt(null);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const currency = CURRENCIES.find((c) => c.code === currencyCode) || CURRENCIES[0];
  const subtotalUsd = items.reduce((sum, item) => sum + item.priceUsd * item.quantity, 0);
  const shippingUsd = subtotalUsd >= 100 || subtotalUsd === 0 ? 0 : 7.5;
  const totalUsd = subtotalUsd + shippingUsd;
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  const methodOptions: { id: PaymentMethodId; label: string; icon: typeof CreditCard }[] = [
    { id: 'card', label: 'Stripe · Card', icon: CreditCard },
    { id: 'paypal', label: 'PayPal', icon: Globe },
    { id: 'wallet', label: 'Apple / Google Pay', icon: Smartphone },
    { id: 'bank', label: 'Wise / Bank / PIX', icon: Landmark },
  ];

  const activeMethodLabel =
    methodOptions.find((m) => m.id === method)?.label ?? 'Stripe · Card';

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedAddress = address.trim();
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);
    if (!trimmedName || !validEmail || !trimmedAddress) {
      setError('Please enter your full name, valid email address, and shipping address.');
      return;
    }
    if (!Number.isFinite(totalUsd) || totalUsd < 0 || totalUsd > 100000) {
      setError('Order total exceeds the online limit ($100,000 USD). Please email Tech@wearboxmusic.com for bulk orders.');
      return;
    }
    if (!termsAccepted) {
      setError('Please agree to the Terms of Service, Refund Policy, and confirm you are 18+ (or have guardian permission).');
      return;
    }
    setError('');
    setProcessing(true);

    const orderId = `MBP-ORD-${String(Math.floor(10000 + Math.random() * 90000))}`;
    const itemSummary = items.map((i) => `${i.quantity}x ${i.name}`).join(', ');
    try {
      await submitOrder({
        orderId,
        fullName: trimmedName,
        email: trimmedEmail,
        address: trimmedAddress,
        city,
        country,
        currency: currency.code,
        totalUsd,
        paymentMethod: activeMethodLabel,
        itemSummary,
      });
      trackConversionEvent('purchase', {
        transaction_id: orderId,
        value: Number(totalUsd.toFixed(2)),
        currency: 'USD',
      });
      setReceipt({
        orderId,
        totalFormatted: formatCurrency(totalUsd, currency),
        methodLabel: activeMethodLabel,
        itemCount: totalItems,
      });
      onClearCart();
    } catch {
      setError(
        'Could not save your order request right now. Your cart has been kept — please try again or email Tech@wearboxmusic.com.',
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
      aria-labelledby="store-checkout-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-xl bg-white dark:bg-[#141418] text-neutral-900 dark:text-neutral-100 border border-neutral-200 dark:border-neutral-800 shadow-2xl p-6 sm:p-8 modal-panel-in">
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <h2
              id="store-checkout-title"
              className="font-display text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white"
            >
              Store Cart &amp; Checkout
            </h2>
            <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
              {BOOK_PRODUCT.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close store checkout"
            className="h-10 w-10 rounded-md flex items-center justify-center text-neutral-500 hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-amber-800 dark:text-amber-300/90 bg-amber-500/10 border border-amber-500/25 rounded-md px-3.5 py-2.5">
          Demo checkout — no real charges or shipments are processed here. To order directly, email Tech@wearboxmusic.com.
        </p>

        {receipt ? (
          <div className="py-10 text-center">
            <CheckCircle2 className="h-12 w-12 text-amber-500 mx-auto" />
            <h3 className="mt-4 font-display text-2xl font-semibold text-neutral-950 dark:text-white">
              Order {receipt.orderId} Confirmed
            </h3>
            <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400 max-w-md mx-auto">
              Thank you for ordering {BOOK_PRODUCT.title}. Prototype receipt ready for {receipt.itemCount} {receipt.itemCount === 1 ? 'item' : 'items'}.
            </p>
            <dl className="mt-6 mx-auto max-w-sm border-t border-b border-neutral-200 dark:border-neutral-800 divide-y divide-neutral-200 dark:divide-neutral-800 text-sm">
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-neutral-500 dark:text-neutral-400">Reference</dt>
                <dd className="font-mono font-medium tabular-nums">{receipt.orderId}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-neutral-500 dark:text-neutral-400">Payment Method</dt>
                <dd className="font-medium">{receipt.methodLabel}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-neutral-500 dark:text-neutral-400">Total</dt>
                <dd className="font-mono font-semibold tabular-nums text-amber-600 dark:text-amber-400">
                  {receipt.totalFormatted} ({currency.code})
                </dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 px-6 py-2.5 rounded-md bg-amber-500 hover:bg-amber-400 text-neutral-950 text-sm font-semibold transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              Your cart is currently empty. Add a copy of {BOOK_PRODUCT.title} to begin checkout.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 px-5 py-2 rounded-md border border-neutral-300 dark:border-neutral-700 text-sm font-medium hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              Continue Browsing
            </button>
          </div>
        ) : (
          <form onSubmit={handleCheckout} className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Cart summary column */}
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-neutral-950 dark:text-white">
                  Order Summary ({totalItems})
                </h3>
                <select
                  aria-label="Checkout currency"
                  value={currencyCode}
                  onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
                  className="rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1b1b21] px-2 py-1 text-xs font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} ({c.symbol})
                    </option>
                  ))}
                </select>
              </div>

              <ul className="divide-y divide-neutral-200 dark:divide-neutral-800 border-t border-b border-neutral-200 dark:border-neutral-800">
                {items.map((item) => (
                  <li key={item.variantId} className="py-3.5 flex gap-3">
                    <img
                      src={BOOK_PRODUCT.coverImage}
                      alt={BOOK_PRODUCT.title}
                      referrerPolicy="no-referrer"
                      className="h-16 w-16 rounded object-cover bg-neutral-100 shrink-0 border border-neutral-200 dark:border-neutral-800"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-neutral-950 dark:text-white truncate">
                        {item.name}
                      </div>
                      <div className="text-xs text-neutral-500 dark:text-neutral-400">
                        {item.note}
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center rounded border border-neutral-300 dark:border-neutral-700 text-xs">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.variantId, -1)}
                            className="px-2 py-0.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                          >
                            −
                          </button>
                          <span className="px-2 py-0.5 font-mono tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.variantId, 1)}
                            className="px-2 py-0.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                          >
                            +
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold tabular-nums">
                            {formatCurrency(item.priceUsd * item.quantity, currency)}
                          </span>
                          <button
                            type="button"
                            aria-label="Remove item"
                            onClick={() => onRemoveItem(item.variantId)}
                            className="text-neutral-400 hover:text-red-500 transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <dl className="space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                  <dt>Subtotal</dt>
                  <dd className="font-mono tabular-nums">
                    {formatCurrency(subtotalUsd, currency)}
                  </dd>
                </div>
                <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                  <dt>Estimated Shipping</dt>
                  <dd className="font-mono tabular-nums">
                    {shippingUsd === 0 ? 'Free' : formatCurrency(shippingUsd, currency)}
                  </dd>
                </div>
                <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800 flex justify-between font-semibold text-neutral-950 dark:text-white">
                  <dt>Total</dt>
                  <dd className="font-mono tabular-nums text-amber-600 dark:text-amber-400">
                    {formatCurrency(totalUsd, currency)}
                  </dd>
                </div>
                <p className="text-xs text-neutral-600 dark:text-neutral-400">
                  Free shipping on orders $100+ USD ($7.50 flat below $100). No hidden fees. Any applicable taxes are confirmed before a real charge; currency conversions are estimates billed in USD.
                </p>
              </dl>
            </div>

            {/* Shipping & Payment form column */}
            <div className="lg:col-span-7 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                    Full name
                  </span>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mt-1 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                    Email for receipt
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                  />
                </label>
                <label className="block sm:col-span-2">
                  <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                    Shipping address
                  </span>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="mt-1 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                    City / State / ZIP
                  </span>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                    Country
                  </span>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="mt-1 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                  />
                </label>
              </div>

              <div>
                <span className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-2">
                  Payment Method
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
                        className={`flex flex-col items-start gap-1 p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-amber-500 bg-amber-500/10 text-neutral-950 dark:text-white'
                            : 'border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
                        }`}
                      >
                        <Icon className={`h-4 w-4 ${active ? 'text-amber-500' : ''}`} />
                        <span className="text-xs font-semibold leading-tight">{item.label}</span>
                      </button>
                    );
                  })}
                </div>

                {method === 'card' && (
                  <p className="mt-3 text-xs text-neutral-600 dark:text-neutral-400 rounded-md border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#191920] px-3 py-2.5">
                    Demo mode — for your privacy and security, no card number, expiry, or CVC is collected or stored here.
                  </p>
                )}
                {method === 'paypal' && (
                  <p className="mt-3 text-xs text-neutral-600 dark:text-neutral-400">
                    Express global checkout via PayPal in 200+ markets (demo mode).
                  </p>
                )}
                {method === 'wallet' && (
                  <p className="mt-3 text-xs text-neutral-600 dark:text-neutral-400">
                    One-tap encrypted checkout supporting Apple Pay, Google Pay, and Stripe Link (demo mode).
                  </p>
                )}
                {method === 'bank' && (
                  <p className="mt-3 text-xs text-neutral-600 dark:text-neutral-400">
                    Global bank transfer supporting ACH (USD), SEPA (EUR), Faster Payments (GBP), PIX (BRL), and SWIFT via Wise (demo mode).
                  </p>
                )}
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
                  ? 'Confirming order...'
                  : `Complete Order · ${formatCurrency(totalUsd, currency)}`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
}
