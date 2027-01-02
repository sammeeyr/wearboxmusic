import { ArrowUpRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { LocalizedContent, ServicePillar } from '../data/content';
import { trackServiceView } from '../lib/analytics';
import { SiteServiceItem } from '../lib/siteConfig';
import { SplitText } from './SplitText';

interface ServiceShowcaseProps {
  content: LocalizedContent['servicesSection'];
  servicesOverride?: SiteServiceItem[];
  onBookService: (depositUsd: number) => void;
}

function ServiceMedia({ item }: { item: ServicePillar }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="w-full h-full min-h-[260px] flex flex-col items-center justify-center bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 p-8 text-center">
        <span className="font-display text-lg font-semibold text-neutral-900 dark:text-neutral-100">
          {item.title}
        </span>
        <span className="mt-1 text-xs">{item.subtitle}</span>
      </div>
    );
  }

  return (
    <img
      src={item.image}
      alt={item.imageAlt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
    />
  );
}

export function ServiceShowcase({
  content,
  servicesOverride,
  onBookService,
}: ServiceShowcaseProps) {
  const items: ServicePillar[] =
    servicesOverride && servicesOverride.length > 0
      ? servicesOverride.map((s, idx) => ({
          index: `0${idx + 1}`,
          id: s.id,
          title: s.title,
          subtitle: '',
          description: s.description,
          highlights: s.highlights,
          ctaLabel: s.ctaLabel,
          depositUsd: s.depositUsd,
          image: s.image,
          imageAlt: s.imageAlt,
        }))
      : content.items;
  const [primary, ...secondary] = items;

  useEffect(() => {
    if (items.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const label = entry.target.getAttribute('data-service-label');
            if (label) trackServiceView(label);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 },
    );

    items.forEach((item) => {
      const el = document.getElementById(`service-card-${item.id}`);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [items]);

  if (!primary) return null;

  return (
    <section
      id="services"
      className="scroll-mt-20 py-20 sm:py-28 border-t border-neutral-200 dark:border-neutral-800/80"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <SplitText
            key={content.heading}
            text={content.heading}
            as="h2"
            trigger="scroll"
            delay={0.05}
            duration={0.82}
            stagger={0.04}
            className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-950 dark:text-white leading-[1.1]"
          />
          <p className="mt-4 text-base leading-relaxed text-neutral-600 dark:text-neutral-400">
            {content.description}
          </p>
        </div>

        {/* Asymmetric editorial grid: featured Live Production row + 2-column Installations & Support */}
        <div className="mt-12 space-y-8">
          {/* Primary Pillar: Live Production */}
          <article
            id={`service-card-${primary.id}`}
            data-service-label={primary.title}
            className="card-hover-lift group grid grid-cols-1 lg:grid-cols-12 items-stretch rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-800 hover:border-amber-500/60 bg-white dark:bg-[#131317]"
          >
            <div className="lg:col-span-7 relative min-h-[260px] lg:min-h-[380px] overflow-hidden bg-neutral-900">
              <ServiceMedia item={primary} />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-black/25 pointer-events-none"
              />
            </div>

            <div className="lg:col-span-5 p-7 sm:p-9 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-950 dark:text-white">
                  {primary.title}
                </h3>
                <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {primary.description}
                </p>

                <ul className="mt-6 divide-y divide-neutral-200/80 dark:divide-neutral-800/80 border-t border-neutral-200 dark:border-neutral-800 text-sm text-neutral-800 dark:text-neutral-200">
                  {primary.highlights.map((h) => (
                    <li key={h} className="py-2.5">
                      {h}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-5 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => {
                    trackServiceView(primary.title);
                    onBookService(primary.depositUsd);
                  }}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-950 dark:text-white hover:text-amber-600 dark:hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{primary.ctaLabel}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
                <span className="font-mono text-xs tabular-nums text-neutral-500 dark:text-neutral-400 whitespace-nowrap shrink-0">
                  {primary.depositUsd > 0 ? `Est. deposit $${primary.depositUsd}` : 'Custom quote'}
                </span>
              </div>
            </div>
          </article>

          {/* Secondary Pillars: Installations & Production Support */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            {secondary.map((item) => (
              <article
                key={item.id}
                id={`service-card-${item.id}`}
                data-service-label={item.title}
                className="card-hover-lift group flex flex-col rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-800 hover:border-amber-500/60 bg-white dark:bg-[#131317]"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-neutral-900">
                  <ServiceMedia item={item} />
                </div>

                <div className="flex-1 p-7 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                      {item.description}
                    </p>

                    <ul className="mt-5 divide-y divide-neutral-200/80 dark:divide-neutral-800/80 border-t border-neutral-200 dark:border-neutral-800 text-sm text-neutral-800 dark:text-neutral-200">
                      {item.highlights.map((h) => (
                        <li key={h} className="py-2">
                          {h}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 pt-4 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        trackServiceView(item.title);
                        onBookService(item.depositUsd);
                      }}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-950 dark:text-white hover:text-amber-600 dark:hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>{item.ctaLabel}</span>
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>
                    <span className="font-mono text-xs tabular-nums text-neutral-500 dark:text-neutral-400 whitespace-nowrap shrink-0">
                      {item.depositUsd > 0 ? `Est. deposit $${item.depositUsd}` : 'Custom quote'}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
