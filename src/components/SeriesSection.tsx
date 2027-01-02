import { ArrowUpRight, Instagram, Play } from 'lucide-react';
import { Language, MEDIA_ASSETS } from '../data/content';
import { sanitizeHref } from '../lib/safeUrl';
import { SiteSeriesConfig } from '../lib/siteConfig';

interface SeriesSectionProps {
  language: Language;
  seriesOverride?: SiteSeriesConfig;
}

const SERIES_COPY: Record<
  Language,
  {
    kicker: string;
    heading: string;
    lead: string;
    body: string;
    episode1Label: string;
    episode1Title: string;
    episode1Status: string;
    episode2Label: string;
    episode2Title: string;
    episode2Status: string;
    watchCta: string;
    followCta: string;
    cardCaption: string;
    cardSub: string;
    imageAlt: string;
  }
> = {
  en: {
    kicker: 'Series',
    heading: 'Sound Guy: The Last Engineer',
    lead: 'Every event has a problem. Every problem needs a solution. And somehow, they always call the sound guy.',
    body: 'Where live production meets comedy. If you have ever worked in sound, lighting, video, church production, or live events, you already know—you cannot make this stuff up. Share Episode 1 with your crew and subscribe before Episode 2 drops.',
    episode1Label: 'Episode 1',
    episode1Title: 'Now streaming on YouTube and Instagram',
    episode1Status: 'Watch',
    episode2Label: 'Episode 2',
    episode2Title: 'Next behind-the-scenes episode in production',
    episode2Status: 'Coming soon',
    watchCta: 'Watch on YouTube',
    followCta: 'Follow @SoundGuyTLE',
    cardCaption: 'Episode 1',
    cardSub: 'Saving the world, one sound check at a time.',
    imageAlt: 'Live digital mixing console representing Sound Guy: The Last Engineer comedy series',
  },
  es: {
    kicker: 'Serie',
    heading: 'Sound Guy: The Last Engineer',
    lead: 'Cada evento tiene un problema. Cada problema necesita una solución. Y de alguna manera, siempre llaman al técnico de sonido.',
    body: 'Donde la producción en vivo se encuentra con la comedia. Si alguna vez trabajaste en audio, iluminación, video, iglesia o eventos en vivo, sabes que esto no se inventa. Comparte el Episodio 1 con tu equipo y suscríbete para el Episodio 2.',
    episode1Label: 'Episodio 1',
    episode1Title: 'Disponible en YouTube e Instagram',
    episode1Status: 'Ver ahora',
    episode2Label: 'Episodio 2',
    episode2Title: 'Próximo episodio detrás de escena en camino',
    episode2Status: 'Próximamente',
    watchCta: 'Ver en YouTube',
    followCta: 'Seguir a @SoundGuyTLE',
    cardCaption: 'Episodio 1',
    cardSub: 'Salvando el mundo, una prueba de sonido a la vez.',
    imageAlt: 'Consola de mezcla en vivo representando la serie Sound Guy: The Last Engineer',
  },
  fr: {
    kicker: 'Série',
    heading: 'Sound Guy: The Last Engineer',
    lead: 'Chaque événement a un problème. Chaque problème a une solution. Et curieusement, on appelle toujours l’ingé son.',
    body: 'Quand la production live rencontre la comédie. Si vous avez déjà travaillé dans le son, la lumière, la vidéo ou l’événementiel, vous savez que ça ne s’invente pas. Partagez l’épisode 1 avec votre équipe.',
    episode1Label: 'Épisode 1',
    episode1Title: 'Disponible sur YouTube et Instagram',
    episode1Status: 'Regarder',
    episode2Label: 'Épisode 2',
    episode2Title: 'Prochain épisode en préparation',
    episode2Status: 'Bientôt',
    watchCta: 'Voir sur YouTube',
    followCta: 'Suivre @SoundGuyTLE',
    cardCaption: 'Épisode 1',
    cardSub: 'Sauver le monde, un sound check à la fois.',
    imageAlt: 'Console de mixage live illustrant la série Sound Guy: The Last Engineer',
  },
  pt: {
    kicker: 'Série',
    heading: 'Sound Guy: The Last Engineer',
    lead: 'Todo evento tem um problema. Todo problema precisa de solução. E de algum jeito, sempre chamam o técnico de som.',
    body: 'Onde a produção ao vivo encontra a comédia. Se você já trabalhou com som, luz, vídeo, igreja ou eventos ao vivo, sabe que não dá para inventar essas histórias. Compartilhe o Episódio 1 com sua equipe.',
    episode1Label: 'Episódio 1',
    episode1Title: 'Disponível no YouTube e Instagram',
    episode1Status: 'Assistir',
    episode2Label: 'Episódio 2',
    episode2Title: 'Próximo episódio em produção',
    episode2Status: 'Em breve',
    watchCta: 'Assistir no YouTube',
    followCta: 'Seguir @SoundGuyTLE',
    cardCaption: 'Episódio 1',
    cardSub: 'Salvando o mundo, uma passagem de som por vez.',
    imageAlt: 'Mesa de som ao vivo representando a série Sound Guy: The Last Engineer',
  },
};

const YOUTUBE_URL = 'https://www.youtube.com/@SoundGuyTLE';
const INSTAGRAM_URL = 'https://www.instagram.com/soundguytle/';

export function SeriesSection({ language, seriesOverride }: SeriesSectionProps) {
  const baseCopy = SERIES_COPY[language];
  const copy =
    seriesOverride && language === 'en'
      ? {
          ...baseCopy,
          heading: seriesOverride.heading,
          lead: seriesOverride.lead,
          body: seriesOverride.body,
          episode1Label: seriesOverride.episode1Label,
          episode1Title: seriesOverride.episode1Title,
          episode2Label: seriesOverride.episode2Label,
          episode2Title: seriesOverride.episode2Title,
          cardCaption: seriesOverride.cardCaption,
          cardSub: seriesOverride.cardSub,
          imageAlt: seriesOverride.thumbnailAlt,
        }
      : baseCopy;
  const youtubeHref = sanitizeHref(seriesOverride?.youtubeUrl, YOUTUBE_URL);
  const instagramHref = sanitizeHref(seriesOverride?.instagramUrl, INSTAGRAM_URL);
  const thumbSrc = seriesOverride?.thumbnail || MEDIA_ASSETS.training;

  return (
    <section
      id="series"
      className="scroll-mt-20 py-20 sm:py-24 border-t border-neutral-200 dark:border-neutral-800/80 bg-neutral-100/70 dark:bg-[#111114]"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Series copy, episode list & real channel links */}
          <div className="lg:col-span-6">
            <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
              {copy.kicker}
            </p>
            <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-950 dark:text-white leading-[1.1]">
              {copy.heading}
            </h2>
            <p className="mt-4 text-base sm:text-lg font-medium text-neutral-900 dark:text-neutral-100 leading-snug">
              {copy.lead}
            </p>
            <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-neutral-600 dark:text-neutral-400">
              {copy.body}
            </p>

            {/* Clean hairline episode list */}
            <ul className="mt-7 divide-y divide-neutral-200 dark:divide-neutral-800 border-t border-b border-neutral-200 dark:border-neutral-800">
              <li>
                <a
                  href={youtubeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group py-4 flex items-center justify-between gap-4 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-neutral-950 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                      {copy.episode1Label}
                    </div>
                    <div className="mt-0.5 text-xs text-neutral-600 dark:text-neutral-400">
                      {copy.episode1Title}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400 whitespace-nowrap shrink-0">
                    <span>{copy.episode1Status}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </a>
              </li>
              <li className="py-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
                    {copy.episode2Label}
                  </div>
                  <div className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                    {copy.episode2Title}
                  </div>
                </div>
                <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400 whitespace-nowrap shrink-0">
                  {copy.episode2Status}
                </span>
              </li>
            </ul>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href={youtubeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-amber-500 hover:bg-amber-400 text-neutral-950 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>{copy.watchCta}</span>
              </a>
              <a
                href={instagramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-neutral-300 dark:border-neutral-700 text-sm font-medium text-neutral-900 dark:text-neutral-100 hover:border-amber-500 transition-colors whitespace-nowrap shrink-0"
              >
                <Instagram className="h-4 w-4" />
                <span>{copy.followCta}</span>
              </a>
            </div>
          </div>

          {/* Right: Linked Episode 1 visual card */}
          <div className="lg:col-span-6">
            <a
              href={youtubeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block aspect-[16/10] rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <img
                src={thumbSrc}
                alt={copy.imageAlt}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10 pointer-events-none"
              />

              <div className="absolute inset-0 flex items-center justify-center">
                <span className="h-14 w-14 rounded-full bg-amber-500 text-neutral-950 flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-105">
                  <Play className="h-6 w-6 fill-current ml-0.5" />
                </span>
              </div>

              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-amber-400">
                    {copy.cardCaption} · @SoundGuyTLE
                  </p>
                  <p className="mt-1 font-display text-base sm:text-lg font-semibold text-white leading-snug">
                    {copy.cardSub}
                  </p>
                </div>
                <ArrowUpRight className="h-5 w-5 text-white/80 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
