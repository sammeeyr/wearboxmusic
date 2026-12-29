import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  CLIENT_LOGOS,
  GALLERY_ITEMS,
  GalleryMediaItem,
  Language,
} from '../data/content';

interface RealMediaGalleryProps {
  language: Language;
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

export function RealMediaGallery({ language }: RealMediaGalleryProps) {
  const labels = LABELS[language];
  const [filter, setFilter] = useState<string>('All');
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const categories = ['All', 'Live Production', 'Installations', 'Backline & Gear'];

  const filteredItems: GalleryMediaItem[] = GALLERY_ITEMS.filter((item) => {
    if (filter === 'All') return true;
    if (filter === 'Live Production') return item.category === 'Live Production' || item.category === 'Production Support';
    if (filter === 'Installations') return item.category === 'Installations';
    return (
      item.category === 'Pro Audio Gear' ||
      item.category === 'Backline Rentals' ||
      item.category === 'Microphones' ||
      item.category === 'Backline Spec Sheet'
    );
  });

  useEffect(() => {
    if (activeIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIdx(null);
      if (e.key === 'ArrowRight') {
        setActiveIdx((prev) => (prev === null ? null : (prev + 1) % filteredItems.length));
      }
      if (e.key === 'ArrowLeft') {
        setActiveIdx((prev) =>
          prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length,
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIdx, filteredItems.length]);

  const activeItem = activeIdx !== null ? filteredItems[activeIdx] : null;

  return (
    <section
      id="gallery"
      className="scroll-mt-20 py-20 sm:py-24 border-t border-neutral-200 dark:border-neutral-800/80"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Real Client Logos from wearemusicbox.com/clients */}
        <div>
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            {labels.clientsKicker}
          </p>
          <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-950 dark:text-white">
            {labels.clientsHeading}
          </h2>

          <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {CLIENT_LOGOS.map((client) => (
              <div
                key={client.name}
                className="h-20 rounded-lg bg-white border border-neutral-200 dark:border-neutral-800 px-5 py-3 flex items-center justify-center"
              >
                <img
                  src={client.src}
                  alt={client.name}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Real Project & Equipment Gallery */}
        <div className="mt-20">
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
                className="group text-left rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] transition-colors hover:border-amber-500/60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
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
      </div>

      {/* Full-Resolution Lightbox Modal */}
      {activeItem && activeIdx !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 sm:p-8"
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
            className="absolute top-4 right-4 h-10 w-10 rounded-md bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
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
                className="absolute left-3 sm:left-6 h-11 w-11 rounded-md bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={() => setActiveIdx((activeIdx + 1) % filteredItems.length)}
                aria-label="Next photo"
                className="absolute right-3 sm:right-6 h-11 w-11 rounded-md bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <div className="max-w-5xl w-full flex flex-col items-center">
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
        </div>
      )}
    </section>
  );
}
