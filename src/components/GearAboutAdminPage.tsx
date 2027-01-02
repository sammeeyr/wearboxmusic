import { Plus, Trash2 } from 'lucide-react';
import { SiteAboutConfig, SiteGearBrand, SiteGearConfig } from '../lib/siteConfig';
import { MediaUploadField } from './MediaUploadField';

interface GearAboutAdminPageProps {
  gear: SiteGearConfig;
  about: SiteAboutConfig;
  onGearChange: (next: SiteGearConfig) => void;
  onAboutChange: (next: SiteAboutConfig) => void;
}

const inputCls =
  'mt-1 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#16161b] px-3 py-2 text-sm text-neutral-950 dark:text-neutral-100 placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500';
const labelCls = 'block text-xs font-medium text-neutral-600 dark:text-neutral-400';

export function GearAboutAdminPage({
  gear,
  about,
  onGearChange,
  onAboutChange,
}: GearAboutAdminPageProps) {
  const updateBrand = (idx: number, patch: Partial<SiteGearBrand>) => {
    onGearChange({
      ...gear,
      brands: gear.brands.map((b, i) => (i === idx ? { ...b, ...patch } : b)),
    });
  };

  const addBrand = () => {
    onGearChange({
      ...gear,
      brands: [
        ...gear.brands,
        {
          name: 'New Brand',
          category: 'Audio Systems',
          detail: 'Describe the gear line or capability.',
          application: 'Concerts, houses of worship, corporate events',
        },
      ],
    });
  };

  const removeBrand = (idx: number) => {
    onGearChange({
      ...gear,
      brands: gear.brands.filter((_, i) => i !== idx),
    });
  };

  const updateSector = (idx: number, value: string) => {
    onAboutChange({
      ...about,
      sectors: about.sectors.map((s, i) => (i === idx ? value : s)),
    });
  };

  const addSector = () => {
    onAboutChange({
      ...about,
      sectors: [...about.sectors, 'New Sector'],
    });
  };

  const removeSector = (idx: number) => {
    onAboutChange({
      ...about,
      sectors: about.sectors.filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="space-y-6">
      {/* Gear & Equipment Editor */}
      <section className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141419] p-6 space-y-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-neutral-950 dark:text-white">
            Gear &amp; Equipment
          </h2>
          <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
            Edit headings, console image, spotlight callout, and add or remove equipment brand tabs.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className={labelCls}>
            Kicker
            <input
              value={gear.kicker}
              onChange={(e) => onGearChange({ ...gear, kicker: e.target.value })}
              className={inputCls}
            />
          </label>
          <label className={labelCls}>
            Heading
            <input
              value={gear.heading}
              onChange={(e) => onGearChange({ ...gear, heading: e.target.value })}
              className={inputCls}
            />
          </label>
        </div>

        <label className={labelCls}>
          Description
          <textarea
            rows={2}
            value={gear.description}
            onChange={(e) => onGearChange({ ...gear, description: e.target.value })}
            className={inputCls}
          />
        </label>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <MediaUploadField
            label="Gear Showcase Image"
            kind="image"
            value={gear.image}
            onChange={(url) => onGearChange({ ...gear, image: url })}
            aspectClass="aspect-[4/3]"
          />
          <div className="space-y-3">
            <label className={labelCls}>
              Image Alt Text
              <input
                value={gear.imageAlt}
                onChange={(e) => onGearChange({ ...gear, imageAlt: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className={labelCls}>
              Spotlight Title
              <input
                value={gear.spotlightTitle}
                onChange={(e) => onGearChange({ ...gear, spotlightTitle: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className={labelCls}>
              Spotlight Body
              <textarea
                rows={2}
                value={gear.spotlightBody}
                onChange={(e) => onGearChange({ ...gear, spotlightBody: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className={labelCls}>
              Spotlight Button Label
              <input
                value={gear.spotlightCta}
                onChange={(e) => onGearChange({ ...gear, spotlightCta: e.target.value })}
                className={inputCls}
              />
            </label>
          </div>
        </div>

        <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-neutral-950 dark:text-white">
              Equipment Brand Tabs ({gear.brands.length})
            </h3>
            <button
              type="button"
              onClick={addBrand}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-semibold cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Brand</span>
            </button>
          </div>

          <div className="space-y-3">
            {gear.brands.map((brand, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-neutral-200 dark:border-neutral-800 p-4 space-y-3 bg-neutral-50/50 dark:bg-[#18181f]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-neutral-900 dark:text-white">
                    {brand.name || `Brand #${idx + 1}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeBrand(idx)}
                    aria-label={`Remove ${brand.name}`}
                    className="inline-flex items-center gap-1 text-xs text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className={labelCls}>
                    Brand Name
                    <input
                      value={brand.name}
                      onChange={(e) => updateBrand(idx, { name: e.target.value })}
                      className={inputCls}
                    />
                  </label>
                  <label className={labelCls}>
                    Category
                    <input
                      value={brand.category}
                      onChange={(e) => updateBrand(idx, { category: e.target.value })}
                      className={inputCls}
                    />
                  </label>
                </div>
                <label className={labelCls}>
                  Detail
                  <textarea
                    rows={2}
                    value={brand.detail}
                    onChange={(e) => updateBrand(idx, { detail: e.target.value })}
                    className={inputCls}
                  />
                </label>
                <label className={labelCls}>
                  Application / Use Cases
                  <input
                    value={brand.application}
                    onChange={(e) => updateBrand(idx, { application: e.target.value })}
                    className={inputCls}
                  />
                </label>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Editor */}
      <section className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141419] p-6 space-y-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-neutral-950 dark:text-white">
            About Section
          </h2>
          <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
            Update company narrative, editorial quote, served sectors list, and CTA text.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className={labelCls}>
            Kicker
            <input
              value={about.kicker}
              onChange={(e) => onAboutChange({ ...about, kicker: e.target.value })}
              className={inputCls}
            />
          </label>
          <label className={labelCls}>
            Heading
            <input
              value={about.heading}
              onChange={(e) => onAboutChange({ ...about, heading: e.target.value })}
              className={inputCls}
            />
          </label>
        </div>

        <label className={labelCls}>
          Paragraph 1
          <textarea
            rows={3}
            value={about.body1}
            onChange={(e) => onAboutChange({ ...about, body1: e.target.value })}
            className={inputCls}
          />
        </label>

        <label className={labelCls}>
          Paragraph 2
          <textarea
            rows={3}
            value={about.body2}
            onChange={(e) => onAboutChange({ ...about, body2: e.target.value })}
            className={inputCls}
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className={labelCls}>
            Editorial Quote Line
            <input
              value={about.quoteLine}
              onChange={(e) => onAboutChange({ ...about, quoteLine: e.target.value })}
              className={inputCls}
            />
          </label>
          <label className={labelCls}>
            CTA Button Label
            <input
              value={about.reserveCta}
              onChange={(e) => onAboutChange({ ...about, reserveCta: e.target.value })}
              className={inputCls}
            />
          </label>
        </div>

        <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className={`${labelCls} flex-1 min-w-[200px]`}>
              Sectors Heading
              <input
                value={about.sectorsTitle}
                onChange={(e) => onAboutChange({ ...about, sectorsTitle: e.target.value })}
                className={inputCls}
              />
            </label>
            <button
              type="button"
              onClick={addSector}
              className="mt-4 inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-semibold cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Sector</span>
            </button>
          </div>

          <div className="space-y-2">
            {about.sectors.map((sector, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  value={sector}
                  onChange={(e) => updateSector(idx, e.target.value)}
                  className={inputCls}
                />
                <button
                  type="button"
                  onClick={() => removeSector(idx)}
                  aria-label={`Remove ${sector}`}
                  className="mt-1 h-10 w-10 rounded-md inline-flex items-center justify-center text-red-600 dark:text-red-400 hover:bg-red-500/10 cursor-pointer shrink-0"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
