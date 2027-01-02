import { Eye, EyeOff, RotateCcw } from 'lucide-react';
import { SiteSectionVisibility } from '../lib/siteConfig';

interface SectionsManagerPageProps {
  sections: SiteSectionVisibility;
  onChange: (next: SiteSectionVisibility) => void;
}

const SECTION_LIST: {
  key: keyof SiteSectionVisibility;
  label: string;
  description: string;
}[] = [
  { key: 'hero', label: 'Hero Banner', description: 'Top split headline, CTA buttons, and animated media stage.' },
  { key: 'services', label: 'Services', description: 'Production pillars, deliverables, and booking deposit/quote triggers.' },
  { key: 'events', label: 'Events', description: 'Upcoming, ongoing, and past productions/releases strip.' },
  { key: 'store', label: 'Store', description: 'Featured product/book showcase, pricing variants, and cart checkout.' },
  { key: 'gear', label: 'Gear & Equipment', description: 'Interactive equipment brand tabs, specs, spotlight, and console photo.' },
  { key: 'about', label: 'About', description: 'Company story, editorial quote, and served sectors list.' },
  { key: 'founder', label: 'Founder Profile', description: 'Demar Brown bio, portrait, social stats, and credits.' },
  { key: 'series', label: 'SoundGuyTLE Series', description: 'Comedy web series spotlight, episodes, and channel links.' },
  { key: 'clients', label: 'Client Logos', description: 'Grid of trusted venues, schools, festivals, and organizations.' },
  { key: 'reels', label: 'Video Reels', description: 'Vertical video highlights & series trailers player strip.' },
  { key: 'gallery', label: 'Photo Gallery', description: 'Filterable production, installation, and gear photography lightbox.' },
  { key: 'contact', label: 'Contact Form', description: 'Business details, inquiry form, and direct email/phone links.' },
  { key: 'whatsapp', label: 'Floating WhatsApp Button', description: 'Persistent bottom-right WhatsApp chat shortcut.' },
];

export function SectionsManagerPage({ sections, onChange }: SectionsManagerPageProps) {
  const enabledCount = SECTION_LIST.filter((s) => sections[s.key] !== false).length;

  const toggleSection = (key: keyof SiteSectionVisibility) => {
    onChange({
      ...sections,
      [key]: sections[key] === false,
    });
  };

  const enableAll = () => {
    const next = { ...sections };
    SECTION_LIST.forEach((s) => {
      next[s.key] = true;
    });
    onChange(next);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141419] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <h2 className="font-display text-lg font-semibold text-neutral-950 dark:text-white">
              Sections &amp; Visibility
            </h2>
            <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
              Show or hide any section across the live website. Disabled sections are also removed from navigation links automatically. Click <strong>Publish Live</strong> to apply changes.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="font-mono text-xs tabular-nums text-neutral-600 dark:text-neutral-400">
              {enabledCount} / {SECTION_LIST.length} visible
            </span>
            <button
              type="button"
              onClick={enableAll}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-neutral-300 dark:border-neutral-700 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:border-amber-500 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Show All</span>
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-3">
          {SECTION_LIST.map((item) => {
            const visible = sections[item.key] !== false;
            return (
              <div
                key={item.key}
                className={`rounded-lg border p-4 flex items-center justify-between gap-4 transition-colors ${
                  visible
                    ? 'border-neutral-200 dark:border-neutral-800 bg-neutral-50/60 dark:bg-[#18181f]'
                    : 'border-neutral-200/70 dark:border-neutral-800/60 bg-neutral-100/60 dark:bg-[#111116] opacity-75'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    {visible ? (
                      <Eye className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                    )}
                    <h3 className="text-sm font-semibold text-neutral-950 dark:text-white truncate">
                      {item.label}
                    </h3>
                  </div>
                  <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={visible}
                  aria-label={`${visible ? 'Hide' : 'Show'} ${item.label}`}
                  onClick={() => toggleSection(item.key)}
                  className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                    visible ? 'bg-amber-500' : 'bg-neutral-300 dark:bg-neutral-700'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform transition-transform ${
                      visible ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
