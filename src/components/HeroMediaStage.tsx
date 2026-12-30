import { CSSProperties, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_HERO_MEDIA,
  HeroMediaSettings,
  isSafeMediaImageUrl,
  normalizeHeroMedia,
  parseHeroVideoSource,
} from '../lib/heroMedia';

interface HeroMediaStageProps {
  image: string;
  imageAlt: string;
  media?: HeroMediaSettings;
  interactivePreview?: boolean;
  className?: string;
}

const SPEED_CONFIG = {
  slow: { slideMs: 5600, motionSec: '20s' },
  medium: { slideMs: 3800, motionSec: '13s' },
  fast: { slideMs: 2400, motionSec: '8s' },
} as const;

export function HeroMediaStage({
  image,
  imageAlt,
  media,
  interactivePreview = false,
  className = '',
}: HeroMediaStageProps) {
  const settings = useMemo(() => normalizeHeroMedia(media ?? DEFAULT_HERO_MEDIA), [media]);
  const speed = SPEED_CONFIG[settings.motionSpeed];

  const loopSlides = useMemo(() => {
    const valid = settings.loopImages.filter((src) => isSafeMediaImageUrl(src));
    if (valid.length > 0) return valid;
    return isSafeMediaImageUrl(image) ? [image] : ['/assets/musicbox/home_1.jpg'];
  }, [settings.loopImages, image]);

  const [activeSlide, setActiveSlide] = useState(0);
  const parallaxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (interactivePreview) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const el = parallaxRef.current;
        if (!el) return;
        const y = Math.min(window.scrollY, 900);
        el.style.transform = `translate3d(0, ${(y * 0.08).toFixed(1)}px, 0)`;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [interactivePreview]);

  useEffect(() => {
    if (settings.mode !== 'loop' || loopSlides.length <= 1) {
      setActiveSlide(0);
      return;
    }
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % loopSlides.length);
    }, speed.slideMs);
    return () => window.clearInterval(timer);
  }, [settings.mode, loopSlides.length, speed.slideMs]);

  const zoomScale = settings.zoom / 100;
  const filterCss = `contrast(${settings.contrast}%) brightness(${settings.brightness}%) saturate(${settings.saturation}%)`;
  const objectPosition = `${settings.cropX}% ${settings.cropY}%`;

  const motionVars = {
    '--hero-zoom': String(zoomScale),
    '--hero-motion-duration': speed.motionSec,
  } as CSSProperties;

  const mediaStyle: CSSProperties = {
    ...motionVars,
    filter: filterCss,
    objectPosition,
    transformOrigin: objectPosition,
    transform: settings.motionLoop ? undefined : `scale(${zoomScale})`,
  };

  const parsedVideo = useMemo(
    () => (settings.mode === 'video' ? parseHeroVideoSource(settings.videoUrl) : null),
    [settings.mode, settings.videoUrl],
  );

  const safeFallbackImage = isSafeMediaImageUrl(image) ? image : '/assets/musicbox/home_1.jpg';
  const fitClass = settings.fit === 'contain' ? 'object-contain' : 'object-cover';
  const motionClass = settings.motionLoop ? 'hero-loop-motion' : '';

  return (
    <div
      className={`relative overflow-hidden bg-neutral-950 select-none ${className}`}
      style={motionVars}
    >
      <div ref={parallaxRef} className="relative h-full w-full will-change-transform">
        {/* VIDEO OR EMBED MODE */}
        {settings.mode === 'video' && parsedVideo && parsedVideo.kind === 'iframe' ? (
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ filter: filterCss }}
          >
            <iframe
              src={parsedVideo.src}
              title={imageAlt || 'Hero background video'}
              allow="autoplay; encrypted-media; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              className="absolute top-1/2 left-1/2 w-[177.78vh] min-w-full h-[56.25vw] min-h-full -translate-x-1/2 -translate-y-1/2 border-0 pointer-events-none"
              style={{
                transform: `translate(-50%, -50%) scale(${zoomScale})`,
                transformOrigin: objectPosition,
              }}
            />
          </div>
        ) : settings.mode === 'video' && parsedVideo && parsedVideo.kind === 'video' ? (
          <video
            key={parsedVideo.src}
            src={parsedVideo.src}
            poster={safeFallbackImage}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            className={`h-full w-full ${fitClass} transition-[filter,object-position] duration-200 ${motionClass}`}
            style={mediaStyle}
          />
        ) : settings.mode === 'loop' && loopSlides.length > 1 ? (
          /* GIF-STYLE SEAMLESS LOOPING REEL */
          <div className="relative h-full w-full">
            {loopSlides.map((src, idx) => {
              const isActive = idx === activeSlide % loopSlides.length;
              return (
                <img
                  key={`${src}-${idx}`}
                  src={src}
                  alt={idx === 0 ? imageAlt : `${imageAlt} — frame ${idx + 1}`}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  fetchPriority={idx === 0 ? 'high' : 'low'}
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className={`absolute inset-0 h-full w-full ${fitClass} transition-opacity duration-[1100ms] ease-in-out ${
                    isActive ? 'opacity-100 z-[1]' : 'opacity-0 z-0'
                  } ${motionClass}`}
                  style={{
                    ...mediaStyle,
                    animationDelay: `${idx * -2.2}s`,
                  }}
                />
              );
            })}
          </div>
        ) : (
          /* SINGLE IMAGE MODE (WITH OPTIONAL KEN BURNS LOOP) */
          <img
            src={safeFallbackImage}
            alt={imageAlt}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            referrerPolicy="no-referrer"
            draggable={false}
            className={`h-full w-full ${fitClass} hero-image-in ${motionClass}`}
            style={mediaStyle}
          />
        )}
      </div>

      {/* Subtle concert stage lighting sweep & vignette */}
      {settings.stageOverlay && (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0 z-[2] pointer-events-none hero-stage-sheen"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 z-[2] pointer-events-none hero-film-grain"
          />
        </>
      )}

      {/* Edge blend vignette for readability against left headline column */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[3] bg-gradient-to-t from-black/55 via-black/10 to-black/20 lg:bg-gradient-to-r lg:from-[#F2F2EE]/30 lg:via-transparent lg:to-transparent dark:lg:from-[#0C0C0E]/65 pointer-events-none"
      />

      {/* Minimal reel progress bar at bottom edge when looping multiple frames */}
      {settings.mode === 'loop' && loopSlides.length > 1 && !interactivePreview && (
        <div
          aria-hidden="true"
          className="absolute bottom-4 left-5 right-5 z-[4] flex items-center gap-1.5 pointer-events-none"
        >
          {loopSlides.map((_, idx) => {
            const active = idx === activeSlide % loopSlides.length;
            return (
              <span
                key={idx}
                className={`h-0.5 flex-1 rounded-full transition-all duration-500 ${
                  active ? 'bg-amber-400' : 'bg-white/25'
                }`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
