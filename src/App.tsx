import { Globe, Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ContactSection } from './components/ContactSection';
import { FounderSection } from './components/FounderSection';
import { GearAndAbout } from './components/GearAndAbout';
import { Header } from './components/Header';
import { PaymentModal } from './components/PaymentModal';
import { RealMediaGallery } from './components/RealMediaGallery';
import { ServiceShowcase } from './components/ServiceShowcase';
import { SeriesSection } from './components/SeriesSection';
import { CartItem, StoreCheckoutModal } from './components/StoreCheckoutModal';
import { StoreSection } from './components/StoreSection';
import { WhatsAppFloat } from './components/WhatsAppFloat';
import {
  BookVariant,
  CONTACT_INFO,
  CONTENT,
  CurrencyCode,
  Language,
  MEDIA_ASSETS,
} from './data/content';

const LANGUAGE_LABELS: { code: Language; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'es', label: 'ES' },
  { code: 'fr', label: 'FR' },
  { code: 'pt', label: 'PT' },
];

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('mbp_theme');
      if (saved === 'light') return false;
      if (saved === 'dark') return true;
    } catch {
      // ignore storage errors
    }
    return true;
  });

  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem('mbp_lang') as Language | null;
      if (saved && saved in CONTENT) return saved;
    } catch {
      // ignore storage errors
    }
    return 'en';
  });

  const [activeSection, setActiveSection] = useState<string>('home');
  const [paymentOpen, setPaymentOpen] = useState<boolean>(false);
  const [paymentAmount, setPaymentAmount] = useState<number>(500);
  const [storeModalOpen, setStoreModalOpen] = useState<boolean>(false);
  const [currencyCode, setCurrencyCode] = useState<CurrencyCode>('USD');
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const raw = window.localStorage.getItem('mbp_cart');
      if (raw) return JSON.parse(raw) as CartItem[];
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const t = CONTENT[language];

  useEffect(() => {
    try {
      window.localStorage.setItem('mbp_cart', JSON.stringify(cartItems));
    } catch {
      // ignore storage errors
    }
  }, [cartItems]);

  // Sync Tailwind v4 .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      window.localStorage.setItem('mbp_theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem('mbp_lang', language);
    } catch {
      // ignore
    }
  }, [language]);

  // Scroll spy for smooth active nav underline
  useEffect(() => {
    const sectionIds = ['home', 'services', 'store', 'about', 'contact'];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] },
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const openBooking = (amountUsd = 500) => {
    setPaymentAmount(amountUsd);
    setPaymentOpen(true);
  };

  const addToCart = (variant: BookVariant, quantity: number) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.variantId === variant.id);
      if (existing) {
        return prev.map((item) =>
          item.variantId === variant.id
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        );
      }
      return [
        ...prev,
        {
          variantId: variant.id,
          name: `The Last Audio Guide — ${variant.name}`,
          priceUsd: variant.priceUsd,
          quantity,
          note: variant.note,
        },
      ];
    });
  };

  const buyNow = (variant: BookVariant, quantity: number) => {
    addToCart(variant, quantity);
    setStoreModalOpen(true);
  };

  const updateCartQty = (variantId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.variantId === variantId
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const removeCartItem = (variantId: string) => {
    setCartItems((prev) => prev.filter((item) => item.variantId !== variantId));
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#111110] dark:bg-[#0C0C0E] dark:text-[#F4F4F2] transition-colors duration-200">
      <Header
        content={t}
        activeSection={activeSection}
        onBookClick={() => openBooking(500)}
      />

      <main>
        {/* ── Hero Section ── */}
        <section
          id="home"
          className="relative pt-16 min-h-[100svh] flex flex-col justify-between overflow-hidden bg-[#F2F2EE] dark:bg-[#0C0C0E]"
        >
          {/* Full-bleed split hero: Semantic headline left, real gallery festival stage photo right */}
          <div className="relative flex-1 grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Hero Real Festival Stage Photography */}
            <div className="relative order-1 lg:order-2 lg:col-span-7 min-h-[320px] sm:min-h-[420px] lg:min-h-[calc(100svh-9rem)] overflow-hidden bg-neutral-900">
              <img
                src={MEDIA_ASSETS.liveProduction}
                alt="MusicBox Productions outdoor festival main stage with MBP LED wall centerpiece and dual flown line-array speaker stacks"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#F2F2EE]/30 lg:via-transparent lg:to-transparent dark:lg:from-[#0C0C0E]/55 pointer-events-none"
              />
            </div>

            {/* Hero Semantic Copy */}
            <div className="relative z-10 order-2 lg:order-1 lg:col-span-5 flex flex-col justify-center px-5 sm:px-8 lg:pl-12 xl:pl-20 py-10 lg:py-16">
              <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                {t.hero.kicker}
              </p>
              <h1
                className="mt-2.5 font-display font-semibold tracking-[-0.025em] text-neutral-950 dark:text-white leading-[1.06]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.6rem)' }}
              >
                {t.hero.headline}
              </h1>
              <p className="mt-5 text-[15px] sm:text-base leading-relaxed text-neutral-600 dark:text-neutral-300 max-w-xl">
                {t.hero.subheadline}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => openBooking(500)}
                  className="px-5 py-3 rounded-md bg-amber-500 hover:bg-amber-400 active:scale-[0.98] text-neutral-950 text-sm font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0"
                >
                  {t.hero.primaryCta}
                </button>
                <a
                  href="#services"
                  className="px-5 py-3 rounded-md border border-neutral-300 dark:border-neutral-700 hover:border-neutral-500 dark:hover:border-neutral-500 text-sm font-medium text-neutral-900 dark:text-neutral-100 transition-colors whitespace-nowrap shrink-0"
                >
                  {t.hero.secondaryCta}
                </a>
              </div>

              {/* Compact theme & language quick controls */}
              <div className="mt-7 flex items-center gap-4 text-xs text-neutral-600 dark:text-neutral-400">
                <button
                  type="button"
                  onClick={() => setDarkMode((prev) => !prev)}
                  aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                  className="inline-flex items-center gap-1.5 hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {darkMode ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5" />}
                  <span>{darkMode ? t.footer.lightMode : t.footer.darkMode}</span>
                </button>
                <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">
                  ·
                </span>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <Globe className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                  <select
                    aria-label="Language"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as Language)}
                    className="bg-transparent font-mono font-medium text-neutral-800 dark:text-neutral-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded"
                  >
                    {LANGUAGE_LABELS.map((item) => (
                      <option
                        key={item.code}
                        value={item.code}
                        className="bg-white dark:bg-[#151519]"
                      >
                        {item.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
          </div>

          {/* 4-Column Full-Width Fact Strip below Hero */}
          <div className="border-t border-neutral-200 dark:border-neutral-800/80 bg-[#F7F7F5] dark:bg-[#101013]">
            <div className="mx-auto max-w-6xl px-5 sm:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <div className="font-display text-xl sm:text-2xl font-semibold tabular-nums text-neutral-950 dark:text-white">
                  {t.stats.yearsLabel}
                </div>
                <div className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
                  {t.stats.yearsSub}
                </div>
              </div>
              <div>
                <div className="font-display text-xl sm:text-2xl font-semibold text-neutral-950 dark:text-white">
                  {t.stats.pillarsLabel}
                </div>
                <div className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
                  {t.stats.pillarsSub}
                </div>
              </div>
              <div>
                <div className="font-display text-xl sm:text-2xl font-semibold text-neutral-950 dark:text-white">
                  {t.stats.brandsLabel}
                </div>
                <div className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
                  {t.stats.brandsSub}
                </div>
              </div>
              <div>
                <div className="font-display text-xl sm:text-2xl font-semibold text-neutral-950 dark:text-white">
                  {t.stats.locationLabel}
                </div>
                <div className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
                  {t.stats.locationSub}
                </div>
              </div>
            </div>
          </div>
        </section>

        <ServiceShowcase
          content={t.servicesSection}
          onBookService={(depositUsd) => openBooking(depositUsd)}
        />

        <StoreSection
          language={language}
          currencyCode={currencyCode}
          cartCount={cartCount}
          onAddToCart={addToCart}
          onBuyNow={buyNow}
          onOpenCart={() => setStoreModalOpen(true)}
        />

        <GearAndAbout
          gearContent={t.gearSection}
          aboutContent={t.aboutSection}
          onBookClick={() => openBooking(500)}
        />

        <FounderSection language={language} />

        <SeriesSection language={language} />

        <RealMediaGallery language={language} />

        <ContactSection
          content={t.contactSection}
          whatsappPreset={t.whatsapp.presetMessage}
        />
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-neutral-200 dark:border-neutral-800 bg-neutral-100/70 dark:bg-[#0A0A0C]">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5">
            <a
              href="#home"
              className="inline-flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-md"
            >
              <span className="inline-flex items-center justify-center rounded-md bg-white px-2.5 py-1.5 border border-neutral-200 dark:border-neutral-700">
                <img
                  src={MEDIA_ASSETS.logo}
                  alt={CONTACT_INFO.company}
                  referrerPolicy="no-referrer"
                  className="h-9 w-auto object-contain"
                />
              </span>
            </a>
            <p className="mt-4 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400 max-w-sm">
              {t.footer.tagline}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs">
              <button
                type="button"
                onClick={() => setDarkMode((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-neutral-700 dark:text-neutral-300 hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer"
              >
                {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                <span>{darkMode ? t.footer.lightMode : t.footer.darkMode}</span>
              </button>
              <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">
                /
              </span>
              <div className="inline-flex items-center gap-2">
                {LANGUAGE_LABELS.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setLanguage(item.code)}
                    className={`font-mono transition-colors cursor-pointer ${
                      language === item.code
                        ? 'text-amber-600 dark:text-amber-400 font-semibold'
                        : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold tracking-wide text-neutral-500 dark:text-neutral-400">
              {t.footer.navTitle}
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-neutral-700 dark:text-neutral-300">
              <li>
                <a href="#home" className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors">
                  {t.nav.home}
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors">
                  {t.nav.services}
                </a>
              </li>
              <li>
                <a href="#store" className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors">
                  Store
                </a>
              </li>
              <li>
                <a href="#gear" className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors">
                  {t.nav.gear}
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors">
                  {t.nav.about}
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors">
                  {t.nav.contact}
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold tracking-wide text-neutral-500 dark:text-neutral-400">
              {t.footer.contactTitle}
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-neutral-700 dark:text-neutral-300">
              <li>{CONTACT_INFO.address}</li>
              <li>
                <a
                  href={`tel:${CONTACT_INFO.phoneRaw}`}
                  className="font-mono tabular-nums hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                >
                  {CONTACT_INFO.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                >
                  {CONTACT_INFO.email}
                </a>
              </li>
              <li>
                <a
                  href="mailto:madtrackz@yahoo.com"
                  className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                >
                  madtrackz@yahoo.com
                </a>
              </li>
              <li>
                <a
                  href="https://www.instagram.com/demarkeyz"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                >
                  Instagram · @demarkeyz
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-neutral-200 dark:border-neutral-800/80 py-5">
          <div className="mx-auto max-w-6xl px-5 sm:px-8 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
            <span>{t.footer.rights}</span>
            <a
              href={CONTACT_INFO.website}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-neutral-900 dark:hover:text-white transition-colors"
            >
              wearemusicbox.com
            </a>
          </div>
        </div>
      </footer>

      <WhatsAppFloat content={t.whatsapp} />

      <PaymentModal
        open={paymentOpen}
        initialAmountUsd={paymentAmount}
        content={t.payment}
        onClose={() => setPaymentOpen(false)}
      />

      <StoreCheckoutModal
        open={storeModalOpen}
        items={cartItems}
        currencyCode={currencyCode}
        onCurrencyChange={setCurrencyCode}
        onUpdateQty={updateCartQty}
        onRemoveItem={removeCartItem}
        onClearCart={() => setCartItems([])}
        onClose={() => setStoreModalOpen(false)}
      />
    </div>
  );
}
