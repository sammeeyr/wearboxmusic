import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CLIENT_LOGOS,
  GALLERY_ITEMS,
  GalleryMediaItem,
  Language,
} from '../data/content';
import { parseHeroVideoSource } from '../lib/heroMedia';
import { sanitizeExternalUrl } from '../lib/safeUrl';
import {
  DEFAULT_SITE_CONFIG,
  SiteClientItem,
  SiteGalleryItem,
  SiteReelItem,
} from '../lib/siteConfig';

interface RealMediaGalleryProps {
  language: Language;
  galleryOverride?: SiteGalleryItem[];
  reelsOverride?: SiteReelItem[];
  clientsOverride?: SiteClientItem[];
  showGallery?: boolean;
  showReels?: boolean;
  showClients?: boolean;
}

const LABELS: Record<
  Language,
  {
    clientsKicker: string;
    clientsHeading: string;
    galleryKicker: string;
    galleryHeading: string;
    gallerySub: string;
    all: string;
    close: string;
  }
> = {
  en: {
    clientsKicker: 'Clients',
    clientsHeading: 'Trusted by festivals, venues, schools, and corporations.',
    galleryKicker: 'Gallery',
    galleryHeading: 'Productions, installations, and touring inventory.',
    gallerySub: '',
    all: 'All',
    close: 'Close lightbox',
  },
  es: {
    clientsKicker: 'Clientes',
    clientsHeading: 'Confiados por festivales, recintos, escuelas y corporaciones.',
    galleryKicker: 'Galería',
    galleryHeading: 'Producciones, instalaciones y backline de gira.',
    gallerySub: '',
    all: 'Todo',
    close: 'Cerrar visor',
  },
  fr: {
    clientsKicker: 'Clients',
    clientsHeading: 'La confiance des festivals, salles, écoles et entreprises.',
    galleryKicker: 'Galerie',
    galleryHeading: 'Productions, installations et parc de tournée.',
    gallerySub: '',
    all: 'Tout',
    close: 'Fermer la vue',
  },
  pt: {
    clientsKicker: 'Clientes',
    clientsHeading: 'Confiança de festivais, casas de shows, escolas e empresas.',
    galleryKicker: 'Galeria',
    galleryHeading: 'Produções, instalações e acervo de turnê.',
    gallerySub: '',
    all: 'Todos',
    close: 'Fechar galeria',
  },
};

export function RealMediaGallery({
  language,
  galleryOverride,
  reelsOverride,
  clientsOverride,
  showGallery = true,
  showReels = true,
  showClients = true,
}: RealMediaGalleryProps) {
  const labels = LABELS[language];
  const [filter, setFilter] = useState<string>('All');
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [activeReel, setActiveReel] = useState<SiteReelItem | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [videoError, setVideoError] = useState<string>('');
  const [isLoadingVideo, setIsLoadingVideo] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const gallerySource: GalleryMediaItem[] =
    galleryOverride && galleryOverride.length > 0
      ? galleryOverride.map((item) => ({
          src: item.src,
          title: item.title,
          category: item.category,
          alt: item.alt,
          objectFit: item.objectFit,
          lightBg: item.lightBg,
        }))
      : GALLERY_ITEMS;
  const reelsSource: SiteReelItem[] =
    reelsOverride && reelsOverride.length > 0
      ? reelsOverride
      : DEFAULT_SITE_CONFIG.reels ?? [];
  const clientsSource =
    clientsOverride && clientsOverride.length > 0 ? clientsOverride : CLIENT_LOGOS;

  const categories = ['All', 'Live Production', 'Installations', 'Backline & Gear'];

  const filteredItems: GalleryMediaItem[] = gallerySource.filter((item) => {
    if (filter === 'All') return true;
    if (filter === 'Live Production') {
      return item.category === 'Live Production' || item.category === 'Production Support';
    }
    if (filter === 'Installations') return item.category === 'Installations';
    return (
      item.category === 'Pro Audio Gear' ||
      item.category === 'Backline Rentals' ||
      item.category === 'Microphones' ||
      item.category === 'Backline Spec Sheet'
    );
  });

  const parsedReelVideo = useMemo(
    () => (activeReel ? parseHeroVideoSource(activeReel.videoUrl) : null),
    [activeReel],
  );

  // Lock page scroll and wire keyboard navigation when either modal is open
  useEffect(() => {
    if (activeIdx === null && !activeReel) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveIdx(null);
        setActiveReel(null);
      }
      if (activeIdx !== null && e.key === 'ArrowRight') {
        setActiveIdx((prev) => (prev === null ? null : (prev + 1) % filteredItems.length));
      }
      if (activeIdx !== null && e.key === 'ArrowLeft') {
        setActiveIdx((prev) =>
          prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length,
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [activeIdx, activeReel, filteredItems.length]);

  // Reliably start playback when a direct MP4/WebM reel opens; fall back to muted if browser blocks autoplay
  useEffect(() => {
    if (!activeReel || parsedReelVideo?.kind !== 'video') return;
    setVideoError('');
    setIsMuted(false);
    setIsLoadingVideo(true);

    const el = videoRef.current;
    if (!el) return;

    let cancelled = false;
    el.muted = false;
    el.currentTime = 0;

    const tryPlay = async () => {
      try {
        await el.play();
        if (!cancelled) setIsLoadingVideo(false);
      } catch {
        // Retry muted so embedded iframes / strict autoplay browsers always start playing
        try {
          el.muted = true;
          if (!cancelled) setIsMuted(true);
          await el.play();
          if (!cancelled) setIsLoadingVideo(false);
        } catch {
          if (!cancelled) setIsLoadingVideo(false);
        }
      }
    };

    void tryPlay();

    return () => {
      cancelled = true;
      el.pause();
    };
  }, [activeReel, parsedReelVideo]);

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    const next = !el.muted;
    el.muted = next;
    setIsMuted(next);
    if (!next && el.paused) {
      void el.play().catch(() => {});
    }
  };

  const activeItem = activeIdx !== null ? filteredItems[activeIdx] : null;

  if (!showClients && !showReels && !showGallery) return null;

  return (
    <section
      id="gallery"
      className="scroll-mt-20 py-20 sm:py-24 border-t border-neutral-200 dark:border-neutral-800/80"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Real Client Logos from wearboxmusic.com/clients */}
        {showClients && (
        <div>
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            {labels.clientsKicker}
          </p>
          <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-950 dark:text-white">
            {labels.clientsHeading}
          </h2>

          <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {clientsSource.map((client) => (
              <div
                key={`${client.name}-${client.src}`}
                className="h-20 rounded-lg bg-white border border-neutral-200 dark:border-neutral-800 px-5 py-3 flex items-center justify-center"
              >
                <img
                  src={client.src}
                  alt={client.name}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            ))}
          </div>
        </div>
        )}

        {/* Reels Showcase */}
        {showReels && reelsSource.length > 0 && (
          <div className={showClients ? 'mt-20' : ''}>
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  Reels
                </p>
                <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-950 dark:text-white leading-[1.1]">
                  Video highlights &amp; series trailers.
                </h2>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {reelsSource.map((reel) => (
                <button
                  key={reel.id}
                  type="button"
                  onClick={() => {
                    setVideoError('');
                    setActiveReel(reel);
                  }}
                  className="card-hover-lift group text-left rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] hover:border-amber-500/70 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                >
                  <div className="relative aspect-[9/16] bg-neutral-950 overflow-hidden">
                    <img
                      src={reel.posterUrl}
                      alt={reel.alt}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="h-12 w-12 rounded-full bg-amber-500 text-neutral-950 flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-105">
                        <Play className="h-5 w-5 fill-current ml-0.5" />
                      </span>
                    </div>
                    <span className="absolute top-3 right-3 px-2 py-0.5 rounded bg-black/70 font-mono text-xs tabular-nums text-white">
                      {reel.duration}
                    </span>
                    <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                      <h3 className="font-display text-base font-semibold leading-snug">
                        {reel.title}
                      </h3>
                      <p className="mt-1 text-xs text-neutral-200 line-clamp-2">
                        {reel.caption}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Real Project & Equipment Gallery */}
        {showGallery && (
        <div className={showClients || (showReels && reelsSource.length > 0) ? 'mt-20' : ''}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                {labels.galleryKicker}
              </p>
              <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-950 dark:text-white leading-[1.1]">
                {labels.galleryHeading}
              </h2>
            </div>

            <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-neutral-200/70 dark:bg-[#16161b] shrink-0">
              {categories.map((cat) => {
                const active = filter === cat;
                const display = cat === 'All' ? labels.all : cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setFilter(cat);
                      setActiveIdx(null);
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-[#26262e] text-neutral-950 dark:text-white shadow-sm'
                        : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                    }`}
                  >
                    {display}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item, idx) => (
              <button
                key={item.src}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className="card-hover-lift group text-left rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] hover:border-amber-500/60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              >
                <div
                  className={`aspect-[4/3] overflow-hidden ${
                    item.lightBg ? 'bg-white p-4 flex items-center justify-center' : 'bg-neutral-900'
                  }`}
                >
                  <img
                    src={item.src}
                    alt={item.alt}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className={`h-full w-full transition-transform duration-300 group-hover:scale-[1.03] ${
                      item.objectFit === 'contain' ? 'object-contain' : 'object-cover'
                    }`}
                  />
                </div>
                <div className="p-4">
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {item.category}
                  </p>
                  <h3 className="mt-1 font-display text-base font-semibold text-neutral-950 dark:text-white">
                    {item.title}
                  </h3>
                </div>
              </button>
            ))}
          </div>
        </div>
        )}
      </div>

      {/* Full-Resolution Lightbox Modal (portaled to body so parent transforms never trap fixed positioning) */}
      {activeItem &&
        activeIdx !== null &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-[2px] modal-backdrop-in p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title}
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveIdx(null);
            }}
          >
            <button
              type="button"
              onClick={() => setActiveIdx(null)}
              aria-label={labels.close}
              className="absolute top-4 right-4 z-20 h-10 w-10 rounded-md bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            {filteredItems.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIdx((activeIdx - 1 + filteredItems.length) % filteredItems.length)
                  }
                  aria-label="Previous photo"
                  className="absolute left-3 sm:left-6 z-20 h-11 w-11 rounded-md bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIdx((activeIdx + 1) % filteredItems.length)}
                  aria-label="Next photo"
                  className="absolute right-3 sm:right-6 z-20 h-11 w-11 rounded-md bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}

            <div className="modal-panel-in max-w-5xl w-full flex flex-col items-center">
              <img
                src={activeItem.src}
                alt={activeItem.alt}
                referrerPolicy="no-referrer"
                className="max-h-[78vh] max-w-full object-contain rounded-lg bg-white/5"
              />
              <div className="mt-4 text-center">
                <p className="text-xs text-amber-400">{activeItem.category}</p>
                <h3 className="mt-1 font-display text-lg font-semibold text-white">
                  {activeItem.title}
                </h3>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* Full-Screen Reel Video Modal (portaled to body with reliable autoplay + unmute fallback) */}
      {activeReel &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-[2px] modal-backdrop-in p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={activeReel.title}
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveReel(null);
            }}
          >
            <button
              type="button"
              onClick={() => setActiveReel(null)}
              aria-label="Close video player"
              className="absolute top-4 right-4 z-20 h-10 w-10 rounded-md bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="modal-panel-in w-full max-w-sm sm:max-w-md flex flex-col items-center">
              <div className="relative w-full aspect-[9/16] max-h-[72vh] rounded-xl overflow-hidden bg-black border border-white/15 shadow-2xl">
                {parsedReelVideo?.kind === 'iframe' ? (
                  <iframe
                    key={parsedReelVideo.src}
                    src={parsedReelVideo.src}
                    title={activeReel.title}
                    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                    referrerPolicy="strict-origin-when-cross-origin"
                    className="h-full w-full border-0"
                  />
                ) : parsedReelVideo?.kind === 'video' ? (
                  <>
                    <video
                      key={parsedReelVideo.src}
                      ref={videoRef}
                      src={parsedReelVideo.src}
                      poster={activeReel.posterUrl}
                      controls
                      autoPlay
                      loop
                      muted={isMuted}
                      playsInline
                      preload="auto"
                      onCanPlay={() => setIsLoadingVideo(false)}
                      onPlaying={() => setIsLoadingVideo(false)}
                      onError={() => {
                        setIsLoadingVideo(false);
                        setVideoError('Unable to play this video file. Check the video link or open it directly below.');
                      }}
                      className="h-full w-full object-contain bg-black"
                    />
                    {isMuted && !videoError && (
                      <button
                        type="button"
                        onClick={toggleMute}
                        className="absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-black/75 hover:bg-black/90 border border-white/20 text-xs font-medium text-white transition-colors cursor-pointer"
                      >
                        <VolumeX className="h-3.5 w-3.5 text-amber-400" />
                        <span>Tap to unmute</span>
                      </button>
                    )}
                    {!isMuted && !videoError && !isLoadingVideo && (
                      <button
                        type="button"
                        onClick={toggleMute}
                        aria-label="Mute video"
                        className="absolute top-3 left-3 z-10 h-8 w-8 rounded-md bg-black/60 hover:bg-black/85 border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    )}
                    {isLoadingVideo && !videoError && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 flex items-center justify-center bg-black/35 pointer-events-none"
                      >
                        <span className="h-8 w-8 rounded-full border-2 border-white/30 border-t-amber-400 animate-spin" />
                      </div>
                    )}
                  </>
                ) : (
                  <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center text-white">
                    <p className="text-sm font-medium">Invalid video source</p>
                    <p className="mt-1.5 text-xs text-neutral-400">
                      Update this reel URL in Admin &rarr; Events &amp; Reels.
                    </p>
                  </div>
                )}

                {videoError && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/85 p-6 text-center text-white">
                    <p className="text-sm font-medium">{videoError}</p>
                    {sanitizeExternalUrl(activeReel.videoUrl) && (
                      <a
                        href={sanitizeExternalUrl(activeReel.videoUrl)!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-amber-500 text-neutral-950 text-xs font-semibold"
                      >
                        <span>Open video file</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-4 w-full text-center text-white">
                <h3 className="font-display text-lg font-semibold">{activeReel.title}</h3>
                <p className="mt-1 text-xs text-neutral-300">{activeReel.caption}</p>
                {sanitizeExternalUrl(activeReel.ctaUrl) && activeReel.ctaLabel && (
                  <a
                    href={sanitizeExternalUrl(activeReel.ctaUrl)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 hover:text-amber-300"
                  >
                    <span>{activeReel.ctaLabel}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
