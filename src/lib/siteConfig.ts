import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  BOOK_PRODUCT,
  BOOK_VARIANTS,
  CLIENT_LOGOS,
  CONTACT_INFO,
  CONTENT,
  FOUNDER_PROFILE,
  GALLERY_ITEMS,
  MEDIA_ASSETS,
} from '../data/content';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  DEFAULT_HERO_MEDIA,
  HeroMediaSettings,
  normalizeHeroMedia,
} from './heroMedia';

export interface SiteHeroConfig {
  kicker: string;
  headline: string;
  subheadline: string;
  primaryCta: string;
  secondaryCta: string;
  image: string;
  imageAlt: string;
  media?: HeroMediaSettings;
}

export interface SiteStatsConfig {
  yearsLabel: string;
  yearsSub: string;
  pillarsLabel: string;
  pillarsSub: string;
  brandsLabel: string;
  brandsSub: string;
  locationLabel: string;
  locationSub: string;
}

export interface SiteServiceItem {
  id: string;
  title: string;
  description: string;
  highlights: string[];
  ctaLabel: string;
  depositUsd: number;
  image: string;
  imageAlt: string;
}

export interface SiteStoreVariant {
  id: string;
  name: string;
  priceUsd: number;
  note: string;
}

export interface SiteStoreConfig {
  title: string;
  subtitle: string;
  shortIntro: string;
  description: string;
  quote: string;
  coverImage: string;
  coverAlt: string;
  flyerImage: string;
  flyerAlt: string;
  variants: SiteStoreVariant[];
  topics: string[];
}

export interface SiteFounderConfig {
  name: string;
  handle: string;
  bioLine: string;
  posts: string;
  followers: string;
  following: string;
  phoneDisplay: string;
  phoneRaw: string;
  email: string;
  instagramUrl: string;
  websiteUrl: string;
  portrait: string;
  portraitAlt: string;
  credits: { title: string; role: string }[];
}

export interface SiteSeriesConfig {
  heading: string;
  lead: string;
  body: string;
  episode1Label: string;
  episode1Title: string;
  episode2Label: string;
  episode2Title: string;
  youtubeUrl: string;
  instagramUrl: string;
  thumbnail: string;
  thumbnailAlt: string;
  cardCaption: string;
  cardSub: string;
}

export interface SiteGalleryItem {
  src: string;
  title: string;
  category: string;
  alt: string;
  objectFit?: 'cover' | 'contain';
  lightBg?: boolean;
}

export interface SiteClientItem {
  name: string;
  src: string;
}

export interface SiteContactConfig {
  address: string;
  phoneDisplay: string;
  phoneRaw: string;
  email: string;
  secondaryEmail: string;
  instagramHandle: string;
  instagramUrl: string;
  whatsappPreset: string;
}

export interface SiteFaqItem {
  question: string;
  answer: string;
}

export interface SiteSeoConfig {
  title: string;
  description: string;
  keywords: string;
  ogImage: string;
  areaServed: string;
  priceRange: string;
  faqs: SiteFaqItem[];
}

export interface SiteSearchMetrics {
  impressions: number;
  clicks: number;
  avgPosition: string;
  period: string;
  updatedAt: string;
}

export interface SiteTrackingEvents {
  pageView: boolean;
  lead: boolean;
  whatsappClick: boolean;
  addToCart: boolean;
  purchase: boolean;
  depositHold: boolean;
}

export interface SiteTrackingConfig {
  enabled: boolean;
  respectDoNotTrack: boolean;
  debugMode: boolean;
  ga4Id: string;
  gtmId: string;
  googleAdsId: string;
  googleAdsLeadLabel: string;
  metaPixelId: string;
  tiktokPixelId: string;
  linkedinPartnerId: string;
  googleSiteVerification: string;
  metaDomainVerification: string;
  events: SiteTrackingEvents;
}

export interface SiteReelItem {
  id: string;
  title: string;
  caption: string;
  duration: string;
  videoUrl: string;
  posterUrl: string;
  alt: string;
  ctaLabel?: string;
  ctaUrl?: string;
}

export interface SiteEventItem {
  id: string;
  title: string;
  dateLabel: string;
  location: string;
  category: string;
  status: 'upcoming' | 'ongoing' | 'past';
  description: string;
  image: string;
  imageAlt: string;
  ctaLabel: string;
  ctaUrl: string;
}

export interface SiteSectionVisibility {
  hero: boolean;
  services: boolean;
  events: boolean;
  store: boolean;
  gear: boolean;
  about: boolean;
  founder: boolean;
  series: boolean;
  gallery: boolean;
  reels: boolean;
  clients: boolean;
  contact: boolean;
  whatsapp: boolean;
}

export interface SiteGearBrand {
  name: string;
  category: string;
  detail: string;
  application: string;
}

export interface SiteGearConfig {
  kicker: string;
  heading: string;
  description: string;
  spotlightTitle: string;
  spotlightBody: string;
  spotlightCta: string;
  image: string;
  imageAlt: string;
  brands: SiteGearBrand[];
}

export interface SiteAboutConfig {
  kicker: string;
  heading: string;
  body1: string;
  body2: string;
  quoteLine: string;
  sectorsTitle: string;
  sectors: string[];
  reserveCta: string;
}

export interface SiteConfig {
  hero: SiteHeroConfig;
  stats: SiteStatsConfig;
  services: SiteServiceItem[];
  store: SiteStoreConfig;
  gear?: SiteGearConfig;
  about?: SiteAboutConfig;
  founder: SiteFounderConfig;
  series: SiteSeriesConfig;
  gallery: SiteGalleryItem[];
  reels?: SiteReelItem[];
  events?: SiteEventItem[];
  clients: SiteClientItem[];
  contact: SiteContactConfig;
  seo: SiteSeoConfig;
  sections?: SiteSectionVisibility;
  searchMetrics?: SiteSearchMetrics;
  tracking?: SiteTrackingConfig;
}

export interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  service: string;
  message: string;
  status: 'new' | 'contacted' | 'booked' | 'archived';
  createdAt?: Timestamp;
}

export interface OrderRecord {
  id: string;
  orderId: string;
  fullName: string;
  email: string;
  address: string;
  city?: string;
  country?: string;
  currency: string;
  totalUsd: number;
  paymentMethod: string;
  itemSummary: string;
  status: 'pending' | 'confirmed' | 'fulfilled' | 'cancelled';
  createdAt?: Timestamp;
}

export interface BookingRecord {
  id: string;
  reference: string;
  clientName: string;
  clientEmail: string;
  eventDate?: string;
  currency: string;
  amountUsd: number;
  paymentMethod: string;
  status: 'hold' | 'confirmed' | 'completed' | 'cancelled';
  createdAt?: Timestamp;
}

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  hero: {
    kicker: CONTENT.en.hero.kicker,
    headline: CONTENT.en.hero.headline,
    subheadline: CONTENT.en.hero.subheadline,
    primaryCta: CONTENT.en.hero.primaryCta,
    secondaryCta: CONTENT.en.hero.secondaryCta,
    image: MEDIA_ASSETS.liveCrowd,
    imageAlt:
      'MusicBox Productions outdoor sunset festival concert stage with dual glowing LED walls, amber lighting rig, and packed crowd',
    media: { ...DEFAULT_HERO_MEDIA },
  },
  stats: {
    yearsLabel: CONTENT.en.stats.yearsLabel,
    yearsSub: CONTENT.en.stats.yearsSub,
    pillarsLabel: CONTENT.en.stats.pillarsLabel,
    pillarsSub: CONTENT.en.stats.pillarsSub,
    brandsLabel: CONTENT.en.stats.brandsLabel,
    brandsSub: CONTENT.en.stats.brandsSub,
    locationLabel: CONTENT.en.stats.locationLabel,
    locationSub: CONTENT.en.stats.locationSub,
  },
  services: CONTENT.en.servicesSection.items.map((item) => ({
    id: item.id,
    title: item.title,
    description: item.description,
    highlights: [...item.highlights],
    ctaLabel: item.ctaLabel,
    depositUsd: item.depositUsd,
    image: item.image,
    imageAlt: item.imageAlt,
  })),
  store: {
    title: BOOK_PRODUCT.title,
    subtitle: 'Mixing Fundamentals for Churches, Schools & Venue Production Teams',
    shortIntro: BOOK_PRODUCT.shortIntro,
    description: BOOK_PRODUCT.description,
    quote: 'Less guessing. Better decisions. Clearer sound.',
    coverImage: BOOK_PRODUCT.coverImage,
    coverAlt:
      'The Last Audio Guide You Needed First book cover by Demar Brown — live sound mixing guide for churches, schools, and venue teams',
    flyerImage: BOOK_PRODUCT.flyerImage,
    flyerAlt:
      'Launch flyer for The Last Audio Guide You Needed First featuring author and live audio engineer Demar Brown',
    variants: BOOK_VARIANTS.map((v) => ({ ...v })),
    topics: [
      'Signal flow',
      'Microphones',
      'Mixers & routing',
      'EQ & tone shaping',
      'Dynamics & compression',
      'Effects & space',
      'Speakers & monitors',
      'Troubleshooting',
      'Room acoustics',
    ],
  },
  founder: {
    name: FOUNDER_PROFILE.name,
    handle: FOUNDER_PROFILE.handle,
    bioLine: 'Music Director & Live Audio Engineer · New Jersey',
    posts: FOUNDER_PROFILE.posts,
    followers: FOUNDER_PROFILE.followers,
    following: FOUNDER_PROFILE.following,
    phoneDisplay: FOUNDER_PROFILE.phoneDisplay,
    phoneRaw: FOUNDER_PROFILE.phoneRaw,
    email: FOUNDER_PROFILE.email,
    instagramUrl: FOUNDER_PROFILE.instagramUrl,
    websiteUrl: FOUNDER_PROFILE.websiteUrl,
    portrait: FOUNDER_PROFILE.portrait,
    portraitAlt:
      'Portrait of Demar Brown, Founder and Lead Live Audio Engineer at MusicBox Productions in Irvington, New Jersey',
    credits: FOUNDER_PROFILE.credits.map((c) => ({ ...c })),
  },
  series: {
    heading: 'Sound Guy: The Last Engineer',
    lead: 'Every event has a problem. Every problem needs a solution. And somehow, they always call the sound guy.',
    body: 'Where live production meets comedy. If you have ever worked in sound, lighting, video, church production, or live events, you already know—you cannot make this stuff up. Share Episode 1 with your crew and subscribe before Episode 2 drops.',
    episode1Label: 'Episode 1',
    episode1Title: 'Now streaming on YouTube and Instagram',
    episode2Label: 'Episode 2',
    episode2Title: 'Next behind-the-scenes episode in production',
    youtubeUrl: 'https://www.youtube.com/@SoundGuyTLE',
    instagramUrl: 'https://www.instagram.com/soundguytle/',
    thumbnail: MEDIA_ASSETS.training,
    thumbnailAlt:
      'Live digital audio mixing console representing Sound Guy: The Last Engineer (@SoundGuyTLE) comedy web series by Demar Brown',
    cardCaption: 'Episode 1',
    cardSub: 'Saving the world, one sound check at a time.',
  },
  gallery: GALLERY_ITEMS.map((item) => ({
    src: item.src,
    title: item.title,
    category: item.category,
    alt: item.alt,
    ...(item.objectFit !== undefined ? { objectFit: item.objectFit } : {}),
    ...(item.lightBg !== undefined ? { lightBg: item.lightBg } : {}),
  })),
  reels: [
    {
      id: 'reel-soundguy-teaser',
      title: 'Sound Guy: The Last Engineer',
      caption: 'Animated series teaser featuring the crew, console, and live production chaos.',
      duration: '0:05',
      videoUrl:
        '/assets/aistudio/SnapInsta.to_AQNzG-TXZRsH4Oibl7inHeqAiQLTazRAfMd2kpiqDYc8v3yZ1-bXy-J6Ic7HBjhv_qgKAv9N_t98zr1PF_o8RyDcnwJCwTrTzXMC0WI_d70555e6.mp4',
      posterUrl: '/assets/musicbox/reel_soundguy_poster.jpg',
      alt: 'Sound Guy: The Last Engineer animated teaser reel cover art',
      ctaLabel: 'Watch @SoundGuyTLE',
      ctaUrl: 'https://www.youtube.com/@SoundGuyTLE',
    },
    {
      id: 'reel-you-ask-he-answered',
      title: 'You Ask, He Answered — Trailer',
      caption: 'Every event has a problem. Full episodes of Sound Guy: The Last Engineer coming soon.',
      duration: '0:32',
      videoUrl:
        '/assets/aistudio/SnapInsta.to_AQMuqzDz3nrY2Dp81qUK_bWTsqr06qx5aW30XRYR1aJa6-SJ6f4vkYP4Y8Tu9WqrYUYBiK4eUebc4CZNwXfYSISoi2qn93ryHYuBn6s_587ee92a.mp4',
      posterUrl: '/assets/musicbox/reel_youask_poster.jpg',
      alt: 'You Ask, He Answered trailer reel for Sound Guy: The Last Engineer by Demar Brown',
      ctaLabel: 'Follow @SoundGuyTLE',
      ctaUrl: 'https://www.instagram.com/soundguytle/',
    },
  ],
  events: [
    {
      id: 'event-open-booking',
      title: 'Live Production & AV Event Booking',
      dateLabel: 'Open 2026–2027 Dates',
      location: 'Irvington, NJ · NYC & Tri-State',
      category: 'Production',
      status: 'upcoming',
      description:
        'Now booking full-service audio, stage lighting, LED video walls, backline rentals, and touring engineers for concerts, festivals, houses of worship, schools, and corporate events.',
      image: MEDIA_ASSETS.liveProduction,
      imageAlt: 'MusicBox Productions outdoor festival main stage lighting and line-array rig',
      ctaLabel: 'Request Quote',
      ctaUrl: '#contact',
    },
    {
      id: 'event-soundguy-ep1',
      title: 'Sound Guy: The Last Engineer — Episode 1',
      dateLabel: 'Now Streaming',
      location: 'YouTube & Instagram · @SoundGuyTLE',
      category: 'Series Release',
      status: 'ongoing',
      description:
        'Watch Episode 1 of the comedy web series created by Demar Brown. Episode 2 is currently in production—subscribe to catch the premiere.',
      image: '/assets/musicbox/reel_soundguy_poster.jpg',
      imageAlt: 'Sound Guy: The Last Engineer Episode 1 streaming poster',
      ctaLabel: 'Watch Episode 1',
      ctaUrl: 'https://www.youtube.com/@SoundGuyTLE',
    },
    {
      id: 'event-book-launch',
      title: 'The Last Audio Guide You Needed First',
      dateLabel: 'Available Now',
      location: 'MusicBox Store · Nationwide Shipping',
      category: 'Book Launch',
      status: 'ongoing',
      description:
        'Mixing fundamentals for church audio teams, school production departments, venue technicians, and volunteers—now shipping in print and digital editions.',
      image: BOOK_PRODUCT.flyerImage,
      imageAlt: 'The Last Audio Guide You Needed First book launch flyer by Demar Brown',
      ctaLabel: 'Order Guide',
      ctaUrl: '#store',
    },
  ],
  clients: CLIENT_LOGOS.map((c) => ({ name: c.name, src: c.src })),
  contact: {
    address: CONTACT_INFO.address,
    phoneDisplay: CONTACT_INFO.phoneDisplay,
    phoneRaw: CONTACT_INFO.phoneRaw,
    email: CONTACT_INFO.email,
    secondaryEmail: 'madtrackz@yahoo.com',
    instagramHandle: '@demarkeyz',
    instagramUrl: 'https://www.instagram.com/demarkeyz',
    whatsappPreset: CONTENT.en.whatsapp.presetMessage,
  },
  seo: {
    title: 'MusicBox Productions — Live Event Production & AV Installations NJ',
    description:
      'Full-service live sound, lighting, LED video walls, church AV installations, and audio team training in Irvington, NJ & NYC. Request a custom quote today.',
    keywords:
      'live event production NJ, audio visual company New Jersey, church AV installation NJ, festival sound system rental Newark, corporate AV production NYC, RCF line array rental, live audio engineer Demar Brown, SoundGuyTLE, backline rental New Jersey',
    ogImage: '/assets/musicbox/home_featured.jpg',
    areaServed: 'New Jersey, New York City, Tri-State Area',
    priceRange: '$$$',
    faqs: [
      {
        question: 'What live production services does MusicBox Productions provide?',
        answer:
          'MusicBox Productions provides full-service live audio, stage lighting, LED video walls, permanent AV system installations, backline rentals, and hands-on technical training for concerts, festivals, houses of worship, schools, and corporate events.',
      },
      {
        question: 'Where is MusicBox Productions located and what areas do you serve?',
        answer:
          'Headquartered at 470 Grove Street in Irvington, New Jersey, MusicBox Productions serves Newark, Northern and Central New Jersey, New York City, and the wider Tri-State region.',
      },
      {
        question: 'Which professional audio brands does MusicBox Productions install and rent?',
        answer:
          'We design, rent, and integrate rider-friendly touring systems from RCF, Shure, Yamaha, and Allen & Heath, including line arrays, digital mixing consoles, wireless microphones, and installed DSP.',
      },
      {
        question: 'How do I request a custom quote or book MusicBox Productions?',
        answer:
          'You can request a custom quote through the contact form, message us directly on WhatsApp at (973) 885-2574, email Tech@wearboxmusic.com, or place a refundable date hold deposit directly on the website.',
      },
      {
        question: 'What is Sound Guy: The Last Engineer (@SoundGuyTLE)?',
        answer:
          'Sound Guy: The Last Engineer is a comedy web series created by MusicBox Productions founder Demar Brown that highlights real behind-the-scenes moments in live audio, church production, and touring.',
      },
    ],
  },
  searchMetrics: {
    impressions: 0,
    clicks: 0,
    avgPosition: '',
    period: 'Last 28 days',
    updatedAt: '',
  },
  tracking: {
    enabled: false,
    respectDoNotTrack: true,
    debugMode: false,
    ga4Id: '',
    gtmId: '',
    googleAdsId: '',
    googleAdsLeadLabel: '',
    metaPixelId: '',
    tiktokPixelId: '',
    linkedinPartnerId: '',
    googleSiteVerification: '',
    metaDomainVerification: '',
    events: {
      pageView: true,
      lead: true,
      whatsappClick: true,
      addToCart: true,
      purchase: true,
      depositHold: true,
    },
  },
  gear: {
    kicker: CONTENT.en.gearSection.kicker,
    heading: CONTENT.en.gearSection.heading,
    description: CONTENT.en.gearSection.description,
    spotlightTitle: CONTENT.en.gearSection.spotlightTitle,
    spotlightBody: CONTENT.en.gearSection.spotlightBody,
    spotlightCta: CONTENT.en.gearSection.spotlightCta,
    image: MEDIA_ASSETS.gear,
    imageAlt: 'Midas PRO9 digital live audio console from MusicBox Productions',
    brands: CONTENT.en.gearSection.brands.map((b) => ({ ...b })),
  },
  about: {
    kicker: CONTENT.en.aboutSection.kicker,
    heading: CONTENT.en.aboutSection.heading,
    body1: CONTENT.en.aboutSection.body1,
    body2: CONTENT.en.aboutSection.body2,
    quoteLine: CONTENT.en.aboutSection.quoteLine,
    sectorsTitle: CONTENT.en.aboutSection.sectorsTitle,
    sectors: [...CONTENT.en.aboutSection.sectors],
    reserveCta: CONTENT.en.aboutSection.reserveCta,
  },
  sections: {
    hero: true,
    services: true,
    events: true,
    store: true,
    gear: true,
    about: true,
    founder: true,
    series: true,
    gallery: true,
    reels: true,
    clients: true,
    contact: true,
    whatsapp: true,
  },
};

function makeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`;
}

function fixLegacyDomain<T>(value: T): T {
  if (typeof value === 'string') {
    return value.replace(/wear(?:e)?musicbox\.com/gi, 'wearboxmusic.com') as unknown as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => fixLegacyDomain(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = fixLegacyDomain(v);
    }
    return out as T;
  }
  return value;
}

export async function loadPublishedSiteConfig(): Promise<SiteConfig | null> {
  const path = 'siteContent';
  try {
    const snap = await getDoc(doc(db, path, 'main'));
    if (!snap.exists()) return null;
    const data = fixLegacyDomain(snap.data() as Partial<SiteConfig>);
    return {
      hero: {
        ...DEFAULT_SITE_CONFIG.hero,
        ...data.hero,
        media: normalizeHeroMedia(data.hero?.media),
      },
      stats: { ...DEFAULT_SITE_CONFIG.stats, ...data.stats },
      services:
        Array.isArray(data.services) && data.services.length > 0
          ? data.services
          : DEFAULT_SITE_CONFIG.services,
      store: { ...DEFAULT_SITE_CONFIG.store, ...data.store },
      gear: {
        ...DEFAULT_SITE_CONFIG.gear!,
        ...(data.gear ?? {}),
        brands:
          Array.isArray(data.gear?.brands) && data.gear.brands.length > 0
            ? data.gear.brands
            : DEFAULT_SITE_CONFIG.gear!.brands,
      },
      about: {
        ...DEFAULT_SITE_CONFIG.about!,
        ...(data.about ?? {}),
        sectors:
          Array.isArray(data.about?.sectors) && data.about.sectors.length > 0
            ? data.about.sectors
            : DEFAULT_SITE_CONFIG.about!.sectors,
      },
      founder: { ...DEFAULT_SITE_CONFIG.founder, ...data.founder },
      series: { ...DEFAULT_SITE_CONFIG.series, ...data.series },
      gallery:
        Array.isArray(data.gallery) && data.gallery.length > 0
          ? data.gallery
          : DEFAULT_SITE_CONFIG.gallery,
      reels:
        Array.isArray(data.reels) && data.reels.length > 0
          ? data.reels
          : DEFAULT_SITE_CONFIG.reels,
      events:
        Array.isArray(data.events) && data.events.length > 0
          ? data.events
          : DEFAULT_SITE_CONFIG.events,
      clients:
        Array.isArray(data.clients) && data.clients.length > 0
          ? data.clients
          : DEFAULT_SITE_CONFIG.clients,
      contact: { ...DEFAULT_SITE_CONFIG.contact, ...data.contact },
      seo: { ...DEFAULT_SITE_CONFIG.seo, ...data.seo },
      sections: {
        ...DEFAULT_SITE_CONFIG.sections!,
        ...(data.sections ?? {}),
      },
      searchMetrics: {
        ...DEFAULT_SITE_CONFIG.searchMetrics!,
        ...(data.searchMetrics ?? {}),
      },
      tracking: {
        ...DEFAULT_SITE_CONFIG.tracking!,
        ...(data.tracking ?? {}),
        events: {
          ...DEFAULT_SITE_CONFIG.tracking!.events,
          ...(data.tracking?.events ?? {}),
        },
      },
    };
  } catch (error) {
    console.warn('Using bundled default site config:', error);
    return null;
  }
}

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((entry) => entry !== undefined)
      .map((entry) => stripUndefined(entry)) as unknown as T;
  }
  if (value !== null && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (val !== undefined) {
        out[key] = stripUndefined(val);
      }
    }
    return out as T;
  }
  return value;
}

export async function saveSiteConfig(config: SiteConfig, adminUid: string): Promise<void> {
  const path = 'siteContent';
  try {
    const payload = stripUndefined({
      hero: {
        ...config.hero,
        media: normalizeHeroMedia(config.hero?.media),
      },
      stats: config.stats,
      services: config.services,
      store: config.store,
      gear: config.gear ?? DEFAULT_SITE_CONFIG.gear,
      about: config.about ?? DEFAULT_SITE_CONFIG.about,
      founder: config.founder,
      series: config.series,
      gallery: config.gallery,
      reels: config.reels ?? DEFAULT_SITE_CONFIG.reels ?? [],
      events: config.events ?? DEFAULT_SITE_CONFIG.events ?? [],
      clients: config.clients,
      contact: config.contact,
      seo: config.seo,
      sections: config.sections ?? DEFAULT_SITE_CONFIG.sections,
      searchMetrics: config.searchMetrics ?? DEFAULT_SITE_CONFIG.searchMetrics,
      tracking: config.tracking ?? DEFAULT_SITE_CONFIG.tracking,
    });
    await setDoc(doc(db, path, 'main'), {
      ...payload,
      updatedAt: serverTimestamp(),
      updatedBy: adminUid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${path}/main`);
  }
}

export async function submitInquiry(payload: {
  name: string;
  email: string;
  service: string;
  message: string;
}): Promise<void> {
  const id = makeId('inq');
  const path = 'inquiries';
  const name = payload.name.trim().slice(0, 120);
  const email = payload.email.trim().slice(0, 160);
  const service = payload.service.trim().slice(0, 120);
  const message = payload.message.trim().slice(0, 2000);
  if (!name || !service || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Please fill in all required fields with a valid email address.');
  }
  try {
    await setDoc(doc(db, path, id), {
      name,
      email,
      service,
      message,
      status: 'new',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${id}`);
  }
}

export async function submitOrder(payload: {
  orderId: string;
  fullName: string;
  email: string;
  address: string;
  city: string;
  country: string;
  currency: string;
  totalUsd: number;
  paymentMethod: string;
  itemSummary: string;
}): Promise<void> {
  const id = makeId('ord');
  const path = 'orders';
  const fullName = payload.fullName.trim().slice(0, 120);
  const email = payload.email.trim().slice(0, 160);
  const address = payload.address.trim().slice(0, 240);
  if (!fullName || !address || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Please provide your name, a valid email address, and shipping address.');
  }
  if (!Number.isFinite(payload.totalUsd) || payload.totalUsd < 0 || payload.totalUsd > 100000) {
    throw new Error('Order total must be between $0 and $100,000 USD.');
  }
  try {
    await setDoc(doc(db, path, id), {
      orderId: payload.orderId.trim().slice(0, 40),
      fullName,
      email,
      address,
      city: payload.city.trim().slice(0, 120),
      country: payload.country.trim().slice(0, 80),
      currency: payload.currency.trim().slice(0, 10),
      totalUsd: Number(payload.totalUsd.toFixed(2)),
      paymentMethod: payload.paymentMethod.trim().slice(0, 60),
      itemSummary: payload.itemSummary.trim().slice(0, 500),
      status: 'pending',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${id}`);
  }
}

export async function submitBooking(payload: {
  reference: string;
  clientName: string;
  clientEmail: string;
  eventDate: string;
  currency: string;
  amountUsd: number;
  paymentMethod: string;
}): Promise<void> {
  const id = makeId('bkg');
  const path = 'bookings';
  const clientName = payload.clientName.trim().slice(0, 120);
  const clientEmail = payload.clientEmail.trim().slice(0, 160);
  if (!clientName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail)) {
    throw new Error('Please enter your name and a valid email address.');
  }
  if (!Number.isFinite(payload.amountUsd) || payload.amountUsd < 25 || payload.amountUsd > 100000) {
    throw new Error('Deposit or custom budget offer must be between $25 and $100,000 USD.');
  }
  try {
    await setDoc(doc(db, path, id), {
      reference: payload.reference.trim().slice(0, 40),
      clientName,
      clientEmail,
      eventDate: payload.eventDate.trim().slice(0, 40),
      currency: payload.currency.trim().slice(0, 10),
      amountUsd: Number(payload.amountUsd.toFixed(2)),
      paymentMethod: payload.paymentMethod.trim().slice(0, 60),
      status: 'hold',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${id}`);
  }
}

export async function fetchInquiries(): Promise<InquiryRecord[]> {
  const path = 'inquiries';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<InquiryRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateInquiryStatus(
  id: string,
  status: InquiryRecord['status'],
): Promise<void> {
  const path = `inquiries/${id}`;
  try {
    await updateDoc(doc(db, 'inquiries', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInquiry(id: string): Promise<void> {
  const path = `inquiries/${id}`;
  try {
    await deleteDoc(doc(db, 'inquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchOrders(): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateOrderStatus(
  id: string,
  status: OrderRecord['status'],
): Promise<void> {
  const path = `orders/${id}`;
  try {
    await updateDoc(doc(db, 'orders', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOrder(id: string): Promise<void> {
  const path = `orders/${id}`;
  try {
    await deleteDoc(doc(db, 'orders', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchBookings(): Promise<BookingRecord[]> {
  const path = 'bookings';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BookingRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateBookingStatus(
  id: string,
  status: BookingRecord['status'],
): Promise<void> {
  const path = `bookings/${id}`;
  try {
    await updateDoc(doc(db, 'bookings', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteBooking(id: string): Promise<void> {
  const path = `bookings/${id}`;
  try {
    await deleteDoc(doc(db, 'bookings', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeInquiries(
  onData: (rows: InquiryRecord[]) => void,
  onError?: (message: string) => void,
): () => void {
  const q = query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<InquiryRecord, 'id'>) })));
    },
    (error) => {
      onError?.(error.message || 'Unable to listen for inquiries.');
    },
  );
}

export function subscribeOrders(
  onData: (rows: OrderRecord[]) => void,
  onError?: (message: string) => void,
): () => void {
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderRecord, 'id'>) })));
    },
    (error) => {
      onError?.(error.message || 'Unable to listen for orders.');
    },
  );
}

export function subscribeBookings(
  onData: (rows: BookingRecord[]) => void,
  onError?: (message: string) => void,
): () => void {
  const q = query(collection(db, 'bookings'), orderBy('createdAt', 'desc'), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BookingRecord, 'id'>) })));
    },
    (error) => {
      onError?.(error.message || 'Unable to listen for bookings.');
    },
  );
}
