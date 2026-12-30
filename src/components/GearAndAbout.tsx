import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { LocalizedContent, MEDIA_ASSETS } from '../data/content';

interface GearAndAboutProps {
  gearContent: LocalizedContent['gearSection'];
  aboutContent: LocalizedContent['aboutSection'];
  onBookClick: () => void;
}

export function GearAndAbout({
  gearContent,
  aboutContent,
  onBookClick,
}: GearAndAboutProps) {
  const [selectedBrandIdx, setSelectedBrandIdx] = useState(0);
  const [gearImgFailed, setGearImgFailed] = useState(false);

  const activeBrand = gearContent.brands[selectedBrandIdx] ?? gearContent.brands[0];

  return (
    <>
      {/* Gear & Equipment Section */}
      <section
        id="gear"
        className="scroll-mt-20 py-20 sm:py-28 border-t border-neutral-200 dark:border-neutral-800/80"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  {gearContent.kicker}
                </p>
                <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-950 dark:text-white leading-[1.1]">
                  {gearContent.heading}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {gearContent.description}
                </p>

                {/* Interactive brand tabs */}
                <div
                  role="tablist"
                  aria-label="Equipment manufacturers"
                  className="mt-8 grid grid-cols-2 sm:grid-cols-4 border-b border-neutral-200 dark:border-neutral-800"
                >
                  {gearContent.brands.map((brand, idx) => {
                    const active = idx === selectedBrandIdx;
                    return (
                      <button
                        key={brand.name}
                        role="tab"
                        aria-selected={active}
                        type="button"
                        onClick={() => setSelectedBrandIdx(idx)}
                        className={`relative py-3 px-2 text-sm font-semibold text-left transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'text-neutral-950 dark:text-white'
                            : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200'
                        }`}
                      >
                        {brand.name}
                        <span
                          aria-hidden="true"
                          className={`absolute left-0 right-0 bottom-0 h-[2px] bg-amber-500 transition-transform duration-200 origin-left ${
                            active ? 'scale-x-100' : 'scale-x-0'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                {/* Selected brand specification panel */}
                <div className="mt-6 min-h-[120px]">
                  <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                    {activeBrand.category}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-semibold text-neutral-950 dark:text-white">
                    {activeBrand.name}
                  </h3>
                  <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {activeBrand.detail}
                  </p>
                  <p className="mt-3 text-xs text-neutral-500 dark:text-neutral-400">
                    {activeBrand.application}
                  </p>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-neutral-200 dark:border-neutral-800">
                <h3 className="font-display text-lg font-semibold text-neutral-950 dark:text-white">
                  {gearContent.spotlightTitle}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {gearContent.spotlightBody}
                </p>
                <button
                  type="button"
                  onClick={onBookClick}
                  className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-neutral-950 bg-amber-500 hover:bg-amber-400 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>{gearContent.spotlightCta}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[300px] lg:min-h-[460px] rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-white flex items-center justify-center p-6 sm:p-10">
                {gearImgFailed ? (
                  <div className="h-full w-full flex flex-col items-center justify-center p-8 text-center text-neutral-700">
                    <p className="font-display text-xl font-semibold">
                      RCF · Shure · Yamaha · Allen &amp; Heath
                    </p>
                  </div>
                ) : (
                  <img
                    src={MEDIA_ASSETS.gear}
                    alt="Midas PRO9 digital live audio console from MusicBox Productions"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setGearImgFailed(true)}
                    className="max-h-[420px] w-full object-contain"
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section
        id="about"
        className="scroll-mt-20 py-20 sm:py-28 border-t border-neutral-200 dark:border-neutral-800/80 bg-neutral-100/70 dark:bg-[#111114]"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                {aboutContent.kicker}
              </p>
              <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-950 dark:text-white leading-[1.1]">
                {aboutContent.heading}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-neutral-600 dark:text-neutral-400 max-w-2xl">
                {aboutContent.body1}
              </p>
              <p className="mt-4 text-base leading-relaxed text-neutral-600 dark:text-neutral-400 max-w-2xl">
                {aboutContent.body2}
              </p>
              <blockquote className="mt-8 pt-6 border-t border-neutral-300 dark:border-neutral-800 font-display text-xl sm:text-2xl font-medium text-neutral-900 dark:text-neutral-100 leading-snug max-w-2xl">
                {aboutContent.quoteLine}
              </blockquote>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-neutral-200 dark:border-neutral-800 pt-8 lg:pt-0 lg:pl-10">
              <div>
                <h3 className="text-xs font-semibold tracking-wide text-neutral-500 dark:text-neutral-400">
                  {aboutContent.sectorsTitle}
                </h3>
                <ul className="mt-4 divide-y divide-neutral-200 dark:divide-neutral-800">
                  {aboutContent.sectors.map((sector) => (
                    <li
                      key={sector}
                      className="py-3.5 text-sm sm:text-[15px] font-medium text-neutral-900 dark:text-neutral-100"
                    >
                      {sector}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={onBookClick}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>{aboutContent.reserveCta}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
