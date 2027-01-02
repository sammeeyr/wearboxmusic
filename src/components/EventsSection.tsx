import { ArrowUpRight, Calendar, MapPin } from 'lucide-react';
import { useState } from 'react';
import { sanitizeHref } from '../lib/safeUrl';
import { DEFAULT_SITE_CONFIG, SiteEventItem } from '../lib/siteConfig';
import { SplitText } from './SplitText';

interface EventsSectionProps {
  eventsOverride?: SiteEventItem[];
  onBookEvent?: (depositUsd?: number) => void;
}

const FILTERS: { id: 'all' | 'upcoming' | 'ongoing' | 'past'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'ongoing', label: 'Ongoing' },
  { id: 'past', label: 'Past' },
];

export function EventsSection({ eventsOverride, onBookEvent }: EventsSectionProps) {
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'ongoing' | 'past'>('all');
  const events: SiteEventItem[] =
    eventsOverride && eventsOverride.length > 0
      ? eventsOverride
      : DEFAULT_SITE_CONFIG.events ?? [];

  const filtered =
    filter === 'all' ? events : events.filter((ev) => ev.status === filter);

  const handleAction = (url: string) => {
    if (url === '#book' && onBookEvent) {
      onBookEvent(500);
    }
  };

  return (
    <section
      id="events"
      className="scroll-mt-20 py-20 sm:py-24 border-t border-neutral-200 dark:border-neutral-800/80"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
              Events
            </p>
            <SplitText
              text="Upcoming bookings, releases & live productions."
              as="h2"
              trigger="scroll"
              delay={0.05}
              duration={0.82}
              stagger={0.04}
              className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-950 dark:text-white leading-[1.1]"
            />
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-neutral-200/70 dark:bg-[#16161b] shrink-0">
            {FILTERS.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-[#26262e] text-neutral-950 dark:text-white shadow-sm'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-10 rounded-xl border border-dashed border-neutral-300 dark:border-neutral-800 p-10 text-center text-sm text-neutral-500 dark:text-neutral-400">
            No {filter} events listed right now. Check back soon or request a quote for your date.
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {filtered.map((ev) => {
              const safeUrl = sanitizeHref(ev.ctaUrl, '#contact');
              const isExternal = /^https?:\/\//i.test(safeUrl);
              const isBookModal = safeUrl === '#book';
              return (
                <article
                  key={ev.id}
                  className="flex flex-col rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] card-hover-lift hover:border-amber-500/60"
                >
                  <div className="aspect-[16/10] bg-neutral-900 overflow-hidden">
                    <img
                      src={ev.image}
                      alt={ev.imageAlt}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div className="flex-1 p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                        <span>{ev.category}</span>
                        <span className="font-mono capitalize text-amber-600 dark:text-amber-400">
                          {ev.status}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-lg font-semibold text-neutral-950 dark:text-white leading-snug">
                        {ev.title}
                      </h3>
                      <div className="mt-3 space-y-1.5 text-xs text-neutral-600 dark:text-neutral-400">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                          <span>{ev.dateLabel}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                          <span>{ev.location}</span>
                        </div>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                        {ev.description}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-neutral-200 dark:border-neutral-800">
                      {isBookModal ? (
                        <button
                          type="button"
                          onClick={() => handleAction(safeUrl)}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-950 dark:text-white hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer"
                        >
                          <span>{ev.ctaLabel}</span>
                          <ArrowUpRight className="h-4 w-4" />
                        </button>
                      ) : (
                        <a
                          href={safeUrl}
                          target={isExternal ? '_blank' : undefined}
                          rel={isExternal ? 'noopener noreferrer' : undefined}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-950 dark:text-white hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                        >
                          <span>{ev.ctaLabel}</span>
                          <ArrowUpRight className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
