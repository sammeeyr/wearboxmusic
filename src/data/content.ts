export type Language = 'en' | 'es' | 'fr' | 'pt';
export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'BRL' | 'NGN' | 'JPY';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  rate: number; // approximate reference rate from USD for prototype estimation
  label: string;
}

export const CURRENCIES: CurrencyConfig[] = [
  { code: 'USD', symbol: '$', rate: 1, label: 'USD — US Dollar' },
  { code: 'EUR', symbol: '€', rate: 0.92, label: 'EUR — Euro' },
  { code: 'GBP', symbol: '£', rate: 0.79, label: 'GBP — British Pound' },
  { code: 'CAD', symbol: 'CA$', rate: 1.38, label: 'CAD — Canadian Dollar' },
  { code: 'BRL', symbol: 'R$', rate: 5.65, label: 'BRL — Brazilian Real' },
  { code: 'NGN', symbol: '₦', rate: 1620, label: 'NGN — Nigerian Naira' },
  { code: 'JPY', symbol: '¥', rate: 152, label: 'JPY — Japanese Yen' },
];

export const CONTACT_INFO = {
  company: 'MusicBox Productions',
  brandShort: 'MusicBox',
  address: '470 Grove Street, Irvington, NJ',
  phoneDisplay: '(973) 885-2574',
  phoneRaw: '19738852574',
  email: 'Tech@wearemusicbox.com',
  website: 'https://www.wearemusicbox.com',
  yearsExperience: '15+',
} as const;

export const MEDIA_ASSETS = {
  logo: '/assets/musicbox/logo_header.png',
  liveProduction: '/assets/musicbox/home_featured.jpg',
  liveCrowd: '/assets/musicbox/home_1.jpg',
  installations: '/assets/aistudio/videoframe_3267_0a2503c8.png',
  installSteele: '/assets/musicbox/home_install_card.jpg',
  installWide: '/assets/musicbox/install_photo2.jpg',
  training: '/assets/musicbox/home_mixer.jpg',
  gear: '/assets/musicbox/gear_3.jpg',
  gearMics: '/assets/musicbox/gear_1.jpg',
  gearDrums: '/assets/musicbox/gear_2.png',
  jazzBackline: '/assets/musicbox/jazz_backline.jpg',
} as const;

export const CLIENT_LOGOS = [
  { name: 'Prudential Financial', src: '/assets/musicbox/client_6.png' },
  { name: 'Newark Symphony Hall', src: '/assets/musicbox/client_7.jpg' },
  { name: 'Lincoln Park Music Festival', src: '/assets/musicbox/client_4.jpg' },
  { name: 'East Orange School District', src: '/assets/musicbox/client_8.png' },
  { name: 'Visa', src: '/assets/musicbox/client_1.jpg' },
  { name: 'Against All Odds', src: '/assets/musicbox/client_2.png' },
  { name: 'PAR 440 Restaurant & Lounge', src: '/assets/musicbox/client_3.png' },
  { name: 'loftlife VENUE', src: '/assets/musicbox/client_5.png' },
] as const;

export interface GalleryMediaItem {
  src: string;
  title: string;
  category: string;
  alt: string;
  objectFit?: 'cover' | 'contain';
  lightBg?: boolean;
}

export const GALLERY_ITEMS: GalleryMediaItem[] = [
  {
    src: '/assets/aistudio/videoframe_3267_0a2503c8.png',
    title: 'Sanctuary AV & Rigging Crew',
    category: 'Installations',
    alt: 'MusicBox Productions technician in MBP shirt working on ladder beneath rigged sanctuary speakers and projection screens',
  },
  {
    src: '/assets/musicbox/home_featured.jpg',
    title: 'Festival Main Stage — MBP LED Wall',
    category: 'Live Production',
    alt: 'Outdoor festival stage featuring MusicBox Productions LED wall centerpiece and dual flown line-array stacks',
  },
  {
    src: '/assets/musicbox/home_1.jpg',
    title: 'Outdoor Concert & Festival Production',
    category: 'Live Production',
    alt: 'Evening outdoor festival concert stage with dual LED screens and large audience at sunset',
  },
  {
    src: '/assets/musicbox/home_install_card.jpg',
    title: 'Steele Memorial FBH Church — Linden, NJ',
    category: 'Installations',
    alt: 'Completed house of worship triple-screen display and audio installation at Steele Memorial FBH Church',
  },
  {
    src: '/assets/musicbox/install_photo2.jpg',
    title: 'Flown Sanctuary Speaker Cluster',
    category: 'Installations',
    alt: 'Wide sanctuary interior showing permanently mounted overhead speaker cluster and dual projection screens',
  },
  {
    src: '/assets/musicbox/home_mixer.jpg',
    title: 'Digital Mixing & Studio Control',
    category: 'Production Support',
    alt: 'Close-up studio digital mixing console used for live production and hands-on training',
  },
  {
    src: '/assets/musicbox/gear_3.jpg',
    title: 'Midas PRO9 Live Audio System',
    category: 'Pro Audio Gear',
    alt: 'Midas PRO9 flagship digital live mixing console',
    objectFit: 'contain',
    lightBg: true,
  },
  {
    src: '/assets/musicbox/gear_2.png',
    title: 'Gretsch Drum Kit Backline',
    category: 'Backline Rentals',
    alt: 'Professional Gretsch acoustic drum kit with cymbals and chrome hardware for stage backline',
    objectFit: 'contain',
    lightBg: true,
  },
  {
    src: '/assets/musicbox/gear_1.jpg',
    title: 'Microphone Locker Roster',
    category: 'Microphones',
    alt: 'Lineup of dynamic, condenser, and ribbon microphones for live sound and studio capture',
    objectFit: 'contain',
    lightBg: true,
  },
  {
    src: '/assets/musicbox/jazz_backline.jpg',
    title: 'Jazz in the Park 2026 House Backline',
    category: 'Backline Rentals',
    alt: 'MusicBox Productions Jazz in the Park 2026 house backline specification sheet',
    objectFit: 'contain',
    lightBg: true,
  },
];

export interface BookVariant {
  id: string;
  name: string;
  priceUsd: number;
  note: string;
}

export const BOOK_PRODUCT = {
  id: 'last-audio-guide',
  title: 'The Last Audio Guide You Needed First',
  subtitle: 'Mixing Fundamentals for Churches, Schools & Venue Production Teams',
  author: 'Demar Brown',
  priceUsd: 30,
  coverImage: '/assets/aistudio/0cda62_5551f153c70945349a5f5d77b1d27dd5_mv2_cbf671fa.jpg',
  flyerImage: '/assets/aistudio/Book_Lunch_Flyer__1__113344d4.jpg',
  shortIntro:
    'Great sound doesn’t happen by accident. It starts with understanding the fundamentals, knowing your equipment, and learning how to make the right decisions when it matters most.',
  description:
    'A practical, beginner-friendly guide to live sound designed for church audio teams, school production departments, venue technicians, volunteers, and anyone looking to build a stronger foundation in audio. Covers signal flow, microphones, mixers, EQ, dynamics, effects, speakers, monitors, troubleshooting, and room acoustics.',
} as const;

export const BOOK_VARIANTS: BookVariant[] = [
  {
    id: 'single-copy',
    name: 'Single Copy',
    priceUsd: 30,
    note: '1 print guide · Standard shipping',
  },
  {
    id: 'team-pack-5',
    name: 'Team Pack (5x)',
    priceUsd: 135,
    note: 'Save $15 · Free shipping',
  },
  {
    id: 'venue-pack-10',
    name: 'Department Bundle (10x)',
    priceUsd: 250,
    note: 'Save $50 · Free shipping',
  },
];

export const FOUNDER_PROFILE = {
  name: 'Demar Brown',
  handle: '@demarkeyz',
  instagramUrl: 'https://www.instagram.com/demarkeyz',
  websiteUrl: 'https://www.demarbrown.com',
  posts: '2,370',
  followers: '7,970',
  following: '2,754',
  phoneDisplay: '+1 973-885-2574',
  phoneRaw: '19738852574',
  email: 'madtrackz@yahoo.com',
  portrait: '/assets/musicbox/demar_founder_headshot.jpg',
  flyerPortrait: '/assets/aistudio/Book_Lunch_Flyer__1__113344d4.jpg',
  credits: [
    {
      title: 'Lincoln Park Jazzy Soul Series',
      role: 'Sound Engineer & Mixer · Lincoln Park Coast Cultural District, Newark, NJ',
    },
    {
      title: 'Battle in the Bricks',
      role: 'Live Audio Engineering & Stage Production',
    },
    {
      title: 'April Brown — “Eyes on JESUS” Live',
      role: 'Live Sound Engineering & Mixing',
    },
  ],
} as const;

export interface ServicePillar {
  index: string;
  id: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  image: string;
  imageAlt: string;
  ctaLabel: string;
  depositUsd: number;
}

export interface GearBrand {
  name: string;
  category: string;
  detail: string;
  application: string;
}

export interface DepositOption {
  id: string;
  title: string;
  description: string;
  amountUsd: number;
}

export interface LocalizedContent {
  nav: {
    home: string;
    services: string;
    gear: string;
    about: string;
    contact: string;
    bookCta: string;
  };
  hero: {
    kicker: string;
    headline: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    hint: string;
  };
  dock: {
    exploded: string;
    finish: string;
    camera: string;
    hide: string;
    show: string;
    finishNames: {
      obsidian: string;
      titanium: string;
      amber: string;
    };
    cameraNames: {
      hero: string;
      drivers: string;
      rear: string;
      reset: string;
    };
  };
  stats: {
    yearsLabel: string;
    yearsSub: string;
    pillarsLabel: string;
    pillarsSub: string;
    brandsLabel: string;
    brandsSub: string;
    locationLabel: string;
    locationSub: string;
  };
  servicesSection: {
    kicker: string;
    heading: string;
    description: string;
    items: ServicePillar[];
  };
  gearSection: {
    kicker: string;
    heading: string;
    description: string;
    brands: GearBrand[];
    spotlightTitle: string;
    spotlightBody: string;
    spotlightCta: string;
  };
  aboutSection: {
    kicker: string;
    heading: string;
    body1: string;
    body2: string;
    quoteLine: string;
    sectorsTitle: string;
    sectors: string[];
    reserveCta: string;
  };
  contactSection: {
    kicker: string;
    heading: string;
    description: string;
    addressLabel: string;
    phoneLabel: string;
    emailLabel: string;
    formTitle: string;
    nameLabel: string;
    namePlaceholder: string;
    emailFieldLabel: string;
    emailPlaceholder: string;
    serviceLabel: string;
    serviceOptions: string[];
    messageLabel: string;
    messagePlaceholder: string;
    submitLabel: string;
    whatsappAltLabel: string;
    successTitle: string;
    successBody: string;
    resetForm: string;
    validationError: string;
  };
  payment: {
    modalTitle: string;
    modalSubtitle: string;
    prototypeNotice: string;
    stepRetainer: string;
    stepMethod: string;
    customAmountLabel: string;
    currencyLabel: string;
    clientNameLabel: string;
    clientEmailLabel: string;
    eventDateLabel: string;
    methodCard: string;
    methodPaypal: string;
    methodWallet: string;
    methodBank: string;
    cardNumberLabel: string;
    cardExpiryLabel: string;
    cardCvcLabel: string;
    paypalNote: string;
    walletNote: string;
    bankNote: string;
    payNowPrefix: string;
    processing: string;
    successTitle: string;
    successSubtitle: string;
    receiptRef: string;
    receiptMethod: string;
    receiptTotal: string;
    doneButton: string;
    options: DepositOption[];
    validationMsg: string;
  };
  whatsapp: {
    ariaLabel: string;
    tooltip: string;
    presetMessage: string;
  };
  footer: {
    tagline: string;
    rights: string;
    navTitle: string;
    contactTitle: string;
    themeLabel: string;
    languageLabel: string;
    lightMode: string;
    darkMode: string;
  };
}

const SHARED_BRANDS_EN: GearBrand[] = [
  {
    name: 'RCF',
    category: 'Line Arrays & Subwoofers',
    detail: 'High-output touring and installed speaker systems engineered for clean acoustic dispersion across rooms of every scale.',
    application: 'Concerts, festivals, sanctuaries & auditoriums',
  },
  {
    name: 'Shure',
    category: 'Microphones & Wireless Systems',
    detail: 'Industry-standard wired vocal/instrument microphones and rock-solid RF wireless channels built for demanding live stages.',
    application: 'Live vocals, worship teams & corporate keynotes',
  },
  {
    name: 'Yamaha',
    category: 'Digital Consoles & Amplification',
    detail: 'Transparent digital mixing workflows, reliable stageboxes, and high-headroom power amplifiers trusted worldwide.',
    application: 'Front-of-house, monitor mixes & broadcast feeds',
  },
  {
    name: 'Allen & Heath',
    category: 'Live Mixing & Installed DSP',
    detail: 'Flexible digital consoles and networked audio matrices tailored for smooth operation by both engineers and trained volunteers.',
    application: 'Houses of worship, theaters & touring rigs',
  },
];

export const CONTENT: Record<Language, LocalizedContent> = {
  en: {
    nav: {
      home: 'Home',
      services: 'Services',
      gear: 'Gear',
      about: 'About',
      contact: 'Contact',
      bookCta: 'Book Production',
    },
    hero: {
      kicker: 'MusicBox Productions · Irvington, NJ',
      headline: 'Full-service audio, video, and live event production.',
      subheadline:
        'Over 15 years of experience delivering world-class sound, lighting, custom AV installations, and hands-on technical consulting for concerts, festivals, corporate events, and houses of worship.',
      primaryCta: 'Request Quote or Hold Date',
      secondaryCta: 'Explore Services',
      hint: 'Drag to orbit the 3D line-array rig',
    },
    dock: {
      exploded: 'Exploded',
      finish: 'Finish',
      camera: 'View',
      hide: 'Hide 3D Controls',
      show: '3D Controls',
      finishNames: {
        obsidian: 'Obsidian',
        titanium: 'Titanium',
        amber: 'Stage Amber',
      },
      cameraNames: {
        hero: '3/4 Stage',
        drivers: 'Drivers',
        rear: 'Rear DSP',
        reset: 'Reset',
      },
    },
    stats: {
      yearsLabel: '15+ Years',
      yearsSub: 'Live events, installations & studio production',
      pillarsLabel: '3 Core Pillars',
      pillarsSub: 'Live production, installations & training',
      brandsLabel: '4 Flagship Brands',
      brandsSub: 'RCF · Shure · Yamaha · Allen & Heath',
      locationLabel: 'Irvington, NJ',
      locationSub: '470 Grove Street · Regional & touring crew',
    },
    servicesSection: {
      kicker: 'Services & Solutions',
      heading: 'End-to-end technical production built for clarity and reliability.',
      description:
        'Every engagement is custom-scoped to your venue, audience size, and production team—combining touring-grade gear with experienced engineers.',
      items: [
        {
          index: '01.',
          id: 'live-production',
          title: 'Live Production',
          subtitle: 'Concerts · Festivals · Corporate · Worship',
          description:
            'Comprehensive support for concerts, festivals, corporate events, worship experiences, and special events. We deploy professional sound systems, lighting and staging, backline rentals, festival production, and livestream support.',
          highlights: [
            'Professional sound systems & line arrays',
            'Stage lighting, rigging & full staging',
            'Touring backline rentals & RF coordination',
            'Multi-camera livestream support',
          ],
          image: MEDIA_ASSETS.liveProduction,
          imageAlt: 'Live concert stage with rigged black line-array speakers and warm amber lighting beams',
          ctaLabel: 'Book Live Production',
          depositUsd: 500,
        },
        {
          index: '02.',
          id: 'installations',
          title: 'Installations',
          subtitle: 'Houses of Worship · Auditoriums · Corporate',
          description:
            'Custom audio, video, and lighting design and permanent system integration for houses of worship, school auditoriums, corporate spaces, and theaters—tailored acoustically to fit your architecture.',
          highlights: [
            'Custom audio, video & lighting system design',
            'Permanent rigging & clean cable infrastructure',
            'Houses of worship & school auditorium builds',
            'Corporate spaces & theater integrations',
          ],
          image: MEDIA_ASSETS.installations,
          imageAlt: 'Modern auditorium and house of worship with integrated line-array speakers and warm acoustic wood walls',
          ctaLabel: 'Schedule AV Site Survey',
          depositUsd: 750,
        },
        {
          index: '03.',
          id: 'production-support',
          title: 'Production Support & Training',
          subtitle: 'Consulting · System Design · Hands-On Training',
          description:
            'Professional consulting, system design, workflow optimization, technical troubleshooting, AV assessments, and hands-on training for staff and volunteers across churches, schools, theaters, and event spaces.',
          highlights: [
            'System design & acoustic workflow optimization',
            'Comprehensive AV assessments & troubleshooting',
            'Hands-on training for staff and volunteers',
            'Audio, video, lighting & broadcast coaching',
          ],
          image: MEDIA_ASSETS.training,
          imageAlt: 'Audio engineer hands adjusting motorized faders on a digital mixing console during technical training',
          ctaLabel: 'Book Training Session',
          depositUsd: 250,
        },
      ],
    },
    gearSection: {
      kicker: 'Equipment',
      heading: 'Industry-leading hardware trusted on live stages and permanent installs.',
      description:
        'MusicBox Productions invests in proven, rider-friendly professional equipment from RCF, Shure, Yamaha, and Allen & Heath for consistent sonic precision.',
      brands: SHARED_BRANDS_EN,
      spotlightTitle: 'Custom-scoped quotes for every venue and budget.',
      spotlightBody:
        'Whether you need a complete concert PA deployment, a permanent sanctuary installation, or a focused diagnostic session on your current mixer, our team configures the exact hardware and crew your event demands.',
      spotlightCta: 'Configure Booking Deposit',
    },
    aboutSection: {
      kicker: 'About',
      heading: 'Over 15 years bridging live event production, permanent installations, and studio precision.',
      body1:
        'Based at 470 Grove Street in Irvington, New Jersey, MusicBox Productions is a full-service audio, video, and live event production company. We partner with event producers, houses of worship, schools, theaters, and corporate organizations to execute seamless technical experiences.',
      body2:
        'Our approach balances high-headroom engineering with practical human training—ensuring every venue we touch continues to sound crisp and run smoothly long after load-out or commissioning.',
      quoteLine: '“Delivering world-class sound, lighting, live event production, custom installations, and technical consulting.”',
      sectorsTitle: 'Spaces & Productions We Serve',
      sectors: [
        'Concerts & Music Festivals',
        'Houses of Worship',
        'Corporate Events & Keynotes',
        'School Auditoriums',
        'Theaters & Performing Arts',
        'Livestream & Studio Production',
      ],
      reserveCta: 'Start Your Project',
    },
    contactSection: {
      kicker: 'Contact',
      heading: 'Talk directly with our Irvington, NJ production team.',
      description:
        'Reach out for custom quotes, equipment availability, permanent installation walkthroughs, or hands-on staff training.',
      addressLabel: 'Location',
      phoneLabel: 'Phone',
      emailLabel: 'Email',
      formTitle: 'Send a production inquiry',
      nameLabel: 'Full name',
      namePlaceholder: 'Your name',
      emailFieldLabel: 'Email address',
      emailPlaceholder: 'you@organization.com',
      serviceLabel: 'Service pillar',
      serviceOptions: [
        'Live Production (Concerts, Festivals, Corporate, Worship)',
        'Custom AV Installation',
        'Production Support, Consulting & Training',
        'Backline & Equipment Rental',
      ],
      messageLabel: 'Event or venue details',
      messagePlaceholder: 'Share date, venue size, and audio/video/lighting goals...',
      submitLabel: 'Send Inquiry',
      whatsappAltLabel: 'Chat on WhatsApp',
      successTitle: 'Inquiry recorded for follow-up',
      successBody:
        'Thank you for reaching out to MusicBox Productions. You can also message our crew immediately on WhatsApp or email Tech@wearemusicbox.com.',
      resetForm: 'Send another inquiry',
      validationError: 'Please enter your name, a valid email address, and brief project details.',
    },
    payment: {
      modalTitle: 'Reserve Date or Retainer',
      modalSubtitle: 'Booking deposit & retainer payment.',
      prototypeNotice:
        'Client prototype checkout — itemized project pricing on wearemusicbox.com is custom-quoted per scope. No real card charges are processed here.',
      stepRetainer: '1. Select retainer or deposit',
      stepMethod: '2. Choose payment method',
      customAmountLabel: 'Custom USD deposit',
      currencyLabel: 'Display currency',
      clientNameLabel: 'Name or organization',
      clientEmailLabel: 'Receipt email',
      eventDateLabel: 'Target date',
      methodCard: 'Stripe · Card',
      methodPaypal: 'PayPal',
      methodWallet: 'Apple / Google Pay',
      methodBank: 'Global Bank / Wise / SEPA',
      cardNumberLabel: 'Card number (demo)',
      cardExpiryLabel: 'Expiry',
      cardCvcLabel: 'CVC',
      paypalNote: 'Redirects securely via PayPal Global Express for instant buyer-protected retainer holds in 200+ markets.',
      walletNote: 'One-tap encrypted checkout supporting Apple Pay, Google Pay, and Link by Stripe across mobile and desktop.',
      bankNote: 'Supports ACH (USD), SEPA (EUR), Faster Payments (GBP), PIX (BRL), and international SWIFT wires via Wise Business.',
      payNowPrefix: 'Complete Deposit',
      processing: 'Confirming payment...',
      successTitle: 'Deposit Hold Confirmed',
      successSubtitle: 'Prototype receipt generated. Our team at Tech@wearemusicbox.com will confirm final production scope and balance.',
      receiptRef: 'Reference',
      receiptMethod: 'Method',
      receiptTotal: 'Amount Held',
      doneButton: 'Close Window',
      validationMsg: 'Please fill in your name and a valid receipt email to complete the reservation.',
      options: [
        {
          id: 'assessment',
          title: 'AV Assessment & Training',
          description: 'On-site technical evaluation, troubleshooting & staff coaching deposit.',
          amountUsd: 250,
        },
        {
          id: 'live-hold',
          title: 'Live Production Date Hold',
          description: 'Crew & RCF/Shure/Yamaha gear hold deposit (applied to final custom quote).',
          amountUsd: 500,
        },
        {
          id: 'install-design',
          title: 'Installation Design Retainer',
          description: 'Architectural walkthrough, acoustic modeling & permanent AV blueprint.',
          amountUsd: 750,
        },
      ],
    },
    whatsapp: {
      ariaLabel: 'Chat with MusicBox Productions on WhatsApp',
      tooltip: 'WhatsApp · Quick Quote',
      presetMessage:
        'Hello MusicBox Productions! I am reaching out about live event production / AV installation / training services. Could we discuss availability and a custom quote?',
    },
    footer: {
      tagline: 'Full-service audio, video, lighting, installations, and technical consulting.',
      rights: '© 2026 MusicBox Productions. All rights reserved.',
      navTitle: 'Navigation',
      contactTitle: 'Contact',
      themeLabel: 'Appearance',
      languageLabel: 'Language',
      lightMode: 'Light',
      darkMode: 'Dark',
    },
  },
  es: {
    nav: {
      home: 'Inicio',
      services: 'Servicios',
      gear: 'Equipos',
      about: 'Nosotros',
      contact: 'Contacto',
      bookCta: 'Reservar',
    },
    hero: {
      kicker: 'MusicBox Productions · Irvington, NJ',
      headline: 'Producción integral de audio, video y eventos en vivo.',
      subheadline:
        'Más de 15 años de experiencia brindando sonido, iluminación, instalaciones AV personalizadas y consultoría técnica para conciertos, festivales, eventos corporativos e iglesias.',
      primaryCta: 'Solicitar cotización o apartar fecha',
      secondaryCta: 'Explorar servicios',
      hint: 'Arrastra para girar el sistema line-array 3D',
    },
    dock: {
      exploded: 'Vista explosiva',
      finish: 'Acabado',
      camera: 'Vista',
      hide: 'Ocultar controles',
      show: 'Controles 3D',
      finishNames: {
        obsidian: 'Obsidiana',
        titanium: 'Titanio',
        amber: 'Ámbar',
      },
      cameraNames: {
        hero: '3/4 Escenario',
        drivers: 'Drivers',
        rear: 'DSP Trasero',
        reset: 'Reiniciar',
      },
    },
    stats: {
      yearsLabel: '15+ Años',
      yearsSub: 'Eventos en vivo, instalaciones y estudio',
      pillarsLabel: '3 Pilares Clave',
      pillarsSub: 'Producción en vivo, instalaciones y formación',
      brandsLabel: '4 Marcas Líderes',
      brandsSub: 'RCF · Shure · Yamaha · Allen & Heath',
      locationLabel: 'Irvington, NJ',
      locationSub: '470 Grove Street · Cobertura regional y giras',
    },
    servicesSection: {
      kicker: 'Servicios y Soluciones',
      heading: 'Producción técnica de principio a fin con claridad y fiabilidad.',
      description:
        'Cada proyecto se cotiza a la medida de tu recinto, audiencia y equipo técnico, combinando equipamiento profesional con ingenieros experimentados.',
      items: [
        {
          index: '01.',
          id: 'live-production',
          title: 'Producción en Vivo',
          subtitle: 'Conciertos · Festivales · Corporativos · Adoración',
          description:
            'Soporte integral para conciertos, festivales, eventos corporativos, servicios de adoración y eventos especiales. Sistemas de sonido profesional, iluminación y escenarios, renta de backline y transmisión en vivo.',
          highlights: [
            'Sistemas de sonido profesional y line arrays',
            'Iluminación escénica, rigging y tarimas',
            'Renta de backline y coordinación inalámbrica RF',
            'Soporte de transmisión en vivo (livestream)',
          ],
          image: MEDIA_ASSETS.liveProduction,
          imageAlt: 'Escenario de concierto en vivo con altavoces line-array y haces de luz ámbar',
          ctaLabel: 'Reservar Producción',
          depositUsd: 500,
        },
        {
          index: '02.',
          id: 'installations',
          title: 'Instalaciones',
          subtitle: 'Iglesias · Auditorios · Espacios Corporativos',
          description:
            'Diseño personalizado e integración permanente de audio, video e iluminación para casas de adoración, auditorios escolares, espacios corporativos y teatros.',
          highlights: [
            'Diseño personalizado de audio, video e iluminación',
            'Rigging permanente y cableado estructurado limpio',
            'Instalaciones en iglesias y auditorios escolares',
            'Integración para espacios corporativos y teatros',
          ],
          image: MEDIA_ASSETS.installations,
          imageAlt: 'Auditorio moderno con sistemas line-array integrados y paneles acústicos de madera',
          ctaLabel: 'Agendar Visita Técnica',
          depositUsd: 750,
        },
        {
          index: '03.',
          id: 'production-support',
          title: 'Soporte y Capacitación',
          subtitle: 'Consultoría · Diseño de Sistemas · Entrenamiento',
          description:
            'Consultoría profesional, diseño de sistemas, optimización de flujos, diagnóstico técnico y capacitación práctica para personal y voluntarios en iglesias, escuelas y teatros.',
          highlights: [
            'Diseño de sistemas y optimización de flujos',
            'Evaluaciones AV y resolución de problemas',
            'Entrenamiento práctico para personal y voluntarios',
            'Capacitación en audio, video, iluminación y broadcast',
          ],
          image: MEDIA_ASSETS.training,
          imageAlt: 'Ingeniero de audio ajustando faders motorizados en consola digital durante capacitación',
          ctaLabel: 'Reservar Capacitación',
          depositUsd: 250,
        },
      ],
    },
    gearSection: {
      kicker: 'Equipamiento',
      heading: 'Hardware estándar de la industria en escenarios e instalaciones.',
      description:
        'MusicBox Productions trabaja con marcas confiables como RCF, Shure, Yamaha y Allen & Heath para garantizar precisión sonora en cada proyecto.',
      brands: [
        {
          name: 'RCF',
          category: 'Line Arrays y Subwoofers',
          detail: 'Sistemas de altavoces de alta potencia para giras e instalaciones permanentes con cobertura acústica uniforme.',
          application: 'Conciertos, festivales, iglesias y auditorios',
        },
        {
          name: 'Shure',
          category: 'Micrófonos e Inalámbricos',
          detail: 'Micrófonos estándar de la industria y sistemas inalámbricos RF estables para escenarios exigentes.',
          application: 'Voces en vivo, adoración y conferencias',
        },
        {
          name: 'Yamaha',
          category: 'Consolas Digitales y Amplificación',
          detail: 'Flujos de mezcla digital transparentes, stageboxes confiables y amplificadores de alto margen dinámico.',
          application: 'FOH, monitores y transmisiones',
        },
        {
          name: 'Allen & Heath',
          category: 'Mezcla en Vivo y DSP',
          detail: 'Consolas digitales y matrices de audio versátiles para ingenieros y equipos voluntarios.',
          application: 'Iglesias, teatros y producción móvil',
        },
      ],
      spotlightTitle: 'Cotizaciones a la medida para cada recinto.',
      spotlightBody:
        'Desde un sistema de concierto completo hasta una instalación permanente o diagnóstico de consola, configuramos el equipo exacto para tu evento.',
      spotlightCta: 'Configurar Depósito',
    },
    aboutSection: {
      kicker: 'Nosotros',
      heading: 'Más de 15 años uniendo producción en vivo, instalaciones permanentes y estudio.',
      body1:
        'Ubicados en 470 Grove Street, Irvington, Nueva Jersey, somos una empresa integral de producción de audio, video y eventos en vivo.',
      body2:
        'Combinamos ingeniería de primer nivel con capacitación práctica para que cada recinto siga sonando impecable mucho después de la instalación.',
      quoteLine: '“Entregando sonido, iluminación, producción en vivo, instalaciones personalizadas y consultoría técnica de clase mundial.”',
      sectorsTitle: 'Espacios y Producciones',
      sectors: [
        'Conciertos y Festivales',
        'Iglesias y Casas de Adoración',
        'Eventos Corporativos',
        'Auditorios Escolares',
        'Teatros y Artes Escénicas',
        'Livestream y Estudio',
      ],
      reserveCta: 'Iniciar Proyecto',
    },
    contactSection: {
      kicker: 'Contacto',
      heading: 'Habla directamente con nuestro equipo en Irvington, NJ.',
      description:
        'Escríbenos para cotizaciones personalizadas, disponibilidad de equipo, instalaciones o capacitación técnica.',
      addressLabel: 'Ubicación',
      phoneLabel: 'Teléfono',
      emailLabel: 'Correo',
      formTitle: 'Enviar consulta de producción',
      nameLabel: 'Nombre completo',
      namePlaceholder: 'Tu nombre',
      emailFieldLabel: 'Correo electrónico',
      emailPlaceholder: 'tu@organizacion.com',
      serviceLabel: 'Área de servicio',
      serviceOptions: [
        'Producción en Vivo (Conciertos, Festivales, Corporativo, Adoración)',
        'Instalación AV Personalizada',
        'Soporte Técnico, Consultoría y Capacitación',
        'Renta de Backline y Equipo',
      ],
      messageLabel: 'Detalles del evento o recinto',
      messagePlaceholder: 'Indica fecha, capacidad y objetivos técnicos...',
      submitLabel: 'Enviar Consulta',
      whatsappAltLabel: 'Chatear por WhatsApp',
      successTitle: 'Consulta registrada',
      successBody:
        'Gracias por contactar a MusicBox Productions. También puedes escribirnos al instante por WhatsApp o a Tech@wearemusicbox.com.',
      resetForm: 'Enviar otra consulta',
      validationError: 'Por favor ingresa tu nombre, correo válido y detalles del proyecto.',
    },
    payment: {
      modalTitle: 'Apartar Fecha o Anticipo',
      modalSubtitle: 'Pago de depósito y reserva.',
      prototypeNotice:
        'Prototipo de checkout — los precios finales en wearemusicbox.com se cotizan según el alcance. No se realizan cargos reales.',
      stepRetainer: '1. Selecciona el anticipo',
      stepMethod: '2. Elige método de pago',
      customAmountLabel: 'Monto personalizado (USD)',
      currencyLabel: 'Moneda de visualización',
      clientNameLabel: 'Nombre u organización',
      clientEmailLabel: 'Correo para recibo',
      eventDateLabel: 'Fecha objetivo',
      methodCard: 'Stripe · Tarjeta',
      methodPaypal: 'PayPal',
      methodWallet: 'Apple / Google Pay',
      methodBank: 'Banco Global / Wise / SEPA',
      cardNumberLabel: 'Número de tarjeta (demo)',
      cardExpiryLabel: 'Vence',
      cardCvcLabel: 'CVC',
      paypalNote: 'Pago exprés global con PayPal en más de 200 mercados.',
      walletNote: 'Pago rápido con Apple Pay, Google Pay y Link de Stripe.',
      bankNote: 'Soporta ACH (USD), SEPA (EUR), Faster Payments (GBP), PIX (BRL) y transferencias SWIFT.',
      payNowPrefix: 'Completar Depósito',
      processing: 'Confirmando pago...',
      successTitle: 'Reserva Confirmada',
      successSubtitle: 'Comprobante de prototipo generado. Nuestro equipo en Tech@wearemusicbox.com confirmará el alcance final.',
      receiptRef: 'Referencia',
      receiptMethod: 'Método',
      receiptTotal: 'Monto apartado',
      doneButton: 'Cerrar',
      validationMsg: 'Ingresa tu nombre y un correo válido para continuar.',
      options: [
        {
          id: 'assessment',
          title: 'Evaluación AV y Capacitación',
          description: 'Anticipo para diagnóstico técnico en sitio y formación del equipo.',
          amountUsd: 250,
        },
        {
          id: 'live-hold',
          title: 'Reserva de Producción en Vivo',
          description: 'Apartado de fecha y equipo RCF/Shure/Yamaha (aplicable al presupuesto final).',
          amountUsd: 500,
        },
        {
          id: 'install-design',
          title: 'Retención de Diseño de Instalación',
          description: 'Levantamiento arquitectónico, modelado acústico y plano AV permanente.',
          amountUsd: 750,
        },
      ],
    },
    whatsapp: {
      ariaLabel: 'Chatear con MusicBox Productions por WhatsApp',
      tooltip: 'WhatsApp · Cotización',
      presetMessage:
        '¡Hola MusicBox Productions! Me gustaría consultar disponibilidad y cotización para producción de eventos / instalación AV / capacitación.',
    },
    footer: {
      tagline: 'Producción integral de audio, video, iluminación, instalaciones y consultoría.',
      rights: '© 2026 MusicBox Productions. Todos los derechos reservados.',
      navTitle: 'Navegación',
      contactTitle: 'Contacto',
      themeLabel: 'Apariencia',
      languageLabel: 'Idioma',
      lightMode: 'Claro',
      darkMode: 'Oscuro',
    },
  },
  fr: {
    nav: {
      home: 'Accueil',
      services: 'Services',
      gear: 'Équipement',
      about: 'À propos',
      contact: 'Contact',
      bookCta: 'Réserver',
    },
    hero: {
      kicker: 'MusicBox Productions · Irvington, NJ',
      headline: 'Production complète audio, vidéo et événements en direct.',
      subheadline:
        'Plus de 15 ans d’expérience en sonorisation, éclairage, installations AV sur mesure et conseil technique pour concerts, festivals, entreprises et lieux de culte.',
      primaryCta: 'Demander un devis ou réserver',
      secondaryCta: 'Voir les services',
      hint: 'Glissez pour orienter le line-array 3D',
    },
    dock: {
      exploded: 'Vue éclatée',
      finish: 'Finition',
      camera: 'Vue',
      hide: 'Masquer contrôles',
      show: 'Contrôles 3D',
      finishNames: {
        obsidian: 'Obsidienne',
        titanium: 'Titane',
        amber: 'Ambre',
      },
      cameraNames: {
        hero: '3/4 Scène',
        drivers: 'Transducteurs',
        rear: 'DSP Arrière',
        reset: 'Réinit.',
      },
    },
    stats: {
      yearsLabel: '15+ Ans',
      yearsSub: 'Événements live, installations et studio',
      pillarsLabel: '3 Piliers',
      pillarsSub: 'Live, installations et formation',
      brandsLabel: '4 Marques Clés',
      brandsSub: 'RCF · Shure · Yamaha · Allen & Heath',
      locationLabel: 'Irvington, NJ',
      locationSub: '470 Grove Street · Équipe régionale et tournée',
    },
    servicesSection: {
      kicker: 'Services et Solutions',
      heading: 'Une production technique pensée pour la clarté et la fiabilité.',
      description:
        'Chaque intervention est dimensionnée sur mesure selon votre salle, votre public et vos équipes techniques.',
      items: [
        {
          index: '01.',
          id: 'live-production',
          title: 'Production Live',
          subtitle: 'Concerts · Festivals · Corporate · Culte',
          description:
            'Accompagnement complet pour concerts, festivals, événements d’entreprise, temps de louange et événements spéciaux. Sonorisation, éclairage, scène, location backline et livestream.',
          highlights: [
            'Systèmes de sonorisation pro et line-arrays',
            'Éclairage scénique, rigging et scènes',
            'Location backline et coordination RF',
            'Support de diffusion livestream',
          ],
          image: MEDIA_ASSETS.liveProduction,
          imageAlt: 'Scène de concert avec enceintes line-array et faisceaux lumineux ambrés',
          ctaLabel: 'Réserver Live',
          depositUsd: 500,
        },
        {
          index: '02.',
          id: 'installations',
          title: 'Installations',
          subtitle: 'Lieux de culte · Auditoriums · Entreprises',
          description:
            'Conception et intégration permanente audio, vidéo et éclairage pour lieux de culte, auditoriums scolaires, espaces corporate et théâtres.',
          highlights: [
            'Conception sur mesure audio, vidéo et lumière',
            'Accroche permanente et câblage soigné',
            'Lieux de culte et auditoriums scolaires',
            'Espaces corporate et théâtres',
          ],
          image: MEDIA_ASSETS.installations,
          imageAlt: 'Auditorium moderne avec enceintes line-array intégrées et murs acoustiques en bois',
          ctaLabel: 'Planifier une visite',
          depositUsd: 750,
        },
        {
          index: '03.',
          id: 'production-support',
          title: 'Support & Formation',
          subtitle: 'Conseil · Ingénierie · Formation pratique',
          description:
            'Conseil professionnel, design système, optimisation des flux, dépannage technique, audits AV et formation pratique pour équipes et bénévoles.',
          highlights: [
            'Design système et optimisation des workflows',
            'Audits AV et dépannage technique',
            'Formation pratique du personnel et bénévoles',
            'Audio, vidéo, lumière et broadcast',
          ],
          image: MEDIA_ASSETS.training,
          imageAlt: 'Ingénieur son réglant une console numérique pendant une formation pratique',
          ctaLabel: 'Réserver une session',
          depositUsd: 250,
        },
      ],
    },
    gearSection: {
      kicker: 'Matériel',
      heading: 'Un parc matériel reconnu sur scène et en installation fixe.',
      description:
        'Nous utilisons des références professionnelles fiables : RCF, Shure, Yamaha et Allen & Heath.',
      brands: [
        {
          name: 'RCF',
          category: 'Line Arrays & Subwoofers',
          detail: 'Enceintes haute puissance conçues pour une dispersion acoustique homogène.',
          application: 'Concerts, festivals, églises et auditoriums',
        },
        {
          name: 'Shure',
          category: 'Microphones & Sans-fil',
          detail: 'Microphones standards et liaisons RF robustes pour les scènes exigeantes.',
          application: 'Voix live, louange et conférences',
        },
        {
          name: 'Yamaha',
          category: 'Consoles Numériques & Amplification',
          detail: 'Flux de mixage transparents, stageboxes fiables et amplification de haute réserve.',
          application: 'Façade, retours et broadcast',
        },
        {
          name: 'Allen & Heath',
          category: 'Mixage Live & DSP Installé',
          detail: 'Consoles numériques flexibles adaptées aux ingénieurs comme aux bénévoles formés.',
          application: 'Lieux de culte, théâtres et tournées',
        },
      ],
      spotlightTitle: 'Des devis sur mesure pour chaque salle.',
      spotlightBody:
        'Du concert complet à l’installation permanente ou à l’audit de votre console, nous configurons l’équipe et le matériel adaptés.',
      spotlightCta: 'Configurer un acompte',
    },
    aboutSection: {
      kicker: 'À propos',
      heading: 'Plus de 15 ans entre production live, installations fixes et studio.',
      body1:
        'Basé au 470 Grove Street à Irvington, New Jersey, MusicBox Productions accompagne producteurs, églises, écoles, théâtres et entreprises.',
      body2:
        'Nous associons précision acoustique et formation humaine durable pour garantir des performances constantes.',
      quoteLine: '« Offrir un son, un éclairage, une production live, des installations et un conseil de classe mondiale. »',
      sectorsTitle: 'Espaces et Productions',
      sectors: [
        'Concerts & Festivals',
        'Lieux de culte',
        'Événements corporate',
        'Auditoriums scolaires',
        'Théâtres & Spectacle vivant',
        'Livestream & Studio',
      ],
      reserveCta: 'Démarrer un projet',
    },
    contactSection: {
      kicker: 'Contact',
      heading: 'Échangez directement avec notre équipe à Irvington, NJ.',
      description:
        'Contactez-nous pour un devis personnalisé, une visite d’installation ou une formation technique.',
      addressLabel: 'Adresse',
      phoneLabel: 'Téléphone',
      emailLabel: 'Email',
      formTitle: 'Envoyer une demande',
      nameLabel: 'Nom complet',
      namePlaceholder: 'Votre nom',
      emailFieldLabel: 'Adresse email',
      emailPlaceholder: 'vous@organisation.com',
      serviceLabel: 'Service',
      serviceOptions: [
        'Production Live',
        'Installation AV sur mesure',
        'Support technique & Formation',
        'Location backline et matériel',
      ],
      messageLabel: 'Détails du projet',
      messagePlaceholder: 'Précisez la date, la salle et vos besoins...',
      submitLabel: 'Envoyer',
      whatsappAltLabel: 'WhatsApp',
      successTitle: 'Demande enregistrée',
      successBody:
        'Merci d’avoir contacté MusicBox Productions. Vous pouvez aussi écrire sur WhatsApp ou à Tech@wearemusicbox.com.',
      resetForm: 'Nouvelle demande',
      validationError: 'Veuillez saisir votre nom, un email valide et les détails du projet.',
    },
    payment: {
      modalTitle: 'Réserver une date ou un acompte',
      modalSubtitle: 'Paiement d’acompte et de réservation.',
      prototypeNotice:
        'Prototype client — les tarifs sur wearemusicbox.com sont établis sur devis. Aucun paiement réel n’est effectué.',
      stepRetainer: '1. Choisir un acompte',
      stepMethod: '2. Moyen de paiement',
      customAmountLabel: 'Montant libre (USD)',
      currencyLabel: 'Devise d’affichage',
      clientNameLabel: 'Nom ou organisation',
      clientEmailLabel: 'Email du reçu',
      eventDateLabel: 'Date souhaitée',
      methodCard: 'Stripe · Carte',
      methodPaypal: 'PayPal',
      methodWallet: 'Apple / Google Pay',
      methodBank: 'Virement / Wise / SEPA',
      cardNumberLabel: 'Numéro de carte (démo)',
      cardExpiryLabel: 'Expiration',
      cardCvcLabel: 'CVC',
      paypalNote: 'Paiement express PayPal dans plus de 200 pays.',
      walletNote: 'Paiement rapide via Apple Pay, Google Pay et Stripe Link.',
      bankNote: 'Compatible ACH (USD), SEPA (EUR), Faster Payments (GBP) et SWIFT.',
      payNowPrefix: 'Valider l’acompte',
      processing: 'Validation en cours...',
      successTitle: 'Acompte confirmé',
      successSubtitle: 'Reçu de prototype généré. Tech@wearemusicbox.com confirmera le devis définitif.',
      receiptRef: 'Référence',
      receiptMethod: 'Méthode',
      receiptTotal: 'Montant réservé',
      doneButton: 'Fermer',
      validationMsg: 'Veuillez indiquer votre nom et un email valide.',
      options: [
        {
          id: 'assessment',
          title: 'Audit AV & Formation',
          description: 'Acompte pour diagnostic technique et accompagnement équipe.',
          amountUsd: 250,
        },
        {
          id: 'live-hold',
          title: 'Option Date Production Live',
          description: 'Blocage équipe et matériel RCF/Shure/Yamaha (déduit du devis).',
          amountUsd: 500,
        },
        {
          id: 'install-design',
          title: 'Étude d’Installation',
          description: 'Visite architecturale, étude acoustique et plan AV permanent.',
          amountUsd: 750,
        },
      ],
    },
    whatsapp: {
      ariaLabel: 'Contacter MusicBox Productions sur WhatsApp',
      tooltip: 'WhatsApp · Devis rapide',
      presetMessage:
        'Bonjour MusicBox Productions ! Je souhaite discuter de vos services de production live, installation AV ou formation.',
    },
    footer: {
      tagline: 'Production audio, vidéo, éclairage, installations et conseil technique.',
      rights: '© 2026 MusicBox Productions. Tous droits réservés.',
      navTitle: 'Navigation',
      contactTitle: 'Contact',
      themeLabel: 'Thème',
      languageLabel: 'Langue',
      lightMode: 'Clair',
      darkMode: 'Sombre',
    },
  },
  pt: {
    nav: {
      home: 'Início',
      services: 'Serviços',
      gear: 'Equipamentos',
      about: 'Sobre',
      contact: 'Contato',
      bookCta: 'Reservar',
    },
    hero: {
      kicker: 'MusicBox Productions · Irvington, NJ',
      headline: 'Produção completa de áudio, vídeo e eventos ao vivo.',
      subheadline:
        'Mais de 15 anos entregando som, iluminação, instalações AV sob medida e consultoria técnica para shows, festivais, eventos corporativos e igrejas.',
      primaryCta: 'Solicitar orçamento ou reservar',
      secondaryCta: 'Ver serviços',
      hint: 'Arraste para girar o line-array 3D',
    },
    dock: {
      exploded: 'Vista explodida',
      finish: 'Acabamento',
      camera: 'Ângulo',
      hide: 'Ocultar controles',
      show: 'Controles 3D',
      finishNames: {
        obsidian: 'Obsidiana',
        titanium: 'Titânio',
        amber: 'Âmbar',
      },
      cameraNames: {
        hero: '3/4 Palco',
        drivers: 'Falantes',
        rear: 'DSP Traseiro',
        reset: 'Resetar',
      },
    },
    stats: {
      yearsLabel: '15+ Anos',
      yearsSub: 'Eventos ao vivo, instalações e estúdio',
      pillarsLabel: '3 Pilares',
      pillarsSub: 'Produção ao vivo, instalações e treinamento',
      brandsLabel: '4 Marcas Líderes',
      brandsSub: 'RCF · Shure · Yamaha · Allen & Heath',
      locationLabel: 'Irvington, NJ',
      locationSub: '470 Grove Street · Atendimento regional e turnês',
    },
    servicesSection: {
      kicker: 'Serviços e Soluções',
      heading: 'Produção técnica completa com clareza e confiabilidade.',
      description:
        'Cada projeto é dimensionado conforme o espaço, público e equipe técnica, com equipamentos de padrão internacional.',
      items: [
        {
          index: '01.',
          id: 'live-production',
          title: 'Produção ao Vivo',
          subtitle: 'Shows · Festivais · Corporativo · Igrejas',
          description:
            'Suporte completo para shows, festivais, eventos corporativos, cultos e eventos especiais. Sistemas de som profissional, iluminação, palco, backline e livestream.',
          highlights: [
            'Sistemas de som profissional e line arrays',
            'Iluminação cênica, rigging e palco',
            'Locação de backline e coordenação RF',
            'Suporte para transmissão ao vivo',
          ],
          image: MEDIA_ASSETS.liveProduction,
          imageAlt: 'Palco de show ao vivo com caixas line-array e feixes de luz âmbar',
          ctaLabel: 'Reservar Produção',
          depositUsd: 500,
        },
        {
          index: '02.',
          id: 'installations',
          title: 'Instalações',
          subtitle: 'Igrejas · Auditórios · Corporativo',
          description:
            'Projeto e integração permanente de áudio, vídeo e iluminação para igrejas, auditórios escolares, espaços corporativos e teatros.',
          highlights: [
            'Projeto personalizado de áudio, vídeo e luz',
            'Rigging permanente e cabeamento limpo',
            'Igrejas e auditórios escolares',
            'Ambientes corporativos e teatros',
          ],
          image: MEDIA_ASSETS.installations,
          imageAlt: 'Auditório moderno com line-arrays instalados e paredes acústicas em madeira',
          ctaLabel: 'Agendar Visita',
          depositUsd: 750,
        },
        {
          index: '03.',
          id: 'production-support',
          title: 'Suporte & Treinamento',
          subtitle: 'Consultoria · Engenharia · Capacitação',
          description:
            'Consultoria técnica, design de sistemas, otimização de fluxo, solução de problemas e treinamento prático para equipes e voluntários.',
          highlights: [
            'Design de sistemas e otimização de workflows',
            'Diagnósticos AV e suporte técnico',
            'Treinamento prático para equipes e voluntários',
            'Áudio, vídeo, iluminação e broadcast',
          ],
          image: MEDIA_ASSETS.training,
          imageAlt: 'Engenheiro de áudio operando console digital durante treinamento',
          ctaLabel: 'Agendar Treinamento',
          depositUsd: 250,
        },
      ],
    },
    gearSection: {
      kicker: 'Equipamentos',
      heading: 'Equipamentos referência em palcos e instalações fixas.',
      description:
        'Trabalhamos com marcas consagradas como RCF, Shure, Yamaha e Allen & Heath.',
      brands: [
        {
          name: 'RCF',
          category: 'Line Arrays e Subwoofers',
          detail: 'Sistemas de alta potência com cobertura acústica limpa para qualquer porte de espaço.',
          application: 'Shows, festivais, igrejas e auditórios',
        },
        {
          name: 'Shure',
          category: 'Microfones e Sem Fio',
          detail: 'Microfones profissionais e sistemas sem fio RF de alta estabilidade.',
          application: 'Vocais ao vivo, cultos e palestras',
        },
        {
          name: 'Yamaha',
          category: 'Consoles Digitais e Amplificação',
          detail: 'Mixagem digital transparente, stageboxes confiáveis e amplificação de alto headroom.',
          application: 'PA, monitores e broadcast',
        },
        {
          name: 'Allen & Heath',
          category: 'Mixagem ao Vivo e DSP',
          detail: 'Consoles digitais versáteis tanto para engenheiros quanto para voluntários treinados.',
          application: 'Igrejas, teatros e turnês',
        },
      ],
      spotlightTitle: 'Orçamentos sob medida para cada projeto.',
      spotlightBody:
        'Seja um festival completo, uma instalação permanente ou consultoria no seu console atual, montamos a solução ideal.',
      spotlightCta: 'Configurar Reserva',
    },
    aboutSection: {
      kicker: 'Sobre',
      heading: 'Mais de 15 anos unindo eventos ao vivo, instalações e estúdio.',
      body1:
        'Localizada em 470 Grove Street, Irvington, NJ, a MusicBox Productions atua em áudio, vídeo e produção completa de eventos.',
      body2:
        'Unimos engenharia precisa com treinamento prático para que sua equipe opere com confiança em todas as apresentações.',
      quoteLine: '“Entregando som, iluminação, produção ao vivo, instalações sob medida e consultoria técnica de classe mundial.”',
      sectorsTitle: 'Espaços Atendidos',
      sectors: [
        'Shows e Festivais',
        'Igrejas e Templos',
        'Eventos Corporativos',
        'Auditórios Escolares',
        'Teatros e Artes Cênicas',
        'Livestream e Estúdio',
      ],
      reserveCta: 'Iniciar Projeto',
    },
    contactSection: {
      kicker: 'Contato',
      heading: 'Fale diretamente com nossa equipe em Irvington, NJ.',
      description:
        'Entre em contato para orçamentos, visitas técnicas, locações ou treinamentos.',
      addressLabel: 'Endereço',
      phoneLabel: 'Telefone',
      emailLabel: 'Email',
      formTitle: 'Enviar solicitação',
      nameLabel: 'Nome completo',
      namePlaceholder: 'Seu nome',
      emailFieldLabel: 'Email',
      emailPlaceholder: 'voce@empresa.com',
      serviceLabel: 'Serviço',
      serviceOptions: [
        'Produção ao Vivo',
        'Instalação AV Personalizada',
        'Suporte Técnico e Treinamento',
        'Locação de Backline',
      ],
      messageLabel: 'Detalhes do evento ou espaço',
      messagePlaceholder: 'Informe data, porte do local e necessidades...',
      submitLabel: 'Enviar',
      whatsappAltLabel: 'WhatsApp',
      successTitle: 'Solicitação registrada',
      successBody:
        'Obrigado por entrar em contato com a MusicBox Productions. Você também pode chamar no WhatsApp ou enviar para Tech@wearemusicbox.com.',
      resetForm: 'Enviar outra mensagem',
      validationError: 'Informe seu nome, um email válido e os detalhes do projeto.',
    },
    payment: {
      modalTitle: 'Reservar Data ou Sinal',
      modalSubtitle: 'Pagamento de depósito e reserva.',
      prototypeNotice:
        'Protótipo de checkout — os valores em wearemusicbox.com são orçados sob medida. Nenhuma cobrança real é feita.',
      stepRetainer: '1. Escolha o depósito',
      stepMethod: '2. Método de pagamento',
      customAmountLabel: 'Valor livre (USD)',
      currencyLabel: 'Moeda de exibição',
      clientNameLabel: 'Nome ou organização',
      clientEmailLabel: 'Email para recibo',
      eventDateLabel: 'Data desejada',
      methodCard: 'Stripe · Cartão',
      methodPaypal: 'PayPal',
      methodWallet: 'Apple / Google Pay',
      methodBank: 'Transferência / Wise / PIX',
      cardNumberLabel: 'Número do cartão (demo)',
      cardExpiryLabel: 'Validade',
      cardCvcLabel: 'CVC',
      paypalNote: 'Pagamento expresso global via PayPal em mais de 200 mercados.',
      walletNote: 'Pagamento rápido com Apple Pay, Google Pay e Link da Stripe.',
      bankNote: 'Aceita ACH (USD), SEPA (EUR), Faster Payments (GBP), PIX (BRL) e SWIFT.',
      payNowPrefix: 'Concluir Depósito',
      processing: 'Confirmando...',
      successTitle: 'Reserva Confirmada',
      successSubtitle: 'Comprovante de protótipo gerado. Tech@wearemusicbox.com confirmará o escopo final.',
      receiptRef: 'Referência',
      receiptMethod: 'Método',
      receiptTotal: 'Valor reservado',
      doneButton: 'Fechar',
      validationMsg: 'Preencha seu nome e um email válido.',
      options: [
        {
          id: 'assessment',
          title: 'Avaliação AV & Treinamento',
          description: 'Sinal para diagnóstico técnico presencial e orientação da equipe.',
          amountUsd: 250,
        },
        {
          id: 'live-hold',
          title: 'Reserva de Produção ao Vivo',
          description: 'Reserva de data e equipamento RCF/Shure/Yamaha (abatido no orçamento).',
          amountUsd: 500,
        },
        {
          id: 'install-design',
          title: 'Retenção de Projeto de Instalação',
          description: 'Vistoria arquitetônica, estudo acústico e projeto AV permanente.',
          amountUsd: 750,
        },
      ],
    },
    whatsapp: {
      ariaLabel: 'Falar com a MusicBox Productions no WhatsApp',
      tooltip: 'WhatsApp · Orçamento',
      presetMessage:
        'Olá MusicBox Productions! Gostaria de saber disponibilidade e orçamento para produção ao vivo, instalação AV ou treinamento.',
    },
    footer: {
      tagline: 'Produção completa de áudio, vídeo, iluminação, instalações e consultoria.',
      rights: '© 2026 MusicBox Productions. Todos os direitos reservados.',
      navTitle: 'Navegação',
      contactTitle: 'Contato',
      themeLabel: 'Tema',
      languageLabel: 'Idioma',
      lightMode: 'Claro',
      darkMode: 'Escuro',
    },
  },
};

export function formatCurrency(amountUsd: number, currency: CurrencyConfig): string {
  const converted = amountUsd * currency.rate;
  const decimals = currency.code === 'JPY' || currency.code === 'NGN' ? 0 : 2;
  return `${currency.symbol}${converted.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function buildWhatsAppUrl(presetMessage: string): string {
  return `https://wa.me/${CONTACT_INFO.phoneRaw}?text=${encodeURIComponent(presetMessage)}`;
}
