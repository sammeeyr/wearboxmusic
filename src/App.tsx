import { Globe, Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { ContactSection } from './components/ContactSection';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { EventsSection } from './components/EventsSection';
import { FounderSection } from './components/FounderSection';
import { GearAndAbout } from './components/GearAndAbout';
import { Header } from './components/Header';
import { HeroMediaStage } from './components/HeroMediaStage';
import { LegalModal, LegalTab } from './components/LegalModal';
import { PaymentModal } from './components/PaymentModal';
import { RealMediaGallery } from './components/RealMediaGallery';
import { ScrollProgressBar } from './components/ScrollProgressBar';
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
import { trackWebsiteVisit } from './lib/analytics';
import {
  CookieConsentPreferences,
  readStoredConsent,
  saveStoredConsent,
} from './lib/consent';
import { installTrackingPixels, trackConversionEvent } from './lib/trackingPixels';
import {
  DEFAULT_SITE_CONFIG,
  loadPublishedSiteConfig,
  SiteConfig,
} from './lib/siteConfig';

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
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [adminMode, setAdminMode] = useState<boolean>(() => {
    try {
      return window.location.hash === '#admin';
    } catch {
      return false;
    }
  });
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
  const [cookieConsent, setCookieConsent] = useState<CookieConsentPreferences | null>(() =>
    readStoredConsent(),
  );
  const [consentBannerOpen, setConsentBannerOpen] = useState<boolean>(
    () => readStoredConsent() === null,
  );
  const [legalOpen, setLegalOpen] = useState<boolean>(false);
  const [legalTab, setLegalTab] = useState<LegalTab>('privacy');

  const t = CONTENT[language];

  // Fetch published CMS content from Firestore (falls back silently to bundled defaults)
  useEffect(() => {
    let active = true;
    loadPublishedSiteConfig().then((remote) => {
      if (active && remote) setSiteConfig(remote);
    });
    return () => {
      active = false;
    };
  }, []);

  // Sync #admin URL hash for discreet direct access
  useEffect(() => {
    const onHashChange = () => {
      setAdminMode(window.location.hash === '#admin');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Log anonymous visit only after explicit analytics consent (skipped inside #admin)
  useEffect(() => {
    if (!adminMode && cookieConsent?.analytics) {
      trackWebsiteVisit();
    }
  }, [adminMode, cookieConsent?.analytics]);

  // Install validated analytics/advertising pixels & verification tags gated on consent
  useEffect(() => {
    installTrackingPixels(siteConfig.tracking, cookieConsent);
  }, [siteConfig.tracking, cookieConsent, adminMode]);

  // Dynamically sync SEO/AEO meta tags and JSON-LD schema from published SiteConfig
  useEffect(() => {
    const setMeta = (selector: string, attr: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    document.title = siteConfig.seo.title;
    setMeta('meta[name="description"]', 'name', 'description', siteConfig.seo.description);
    setMeta('meta[name="keywords"]', 'name', 'keywords', siteConfig.seo.keywords);
    setMeta('meta[property="og:title"]', 'property', 'og:title', siteConfig.seo.title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', siteConfig.seo.description);
    setMeta('meta[property="og:image"]', 'property', 'og:image', siteConfig.seo.ogImage);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', siteConfig.seo.title);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', siteConfig.seo.description);
    setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', siteConfig.seo.ogImage);

    const lowestPrice =
      siteConfig.store.variants.length > 0
        ? Math.min(...siteConfig.store.variants.map((v) => v.priceUsd))
        : 30;
    const areaServed = siteConfig.seo.areaServed
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const schema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'LocalBusiness',
          '@id': 'https://www.wearemusicbox.com/#organization',
          name: CONTACT_INFO.company,
          description: siteConfig.seo.description,
          url: CONTACT_INFO.website,
          telephone: siteConfig.contact.phoneRaw,
          email: siteConfig.contact.email,
          priceRange: siteConfig.seo.priceRange,
          areaServed,
          address: {
            '@type': 'PostalAddress',
            streetAddress: siteConfig.contact.address,
            addressLocality: 'Irvington',
            addressRegion: 'NJ',
            addressCountry: 'US',
          },
          founder: {
            '@type': 'Person',
            name: siteConfig.founder.name,
            jobTitle: siteConfig.founder.bioLine,
            url: siteConfig.founder.websiteUrl,
            sameAs: [
              siteConfig.founder.instagramUrl,
              siteConfig.series.youtubeUrl,
              siteConfig.series.instagramUrl,
            ],
          },
          sameAs: [
            siteConfig.contact.instagramUrl,
            siteConfig.series.youtubeUrl,
            siteConfig.series.instagramUrl,
          ],
        },
        {
          '@type': 'Book',
          name: siteConfig.store.title,
          author: { '@type': 'Person', name: siteConfig.founder.name },
          description: siteConfig.store.subtitle,
          offers: {
            '@type': 'Offer',
            price: lowestPrice.toFixed(2),
            priceCurrency: 'USD',
            availability: 'https://schema.org/InStock',
          },
        },
        {
          '@type': 'WebPage',
          name: `${siteConfig.series.heading} (@SoundGuyTLE)`,
          description: siteConfig.series.body,
          url: siteConfig.series.youtubeUrl,
        },
        {
          '@type': 'FAQPage',
          mainEntity: siteConfig.seo.faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer,
            },
          })),
        },
      ],
    };

    const ldEl = document.getElementById('mbp-jsonld');
    if (ldEl) {
      ldEl.textContent = JSON.stringify(schema);
    }
  }, [siteConfig]);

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
    if (adminMode) return;
    const sectionIds = ['home', 'services', 'events', 'store', 'series', 'about', 'contact'];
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
  }, [adminMode]);

  // Smooth scroll-triggered reveal for below-the-fold sections
  useEffect(() => {
    if (adminMode) return;
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('main > section:not(#home)'),
    );
    if (sections.length === 0) return;

    sections.forEach((sec) => sec.classList.add('reveal-section'));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.06 },
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, [adminMode]);

  const openBooking = (amountUsd = 500) => {
    setPaymentAmount(amountUsd);
    setPaymentOpen(true);
  };

  const openLegal = (tab: LegalTab) => {
    setLegalTab(tab);
    setLegalOpen(true);
  };

  const handleSaveConsent = (prefs: { analytics: boolean; marketing: boolean }) => {
    const next = saveStoredConsent(prefs);
    setCookieConsent(next);
    setConsentBannerOpen(false);
    installTrackingPixels(siteConfig.tracking, next);
    if (!adminMode && next.analytics) {
      trackWebsiteVisit();
    }
  };

  const handleBrowserDataCleared = () => {
    setCartItems([]);
    setCookieConsent(null);
    setConsentBannerOpen(true);
    installTrackingPixels(siteConfig.tracking, null);
  };

  const addToCart = (variant: BookVariant, quantity: number) => {
    trackConversionEvent('addToCart', {
      item_name: variant.name,
      value: Number((variant.priceUsd * quantity).toFixed(2)),
      currency: 'USD',
    });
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

  const openAdmin = () => {
    window.location.hash = 'admin';
    setAdminMode(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const exitAdmin = () => {
    window.location.hash = '';
    setAdminMode(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (adminMode) {
    return (
      <AdminPanel
        config={siteConfig}
        onConfigPublished={setSiteConfig}
        onExit={exitAdmin}
      />
    );
  }

  const hero = language === 'en' ? siteConfig.hero : {
    ...t.hero,
    image: siteConfig.hero.image,
    imageAlt: siteConfig.hero.imageAlt,
    media: siteConfig.hero.media,
  };
  const stats = language === 'en' ? siteConfig.stats : t.stats;

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#111110] dark:bg-[#0C0C0E] dark:text-[#F4F4F2] transition-colors duration-200 page-fade-in">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-md focus:bg-amber-500 focus:text-neutral-950 focus:text-xs focus:font-semibold focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-neutral-950"
      >
        Skip to main content
      </a>
      <ScrollProgressBar />
      <Header
        content={t}
        activeSection={activeSection}
        onBookClick={() => openBooking(500)}
      />

      <main id="main-content" tabIndex={-1} className="focus:outline-none">
        {/* ── Hero Section ── */}
        <section
          id="home"
          className="relative pt-16 min-h-[100svh] flex flex-col justify-between overflow-hidden bg-[#F2F2EE] dark:bg-[#0C0C0E]"
        >
          {/* Full-bleed split hero: Semantic headline left, real gallery festival stage photo right */}
          <div className="relative flex-1 grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Hero Animated Looping Stage / Media */}
            <HeroMediaStage
              image={hero.image}
              imageAlt={hero.imageAlt}
              media={hero.media}
              className="order-1 lg:order-2 lg:col-span-7 min-h-[320px] sm:min-h-[420px] lg:min-h-[calc(100svh-9rem)]"
            />

            {/* Hero Semantic Copy */}
            <div className="relative z-10 order-2 lg:order-1 lg:col-span-5 flex flex-col justify-center px-5 sm:px-8 lg:pl-12 xl:pl-20 py-10 lg:py-16">
              <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400 hero-in-1">
                {hero.kicker}
              </p>
              <h1
                className="mt-2.5 font-display font-semibold tracking-[-0.025em] text-neutral-950 dark:text-white leading-[1.06] hero-in-1"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.6rem)' }}
              >
                {hero.headline}
              </h1>
              <p className="mt-5 text-[15px] sm:text-base leading-relaxed text-neutral-600 dark:text-neutral-300 max-w-xl hero-in-2">
                {hero.subheadline}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3 hero-in-3">
                <button
                  type="button"
                  onClick={() => openBooking(500)}
                  className="px-5 py-3 rounded-md bg-amber-500 hover:bg-amber-400 active:scale-[0.98] text-neutral-950 text-sm font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0"
                >
                  {hero.primaryCta}
                </button>
                <a
                  href="#services"
                  className="px-5 py-3 rounded-md border border-neutral-300 dark:border-neutral-700 hover:border-neutral-500 dark:hover:border-neutral-500 text-sm font-medium text-neutral-900 dark:text-neutral-100 transition-colors whitespace-nowrap shrink-0"
                >
                  {hero.secondaryCta}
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
                  <Globe className="h-3.5 w-3.5 text-neutral-500 dark:text-neutral-400 shrink-0" />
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
                  {stats.yearsLabel}
                </div>
                <div className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
                  {stats.yearsSub}
                </div>
              </div>
              <div>
                <div className="font-display text-xl sm:text-2xl font-semibold text-neutral-950 dark:text-white">
                  {stats.pillarsLabel}
                </div>
                <div className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
                  {stats.pillarsSub}
                </div>
              </div>
              <div>
                <div className="font-display text-xl sm:text-2xl font-semibold text-neutral-950 dark:text-white">
                  {stats.brandsLabel}
                </div>
                <div className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
                  {stats.brandsSub}
                </div>
              </div>
              <div>
                <div className="font-display text-xl sm:text-2xl font-semibold text-neutral-950 dark:text-white">
                  {stats.locationLabel}
                </div>
                <div className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
                  {stats.locationSub}
                </div>
              </div>
            </div>
          </div>
        </section>

        <ServiceShowcase
          content={t.servicesSection}
          servicesOverride={language === 'en' ? siteConfig.services : undefined}
          onBookService={(depositUsd) => openBooking(depositUsd)}
        />

        <EventsSection
          eventsOverride={siteConfig.events}
          onBookEvent={(depositUsd) => openBooking(depositUsd ?? 500)}
        />

        <StoreSection
          language={language}
          currencyCode={currencyCode}
          cartCount={cartCount}
          storeOverride={siteConfig.store}
          onAddToCart={addToCart}
          onBuyNow={buyNow}
          onOpenCart={() => setStoreModalOpen(true)}
        />

        <GearAndAbout
          gearContent={t.gearSection}
          aboutContent={t.aboutSection}
          onBookClick={() => openBooking(500)}
        />

        <FounderSection
          language={language}
          founderOverride={siteConfig.founder}
        />

        <SeriesSection
          language={language}
          seriesOverride={language === 'en' ? siteConfig.series : undefined}
        />

        <RealMediaGallery
          language={language}
          galleryOverride={siteConfig.gallery}
          reelsOverride={siteConfig.reels}
          clientsOverride={siteConfig.clients}
        />

        <ContactSection
          content={t.contactSection}
          whatsappPreset={language === 'en' ? siteConfig.contact.whatsappPreset : t.whatsapp.presetMessage}
          onOpenLegal={openLegal}
          contactOverrides={{
            address: siteConfig.contact.address,
            phoneDisplay: siteConfig.contact.phoneDisplay,
            phoneRaw: siteConfig.contact.phoneRaw,
            email: siteConfig.contact.email,
            secondaryEmail: siteConfig.contact.secondaryEmail,
          }}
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
                          ? 'text-amber-700 dark:text-amber-400 font-semibold'
                          : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                      }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold tracking-wide text-neutral-600 dark:text-neutral-400">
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
                <a href="#events" className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors">
                  Events
                </a>
              </li>
              <li>
                <a href="#store" className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors">
                  Store
                </a>
              </li>
              <li>
                <a href="#series" className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors">
                  SoundGuyTLE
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
            <h3 className="text-xs font-semibold tracking-wide text-neutral-600 dark:text-neutral-400">
              {t.footer.contactTitle}
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-neutral-700 dark:text-neutral-300">
              <li className="font-medium text-neutral-900 dark:text-neutral-100">
                {CONTACT_INFO.company}
              </li>
              <li>{siteConfig.contact.address}</li>
              <li>
                <a
                  href={`tel:${siteConfig.contact.phoneRaw}`}
                  className="font-mono tabular-nums hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                >
                  {siteConfig.contact.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                >
                  {siteConfig.contact.email}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${siteConfig.contact.secondaryEmail}`}
                  className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                >
                  {siteConfig.contact.secondaryEmail}
                </a>
              </li>
              <li>
                <a
                  href={siteConfig.contact.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                >
                  Instagram · {siteConfig.contact.instagramHandle}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-neutral-200 dark:border-neutral-800/80 py-4">
          <nav
            aria-label="Legal and privacy"
            className="mx-auto max-w-6xl px-5 sm:px-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-neutral-600 dark:text-neutral-400"
          >
            <button
              type="button"
              onClick={() => openLegal('privacy')}
              className="hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => openLegal('terms')}
              className="hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer"
            >
              Terms of Service
            </button>
            <button
              type="button"
              onClick={() => openLegal('refund')}
              className="hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer"
            >
              Refund Policy
            </button>
            <button
              type="button"
              onClick={() => openLegal('cookies')}
              className="hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer"
            >
              Cookie Policy
            </button>
            <button
              type="button"
              onClick={() => setConsentBannerOpen(true)}
              className="hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer"
            >
              Cookie Settings
            </button>
            <button
              type="button"
              onClick={() => openLegal('media')}
              className="hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer"
            >
              Media Attribution
            </button>
            <button
              type="button"
              onClick={() => openLegal('unsubscribe')}
              className="hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer"
            >
              Unsubscribe
            </button>
            <button
              type="button"
              onClick={() => openLegal('delete')}
              className="hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer"
            >
              Delete Data
            </button>
          </nav>
        </div>

        <div className="border-t border-neutral-200 dark:border-neutral-800/80 py-5">
          <div className="mx-auto max-w-6xl px-5 sm:px-8 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600 dark:text-neutral-400">
            <span>{t.footer.rights}</span>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={openAdmin}
                className="hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer"
              >
                Admin
              </button>
              <a
                href={CONTACT_INFO.website}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-neutral-950 dark:hover:text-white transition-colors"
              >
                wearemusicbox.com
              </a>
            </div>
          </div>
        </div>
      </footer>

      <WhatsAppFloat
        content={
          language === 'en'
            ? { ...t.whatsapp, presetMessage: siteConfig.contact.whatsappPreset }
            : t.whatsapp
        }
      />

      <PaymentModal
        open={paymentOpen}
        initialAmountUsd={paymentAmount}
        content={t.payment}
        onOpenLegal={openLegal}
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
        onOpenLegal={openLegal}
        onClose={() => setStoreModalOpen(false)}
      />

      <CookieConsentBanner
        open={consentBannerOpen}
        initialPreferences={cookieConsent}
        onSave={handleSaveConsent}
        onOpenCookiePolicy={() => openLegal('cookies')}
        onClose={cookieConsent ? () => setConsentBannerOpen(false) : undefined}
      />

      <LegalModal
        open={legalOpen}
        initialTab={legalTab}
        contact={{
          company: CONTACT_INFO.company,
          address: siteConfig.contact.address,
          phoneDisplay: siteConfig.contact.phoneDisplay,
          email: siteConfig.contact.email,
          website: CONTACT_INFO.website,
        }}
        onClose={() => setLegalOpen(false)}
        onBrowserDataCleared={handleBrowserDataCleared}
      />
    </div>
  );
}
