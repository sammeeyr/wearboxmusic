# Master Build Prompt — Editorial Service, Events, Store & CMS Platform

Build a complete, production-grade, responsive web application for **[BRAND_NAME]** ([NICHE_CATEGORY], e.g., luxury catering, fitness coaching, interior design, photography studio, wellness clinic, agency, consulting, trades, etc.) with a refined editorial aesthetic, full Firebase Firestore CMS, animated auto-hide Admin panel, media optimization studio, tracking pixel manager, and built-in 20-point legal & privacy compliance.

---

## 1. Niche & Brand Placeholders (Replace before building)

- **Brand Name:** `[BRAND_NAME]`
- **Tagline:** `[SHORT_TAGLINE]`
- **Domain / Website:** `[WEBSITE_URL]`
- **Niche / Industry:** `[NICHE_DESCRIPTION]`
- **Founder Name & Title:** `[FOUNDER_NAME]`, `[FOUNDER_TITLE]`
- **Founder Website / Social:** `[FOUNDER_URL]`, `[FOUNDER_INSTAGRAM_URL]`
- **Signature Media / Series / Show:** `[SERIES_TITLE]` (`@[SERIES_HANDLE]`, YouTube: `[SERIES_YOUTUBE_URL]`, Instagram: `[SERIES_INSTAGRAM_URL]`)
- **Primary Business Email:** `[PRIMARY_EMAIL]`
- **Secondary / Support Email:** `[SECONDARY_EMAIL]`
- **Phone (Display / Raw):** `[PHONE_DISPLAY]` / `[PHONE_E164]`
- **WhatsApp Number & Preset Message:** `[WHATSAPP_E164]` / `[WHATSAPP_PRESET_MESSAGE]`
- **Street Address / City / State / Country:** `[STREET_ADDRESS]`, `[CITY]`, `[STATE_OR_REGION]`, `[COUNTRY]`
- **Service Area:** `[AREA_SERVED_CSV]` (e.g., Tri-State Area, Global Remote, Greater London)
- **Price Range (Schema):** `[PRICE_RANGE]` (e.g., `$$$`)
- **Admin Owner Email (Verified Google Sign-In):** `[ADMIN_EMAIL]`
- **Storage Key Prefix:** `[PREFIX]` (e.g., `mbp`)
- **Brand Colors:**
  - Light canvas: `[LIGHT_BG_HEX]` (default `#F7F7F5`), Light alt surface: `#F2F2EE`, Light text: `#111110`
  - Dark canvas: `[DARK_BG_HEX]` (default `#0C0C0E`), Dark surface: `#101013` / `#141419`, Dark text: `#F4F4F2`
  - Primary Accent: `[ACCENT_HEX]` (default Amber `#F59E0B` / `amber-500`)
- **Supported Languages:** `[LANGUAGES]` (default: EN, ES, FR, PT — localized UI chrome with `[PREFIX]_lang` persistence)
- **Flagship Product / Store Offer:** `[PRODUCT_TITLE]` with variants: `[VARIANT_1_NAME / $PRICE]`, `[VARIANT_2_NAME / $PRICE]`, `[VARIANT_3_NAME / $PRICE]`
- **Core Services (4–6 pillars):** `[SERVICE_1]` .. `[SERVICE_N]` (each with title, summary, deliverables list, image, and booking deposit USD amount)
- **Hero 4-Column Fact Strip:**
  1. `[STAT_1_VALUE]` / `[STAT_1_LABEL]`
  2. `[STAT_2_VALUE]` / `[STAT_2_LABEL]`
  3. `[STAT_3_VALUE]` / `[STAT_3_LABEL]`
  4. `[STAT_4_VALUE]` / `[STAT_4_LABEL]`
- **Upcoming / Featured Events:** `[EVENT_LIST]` (title, date, location, category, ticket/deposit CTA, image)
- **Featured Gear / Tools / Methodology List:** `[CAPABILITIES_OR_GEAR_LIST]`
- **Past Clients / Partners:** `[CLIENT_NAMES_AND_LOGOS]`
- **Shipping Rule (Store):** `[SHIPPING_FEE_UNDER_THRESHOLD]` (default: `$7.50 USD under $100 USD, free at $100+ USD`)
- **Refund Policy Window:** `[DEPOSIT_REFUND_DAYS]` (default: `14+ days before event = full refund/transfer`; print returns `30 days`; digital non-refundable after access)

---

## 2. Tech Stack & Visual System

- **Stack:** React 19, Vite, TypeScript, Tailwind CSS v4 (`@import "tailwindcss";` + `@custom-variant dark (&:where(.dark, .dark *));`), `lucide-react`, Firebase v13 (Firestore + Google Auth).
- **Typography:** Load Google Fonts `Archivo` (`--font-display`), `IBM Plex Sans` (`--font-sans`), and `IBM Plex Mono` (`--font-mono`). Use `tabular-nums` for metrics, prices, and phone numbers; `text-wrap: balance` on headings. Minimum font size `12px` (`text-xs`).
- **Dark/Light Mode:** Default to dark mode (`document.documentElement.classList.toggle('dark')`), persisted in `localStorage` under `[PREFIX]_theme`. Sync all surfaces cleanly with WCAG AA contrast (`text-neutral-600`+ on light surfaces, `text-neutral-300`/`400` on dark surfaces).
- **Motion & Transitions:**
  - `scroll-behavior: smooth` (disabled under `prefers-reduced-motion: reduce`).
  - Top **ScrollProgressBar** indicating page scroll depth.
  - Staggered hero entrance (`.hero-in-1`, `.hero-in-2`, `.hero-in-3`, `.hero-image-in`).
  - **Page wrapper** `.page-fade-in` using `animation-fill-mode: backwards` (never leave a residual `transform` on ancestors of `position: fixed` modals).
  - **Scroll-triggered section reveals** via `IntersectionObserver` (`.reveal-section` -> `.reveal-section.is-visible` setting `transform: none; will-change: auto;` so portaled/fixed children never clip).
  - **Hero GIF-style cinematic loop** (`mbpHeroKenBurns` + screen-blended `mbpHeroStageSheen` + subtle film grain + subtle scroll parallax).
  - Hover lift (`.card-hover-lift`), backdrop fade (`.modal-backdrop-in`), modal zoom-rise (`.modal-panel-in`), and dropdown drawer slide (`.drawer-down-in`).

---

## 3. Public Site Architecture & Section Order

1. **Skip-to-Content Link & Sticky Header (`Header.tsx`):**
   - Visually hidden `Skip to main content` link visible on keyboard focus (`#main-content`).
   - Brand logo left, single-row navigation (`Home`, `Services`, `Events`, `Store`, `[SERIES_TITLE]`, `Gear/Method`, `About`, `Contact`) with `IntersectionObserver` scroll-spy underline indicator, primary `Book / Deposit` CTA button, and responsive mobile drawer.
2. **Hero Section (`#home` + `HeroMediaStage.tsx`):**
   - Full-bleed split grid (`lg:grid-cols-12`): semantic headline, kicker, subheadline, primary & secondary CTAs, compact dark/light toggle and language selector on left; cinematic animated **HeroMediaStage** on right supporting `loop` (crossfading GIF-like image slideshow), single `image`, `video` (MP4/WebM muted autoplay + tap-to-unmute), or `embed` (YouTube/Vimeo/iframe), with configurable zoom, crop focal point (`objectPosition`), contrast, brightness, saturation, speed, fit, and presets.
   - 4-column full-width fact strip anchored beneath the hero.
3. **Services Showcase (`#services`, `ServiceShowcase.tsx`):**
   - Structured cards/rows for each core service with image (`loading="lazy" decoding="async"`), deliverables, starting deposit amount, and `Reserve Deposit` CTA that opens `PaymentModal` prefilled with that service's deposit.
4. **Events Page / Section (`#events`, `EventsSection.tsx`):**
   - Filterable/featured upcoming and past events with date, venue, photo, description, and booking/RSVP trigger.
5. **Flagship Store (`#store`, `StoreSection.tsx` + `StoreCheckoutModal.tsx`):**
   - Featured product/guide/package showcase with variant selector, quantity control, currency switcher (`USD`, `EUR`, `GBP`, `CAD`, `NGN`, etc. — clearly marked as approximate reference estimates with USD final billing), persistent cart (`[PREFIX]_cart`), **Add to Cart**, **Buy Now**, and slide-over/modal checkout (`StoreCheckoutModal` — portaled to `document.body`).
6. **Capabilities / Gear & About (`#gear`, `#about`, `GearAndAbout.tsx`):**
   - Concise operational specifications/equipment/methodology matrix paired with company overview and booking CTA.
7. **Founder Section (`FounderSection.tsx`):**
   - Editorial portrait (`loading="lazy"`), founder bio, credentials, and external website/social links.
8. **Signature Series / Media Hub (`#series`, `SeriesSection.tsx`):**
   - Spotlight band for `[SERIES_TITLE]` (`@[SERIES_HANDLE]`) with artwork/thumbnail, summary, and direct YouTube/Instagram links.
9. **Real Media Gallery, Video Reels & Clients (`RealMediaGallery.tsx`):**
   - Responsive photo gallery with category/lightbox viewer.
   - Vertical **Reels / Video Highlights** strip supporting local MP4/WebM videos (with auto-extracted poster frame, muted-autoplay fallback, tap-to-unmute) and YouTube/Vimeo embeds.
   - **Critical Modal Rule:** Render lightbox and video reel player via `createPortal(..., document.body)` with `Escape` key closing, body scroll lock, and clean play/pause/mute/close controls so players are never clipped by transformed sections.
   - Client/Partner logos grid with `alt` text and light-background logo badge option.
10. **Contact Section (`#contact`, `ContactSection.tsx`):**
    - Verified business contact details (company name, street address, click-to-call phone, primary/secondary email, Instagram, WhatsApp link).
    - Validated inquiry form (name, email, service dropdown, message) writing to Firestore `inquiries` collection with `status: 'new'` and `serverTimestamp()`.
    - Includes required unchecked **Privacy Policy + 18+/parental permission** checkbox and optional unchecked **Email updates opt-in** checkbox (append opt-in choice to message only when checked).
11. **Editorial Footer & Floating WhatsApp (`WhatsAppFloat.tsx`):**
    - Brand logo, tagline, theme & language controls, navigation links, complete business details (`[BRAND_NAME]`, address, phone, emails, social).
    - Dedicated **Legal & Privacy** link bar: `Privacy Policy`, `Terms of Service`, `Refund Policy`, `Cookie Policy`, `Cookie Settings`, `Media Attribution`, `Unsubscribe`, `Delete Data`.
    - Bottom bar with copyright, discreet `Admin` trigger (`#admin` hash route), and domain link.
    - Floating WhatsApp button that logs consent-gated `whatsapp_click` analytics when clicked.
12. **Booking Deposit Modal (`PaymentModal.tsx`):**
    - Portaled modal allowing clients to select deposit amount, currency preview, name, email, and event date, storing a `hold` record in Firestore `bookings`. Clearly labeled **Demo Mode** (no real card numbers, expiry dates, or CVC inputs collected), zero hidden fees disclosure, deposit credited toward final invoice, and required unchecked **Terms + Refund Policy + 18+/guardian permission** checkbox.

---

## 4. Full Admin Panel (`#admin`, `AdminPanel.tsx`)

- **Authentication:** Google Sign-In via Firebase Auth restricted to verified email `[ADMIN_EMAIL]` or UIDs listed in Firestore `admins/{uid}`.
- **Animated Auto-Hide Sidebar:** Starts collapsed (`Tap to Reveal` menu trigger), slides smoothly over/beside content with CSS transitions, auto-hides after brief inactivity (cancels timer on hover/interaction), and includes an explicit close button on mobile/desktop.
- **Navigation Tabs (12 modules):**
  1. `Overview` — KPI summary + **AnalyticsKanbanBoard** (draggable/configurable KPI columns persisted in `[PREFIX]_admin_kpi_kanban_v1`) + live site health & load speed probe.
  2. `Hero & Stats` — Edit hero copy, 4-column stat strip, and **HeroMediaEditor** (upload/embed image, loop slides, MP4/WebM video, YouTube/Vimeo; interactive drag-to-crop, zoom, contrast, brightness, saturation, speed, fit, and presets).
  3. `Services` — CRUD service pillars with deposit pricing, deliverables, and tap-to-upload images.
  4. `Events & Reels` (`EventsReelsAdminPage.tsx`) — CRUD events and video reels (direct video + poster upload with auto-poster frame extraction or embed URL).
  5. `Store` — CRUD product title, description, cover/flyer images, and pricing variants.
  6. `Founder` — Edit portrait, bio, title, and social links.
  7. `[SERIES_TITLE]` — Edit series heading, body, thumbnail, and social URLs.
  8. `Gallery & Clients` — CRUD gallery photos (`objectFit`, `lightBg` optional fields omitted if undefined) and partner logos.
  9. `Contact & SEO` — Edit business contact info, WhatsApp preset, `<title>`, meta description, keywords, OG image, areaServed, priceRange, and FAQ items (powers dynamic JSON-LD `LocalBusiness`, `Product`/`Book`, `WebPage`, and `FAQPage` schema).
  10. `Pixels & Tracking` (`PixelsSettingsPage.tsx`) — Configure & validate IDs for GA4, GTM, Google Ads, Meta Pixel, TikTok Pixel, LinkedIn Insight Tag, and site verification meta tags.
  11. `Inquiries` — View, filter, update status (`new` / `contacted` / `booked` / `archived`), or delete inquiries (also surfaces `Data Deletion Request` and `Email Unsubscribe Request` submissions).
  12. `Orders & Deposits` — Manage `orders` (`pending` / `confirmed` / `fulfilled` / `cancelled`) and `bookings` (`hold` / `confirmed` / `completed` / `cancelled`).
- **Reusable `MediaUploadField.tsx`:** Tap directly on any image/video preview across all Admin tabs to upload or paste an embed URL. Auto-compresses uploaded images client-side (Canvas resize + WebP/JPEG compression), extracts video poster frames, displays live **KB size indicator** (warn/cap under `940 KB` for Firestore document safety), and blocks publishing temporary `blob:` URLs.
- **Publish Safety:** Recursively `stripUndefined()` before writing `siteContent/main` to Firestore so `setDoc()` never throws on `undefined` optional fields.

---

## 5. Recommended File Structure

```text
src/
  App.tsx
  index.css
  main.tsx
  data/
    content.ts
  lib/
    analytics.ts
    consent.ts
    firebase.ts
    heroMedia.ts
    siteConfig.ts
    trackingPixels.ts
  components/
    AdminPanel.tsx
    AnalyticsKanbanBoard.tsx
    ContactSection.tsx
    CookieConsentBanner.tsx
    ErrorBoundary.tsx
    EventsReelsAdminPage.tsx
    EventsSection.tsx
    FounderSection.tsx
    GearAndAbout.tsx
    Header.tsx
    HeroMediaEditor.tsx
    HeroMediaStage.tsx
    LegalModal.tsx
    MediaUploadField.tsx
    PaymentModal.tsx
    PixelsSettingsPage.tsx
    RealMediaGallery.tsx
    ScrollProgressBar.tsx
    SeriesSection.tsx
    ServiceShowcase.tsx
    StoreCheckoutModal.tsx
    StoreSection.tsx
    WhatsAppFloat.tsx
firestore.rules
index.html
```

---

## 6. Firebase & Firestore Architecture

- **Resilient Initialization (`src/lib/firebase.ts`):**
  Use `initializeFirestore(app, { experimentalAutoDetectLongPolling: true, ignoreUndefinedProperties: true }, databaseId)` to avoid `[code=unavailable]` WebChannel connection drops inside proxies/iframes.
- **Graceful Fallback:** Public site renders bundled `DEFAULT_SITE_CONFIG` immediately and hydrates silently from `siteContent/main` when reachable.
- **Security Rules (`firestore.rules`):**
  - Default deny all (`allow read, write: if false`).
  - `siteContent/{docId}`: public `get` only (no `list`); admin-only `create`/`update`/`delete` requiring `updatedAt == request.time` and `updatedBy == request.auth.uid`.
  - `inquiries/{id}`, `orders/{id}`, `bookings/{id}`: public schema-validated `create` only (strict `hasOnly` field allowlist, regex email check, `status` pinned to initial value `'new'`/`'pending'`/`'hold'`, `createdAt == request.time`, note: access `data['service']` with bracket notation in rules v2); admin-only `get`, `list`, `delete`, and `update` restricted to `['status', 'updatedAt']`.
  - `analyticsEvents/{id}`: public schema-validated `create` only (`type in ['visit', 'whatsapp_click', 'service_view']`, `device in ['mobile', 'desktop']`); admin-only `get`, `list`, `delete`; no `update`.
  - `admins/{uid}`: admin-only `get`, `list`, `create`, `delete`; no `update`.

---

## 7. Strict 20-Point Legal & Privacy Compliance

1. **Privacy Policy** (`LegalModal.tsx` tab) — Explains minimum data collected, Firestore storage, non-sale of data, retention, and rights.
2. **Terms of Service** — Honest prototype/demo checkout notice, eligibility, pricing transparency, IP ownership.
3. **Refund & Cancellation Policy** — Clear deposit cancellation window, print/digital return rules, and shipping costs.
4. **Cookie & Local Storage Policy** — Audited table of exact storage keys (`[PREFIX]_theme`, `[PREFIX]_lang`, `[PREFIX]_cart`, `[PREFIX]_cookie_consent_v1`) and optional SDKs.
5. **Cookie Consent Banner** (`CookieConsentBanner.tsx`) — Equal-weight **Reject Optional** and **Accept All** buttons, expandable **Customize** toggles (Analytics & Marketing start unchecked), Essential always on, re-openable via footer `Cookie Settings`.
6. **Form Consents** — Required unchecked checkboxes on Contact, Store Checkout, and Deposit forms linking directly to the matching legal tabs.
7. **Data Minimization** — Collect only fields needed to fulfill the inquiry/order/booking; never store raw credit card numbers, expiry dates, or CVC codes in demo mode.
8. **Third-Party SDK Audit** (`trackingPixels.ts` + `analytics.ts`) — Strictly gate GA4/GTM behind `consent.analytics`, ad pixels (Google Ads, Meta, TikTok, LinkedIn) behind `consent.marketing`, Firestore telemetry behind `hasAnalyticsConsent()`, enable `anonymize_ip: true` on GA4, and honor browser **Do Not Track**.
9. **No Dark Patterns** — Equal button prominence for accept/reject, no pre-checked marketing boxes, easy close/re-open.
10. **No Hidden Fees** — Display shipping rates, tax/billing currency notices, and deposit-credit rules before submit.
11. **No Fake Reviews** — Do not fabricate testimonials, ratings, or star badges.
12. **No Unsupported Claims** — Avoid unverified guarantees (`#1`, `100%`, `guaranteed`, `risk-free`).
13. **Alt Text Everywhere** — Meaningful `alt` attribute on every `<img>` tag.
14. **Color Contrast** — Meet WCAG AA across both light and dark modes (avoid faint `text-neutral-400`/`500` on white/light surfaces).
15. **Keyboard Navigation** — Visible `:focus-visible` amber outline ring, `Skip to main content` link, `Escape` closes all modals, logical heading hierarchy, `aria-label` on icon buttons.
16. **Business Details** — Full legal name, street address, phone, email, and website in footer and legal modals.
17. **Age Consent for Kids (COPPA)** — Explicitly require 18+ or parent/guardian permission inside Privacy Policy, Terms, and form consent checkboxes.
18. **Unsubscribe Flow** — Dedicated `Unsubscribe` tab logging `'Email Unsubscribe Request'` to Firestore `inquiries` plus `mailto:` fallback.
19. **Media Licensing / Attribution** — Dedicated `Media Attribution` tab confirming owned/partner assets and takedown contact; no unlicensed stock photos.
20. **Data Deletion Option** — Dedicated `Delete Data` tab with one-click **Clear Browser Data** (wipes all `[PREFIX]_*` `localStorage`/`sessionStorage` keys and resets UI state) plus Firestore deletion request form (`'Data Deletion Request'`) and `mailto:` fallback.

---

## 8. Build & Quality Checklist

- Update `index.html` `<title>`, `<meta name="description">`, OpenGraph tags, Twitter cards, and JSON-LD placeholder container `#mbp-jsonld`.
- Wrap app root in `ErrorBoundary.tsx`.
- Never use `window.alert` or `window.open` (use inline UI notices/modals and `<a target="_blank" rel="noopener noreferrer">`).
- Sync `siteConfig` cleanly so every public section works offline from defaults and updates live after Admin publish.
- Verify with TypeScript (`tsc --noEmit`) and production build (`npm run build`) with zero errors.
