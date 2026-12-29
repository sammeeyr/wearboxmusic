import { ArrowUpRight, Instagram, Mail, Phone } from 'lucide-react';
import { FOUNDER_PROFILE, Language } from '../data/content';

interface FounderSectionProps {
  language: Language;
}

const FOUNDER_COPY: Record<
  Language,
  {
    kicker: string;
    heading: string;
    bioLine: string;
    postsLabel: string;
    followersLabel: string;
    followingLabel: string;
    creditsTitle: string;
    followCta: string;
    websiteCta: string;
  }
> = {
  en: {
    kicker: 'Founder',
    heading: 'Demar Brown',
    bioLine: 'Music Director & Live Audio Engineer · New Jersey',
    postsLabel: 'posts',
    followersLabel: 'followers',
    followingLabel: 'following',
    creditsTitle: 'Selected live credits',
    followCta: 'Follow @demarkeyz',
    websiteCta: 'demarbrown.com',
  },
  es: {
    kicker: 'Fundador',
    heading: 'Demar Brown',
    bioLine: 'Director Musical e Ingeniero de Audio en Vivo · Nueva Jersey',
    postsLabel: 'publicaciones',
    followersLabel: 'seguidores',
    followingLabel: 'siguiendo',
    creditsTitle: 'Créditos destacados',
    followCta: 'Seguir a @demarkeyz',
    websiteCta: 'demarbrown.com',
  },
  fr: {
    kicker: 'Fondateur',
    heading: 'Demar Brown',
    bioLine: 'Directeur Musical & Ingénieur du Son Live · New Jersey',
    postsLabel: 'publications',
    followersLabel: 'abonnés',
    followingLabel: 'abonnements',
    creditsTitle: 'Crédits sélectionnés',
    followCta: 'Suivre @demarkeyz',
    websiteCta: 'demarbrown.com',
  },
  pt: {
    kicker: 'Fundador',
    heading: 'Demar Brown',
    bioLine: 'Diretor Musical & Engenheiro de Áudio ao Vivo · Nova Jersey',
    postsLabel: 'publicações',
    followersLabel: 'seguidores',
    followingLabel: 'seguindo',
    creditsTitle: 'Créditos selecionados',
    followCta: 'Seguir @demarkeyz',
    websiteCta: 'demarbrown.com',
  },
};

export function FounderSection({ language }: FounderSectionProps) {
  const copy = FOUNDER_COPY[language];

  return (
    <section
      id="founder"
      className="scroll-mt-20 py-20 sm:py-24 border-t border-neutral-200 dark:border-neutral-800/80"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Bio, verified Instagram stats, credits & direct contacts */}
          <div className="lg:col-span-7">
            <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
              {copy.kicker}
            </p>
            <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-950 dark:text-white leading-[1.1]">
              {copy.heading}
            </h2>
            <p className="mt-3 text-base text-neutral-700 dark:text-neutral-300 font-medium">
              {copy.bioLine}
            </p>

            {/* Real Instagram metrics from attached profile screenshot */}
            <div className="mt-6 flex flex-wrap items-center gap-6 border-t border-b border-neutral-200 dark:border-neutral-800 py-4 text-sm">
              <div>
                <span className="font-mono font-semibold tabular-nums text-neutral-950 dark:text-white">
                  {FOUNDER_PROFILE.posts}
                </span>{' '}
                <span className="text-neutral-500 dark:text-neutral-400">{copy.postsLabel}</span>
              </div>
              <div>
                <span className="font-mono font-semibold tabular-nums text-neutral-950 dark:text-white">
                  {FOUNDER_PROFILE.followers}
                </span>{' '}
                <span className="text-neutral-500 dark:text-neutral-400">{copy.followersLabel}</span>
              </div>
              <div>
                <span className="font-mono font-semibold tabular-nums text-neutral-950 dark:text-white">
                  {FOUNDER_PROFILE.following}
                </span>{' '}
                <span className="text-neutral-500 dark:text-neutral-400">{copy.followingLabel}</span>
              </div>
            </div>

            {/* Verified live sound & mixing credits */}
            <div className="mt-6">
              <h3 className="text-xs font-semibold tracking-wide text-neutral-500 dark:text-neutral-400">
                {copy.creditsTitle}
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm text-neutral-800 dark:text-neutral-200">
                {FOUNDER_PROFILE.credits.map((credit) => (
                  <li key={credit.title} className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-2">
                    <span className="font-semibold text-neutral-950 dark:text-white">
                      {credit.title}
                    </span>
                    <span aria-hidden="true" className="hidden sm:inline text-neutral-400">
                      ·
                    </span>
                    <span className="text-neutral-600 dark:text-neutral-400">
                      {credit.role}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Direct contact info from Instagram profile */}
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-neutral-700 dark:text-neutral-300">
              <a
                href={`tel:${FOUNDER_PROFILE.phoneRaw}`}
                className="inline-flex items-center gap-1.5 hover:text-amber-600 dark:hover:text-amber-400 transition-colors font-mono tabular-nums"
              >
                <Phone className="h-3.5 w-3.5 text-amber-500" />
                <span>{FOUNDER_PROFILE.phoneDisplay}</span>
              </a>
              <a
                href={`mailto:${FOUNDER_PROFILE.email}`}
                className="inline-flex items-center gap-1.5 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
              >
                <Mail className="h-3.5 w-3.5 text-amber-500" />
                <span>{FOUNDER_PROFILE.email}</span>
              </a>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href={FOUNDER_PROFILE.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
              >
                <Instagram className="h-4 w-4" />
                <span>{copy.followCta}</span>
              </a>
              <a
                href={FOUNDER_PROFILE.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-md border border-neutral-300 dark:border-neutral-700 text-sm font-medium text-neutral-900 dark:text-neutral-100 hover:border-amber-500 transition-colors whitespace-nowrap shrink-0"
              >
                <span>{copy.websiteCta}</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Right: Extracted Founder Portrait */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="w-full max-w-sm aspect-[4/5] rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-black">
              <img
                src={FOUNDER_PROFILE.portrait}
                alt="Demar Brown — Founder & Live Audio Engineer, MusicBox Productions"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
