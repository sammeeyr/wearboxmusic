import { Plus, Trash2 } from 'lucide-react';
import { SiteEventItem, SiteReelItem } from '../lib/siteConfig';
import { MediaUploadField } from './MediaUploadField';

interface EventsReelsAdminPageProps {
  events: SiteEventItem[];
  reels: SiteReelItem[];
  onEventsChange: (next: SiteEventItem[]) => void;
  onReelsChange: (next: SiteReelItem[]) => void;
}

const inputCls =
  'mt-1 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#16161b] px-3 py-2 text-sm text-neutral-950 dark:text-neutral-100 placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500';
const labelCls = 'block text-xs font-medium text-neutral-600 dark:text-neutral-400';

export function EventsReelsAdminPage({
  events,
  reels,
  onEventsChange,
  onReelsChange,
}: EventsReelsAdminPageProps) {
  const updateEvent = (idx: number, patch: Partial<SiteEventItem>) => {
    onEventsChange(events.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  };

  const addEvent = () => {
    onEventsChange([
      {
        id: `event-${Date.now()}`,
        title: 'New Event',
        dateLabel: 'TBD',
        location: 'New Jersey',
        category: 'Live Event',
        status: 'upcoming',
        description: 'Event details and booking information.',
        image: '/assets/musicbox/home_featured.jpg',
        imageAlt: 'MusicBox Productions event cover photo',
        ctaLabel: 'Request Quote',
        ctaUrl: '#contact',
      },
      ...events,
    ]);
  };

  const removeEvent = (idx: number) => {
    onEventsChange(events.filter((_, i) => i !== idx));
  };

  const updateReel = (idx: number, patch: Partial<SiteReelItem>) => {
    onReelsChange(reels.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  };

  const addReel = () => {
    onReelsChange([
      ...reels,
      {
        id: `reel-${Date.now()}`,
        title: 'New Reel',
        caption: 'Short highlight video caption.',
        duration: '0:15',
        videoUrl: '',
        posterUrl: '/assets/musicbox/reel_soundguy_poster.jpg',
        alt: 'MusicBox Productions video reel poster',
        ctaLabel: '',
        ctaUrl: '',
      },
    ]);
  };

  const removeReel = (idx: number) => {
    onReelsChange(reels.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-semibold text-neutral-950 dark:text-white">
          Events &amp; Reels
        </h1>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
          Manage upcoming/past events and vertical video reels shown in the gallery. Click Save &amp; Publish to apply live.
        </p>
      </div>

      {/* Events */}
      <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-lg font-semibold text-neutral-950 dark:text-white">
            Events ({events.length})
          </h2>
          <button
            type="button"
            onClick={addEvent}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-semibold cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Event</span>
          </button>
        </div>

        <div className="space-y-5">
          {events.map((ev, idx) => (
            <div
              key={ev.id}
              className="rounded-lg border border-neutral-200 dark:border-neutral-800 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-neutral-500">Event {idx + 1}</span>
                <button
                  type="button"
                  aria-label="Delete event"
                  onClick={() => removeEvent(idx)}
                  className="text-neutral-400 hover:text-red-500 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className={labelCls}>
                  Title
                  <input
                    className={inputCls}
                    value={ev.title}
                    onChange={(e) => updateEvent(idx, { title: e.target.value })}
                  />
                </label>
                <label className={labelCls}>
                  Status
                  <select
                    className={inputCls}
                    value={ev.status}
                    onChange={(e) =>
                      updateEvent(idx, {
                        status: e.target.value as SiteEventItem['status'],
                      })
                    }
                  >
                    <option value="upcoming">Upcoming</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="past">Past</option>
                  </select>
                </label>
                <label className={labelCls}>
                  Date label
                  <input
                    className={inputCls}
                    value={ev.dateLabel}
                    onChange={(e) => updateEvent(idx, { dateLabel: e.target.value })}
                  />
                </label>
                <label className={labelCls}>
                  Location
                  <input
                    className={inputCls}
                    value={ev.location}
                    onChange={(e) => updateEvent(idx, { location: e.target.value })}
                  />
                </label>
                <label className={labelCls}>
                  Category
                  <input
                    className={inputCls}
                    value={ev.category}
                    onChange={(e) => updateEvent(idx, { category: e.target.value })}
                  />
                </label>
                <div className="sm:col-span-2">
                  <MediaUploadField
                    label="Event Cover Image"
                    value={ev.image}
                    alt={ev.imageAlt}
                    kind="image"
                    aspectClass="aspect-[16/10]"
                    maxWidth={960}
                    targetMaxBytes={65_000}
                    onChange={(nextUrl) => updateEvent(idx, { image: nextUrl })}
                  />
                </div>
                <label className={labelCls}>
                  CTA Label
                  <input
                    className={inputCls}
                    value={ev.ctaLabel}
                    onChange={(e) => updateEvent(idx, { ctaLabel: e.target.value })}
                  />
                </label>
                <label className={labelCls}>
                  CTA URL (#contact, #book, #store, or https://...)
                  <input
                    className={inputCls}
                    value={ev.ctaUrl}
                    onChange={(e) => updateEvent(idx, { ctaUrl: e.target.value })}
                  />
                </label>
              </div>
              <label className={labelCls}>
                Image alt text (SEO)
                <input
                  className={inputCls}
                  value={ev.imageAlt}
                  onChange={(e) => updateEvent(idx, { imageAlt: e.target.value })}
                />
              </label>
              <label className={labelCls}>
                Description
                <textarea
                  rows={2}
                  className={inputCls}
                  value={ev.description}
                  onChange={(e) => updateEvent(idx, { description: e.target.value })}
                />
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Reels */}
      <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-lg font-semibold text-neutral-950 dark:text-white">
            Gallery Reels ({reels.length})
          </h2>
          <button
            type="button"
            onClick={addReel}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-semibold cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Reel</span>
          </button>
        </div>

        <div className="space-y-5">
          {reels.map((reel, idx) => (
            <div
              key={reel.id}
              className="rounded-lg border border-neutral-200 dark:border-neutral-800 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-neutral-500">Reel {idx + 1}</span>
                <button
                  type="button"
                  aria-label="Delete reel"
                  onClick={() => removeReel(idx)}
                  className="text-neutral-400 hover:text-red-500 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className={labelCls}>
                  Title
                  <input
                    className={inputCls}
                    value={reel.title}
                    onChange={(e) => updateReel(idx, { title: e.target.value })}
                  />
                </label>
                <label className={labelCls}>
                  Duration (e.g. 0:32)
                  <input
                    className={inputCls}
                    value={reel.duration}
                    onChange={(e) => updateReel(idx, { duration: e.target.value })}
                  />
                </label>
                <div className="sm:col-span-2">
                  <MediaUploadField
                    label="Reel Video / Embed (MP4, WebM, YouTube, or Vimeo)"
                    value={reel.videoUrl}
                    posterValue={reel.posterUrl}
                    alt={reel.alt}
                    kind="video"
                    aspectClass="aspect-[9/16]"
                    onChange={(nextUrl) => updateReel(idx, { videoUrl: nextUrl })}
                    onPosterGenerated={(posterDataUrl) =>
                      updateReel(idx, { posterUrl: posterDataUrl })
                    }
                  />
                </div>
                <div className="sm:col-span-2">
                  <MediaUploadField
                    label="Reel Poster Thumbnail"
                    value={reel.posterUrl}
                    alt={reel.alt}
                    kind="image"
                    aspectClass="aspect-[9/16]"
                    maxWidth={720}
                    targetMaxBytes={55_000}
                    onChange={(nextUrl) => updateReel(idx, { posterUrl: nextUrl })}
                  />
                </div>
                <label className={labelCls}>
                  Link Label (optional)
                  <input
                    className={inputCls}
                    value={reel.ctaLabel ?? ''}
                    onChange={(e) => updateReel(idx, { ctaLabel: e.target.value })}
                  />
                </label>
                <label className={labelCls}>
                  Link URL (optional)
                  <input
                    className={inputCls}
                    value={reel.ctaUrl ?? ''}
                    onChange={(e) => updateReel(idx, { ctaUrl: e.target.value })}
                  />
                </label>
              </div>
              <label className={labelCls}>
                Caption
                <input
                  className={inputCls}
                  value={reel.caption}
                  onChange={(e) => updateReel(idx, { caption: e.target.value })}
                />
              </label>
              <label className={labelCls}>
                Poster alt text (SEO)
                <input
                  className={inputCls}
                  value={reel.alt}
                  onChange={(e) => updateReel(idx, { alt: e.target.value })}
                />
              </label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
