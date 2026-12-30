import {
  Film,
  Image as ImageIcon,
  Layers,
  Move,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { ChangeEvent, PointerEvent as ReactPointerEvent, useRef, useState } from 'react';
import {
  compressImageFileToDataUrl,
  DEFAULT_HERO_LOOP_IMAGES,
  DEFAULT_HERO_MEDIA,
  HeroMediaMode,
  HeroMediaSettings,
  HeroMotionSpeed,
  isSafeMediaImageUrl,
  normalizeHeroMedia,
  parseHeroVideoSource,
} from '../lib/heroMedia';
import { SiteHeroConfig } from '../lib/siteConfig';
import { HeroMediaStage } from './HeroMediaStage';

interface HeroMediaEditorProps {
  hero: SiteHeroConfig;
  onChange: (next: SiteHeroConfig) => void;
}

const LIBRARY_PRESETS: { label: string; src: string }[] = [
  { label: 'Sunset Concert Crowd', src: '/assets/musicbox/home_1.jpg' },
  { label: 'MBP Festival Stage', src: '/assets/musicbox/home_featured.jpg' },
  { label: 'Digital Mixing Console', src: '/assets/musicbox/home_mixer.jpg' },
  { label: 'Sanctuary Speaker Cluster', src: '/assets/musicbox/install_photo2.jpg' },
  { label: 'Steele Memorial Church', src: '/assets/musicbox/home_install_card.jpg' },
  { label: 'Jazz Stage Backline', src: '/assets/musicbox/jazz_backline.jpg' },
];

const LOOK_PRESETS: { label: string; values: Partial<HeroMediaSettings> }[] = [
  {
    label: 'Concert Punch',
    values: { contrast: 118, brightness: 102, saturation: 124, zoom: 108, stageOverlay: true },
  },
  {
    label: 'Warm Stage',
    values: { contrast: 112, brightness: 98, saturation: 132, zoom: 112, stageOverlay: true },
  },
  {
    label: 'Crisp Studio',
    values: { contrast: 108, brightness: 104, saturation: 104, zoom: 102, stageOverlay: false },
  },
  {
    label: 'Reset',
    values: {
      contrast: 100,
      brightness: 100,
      saturation: 100,
      zoom: 100,
      cropX: 50,
      cropY: 50,
      fit: 'cover',
      stageOverlay: false,
    },
  },
];

const inputCls =
  'mt-1 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#16161b] px-3 py-2 text-sm text-neutral-950 dark:text-neutral-100 placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500';
const labelCls = 'block text-xs font-medium text-neutral-600 dark:text-neutral-400';

export function HeroMediaEditor({ hero, onChange }: HeroMediaEditorProps) {
  const settings = normalizeHeroMedia(hero.media);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const dragStateRef = useRef<{ startX: number; startY: number; cropX: number; cropY: number } | null>(
    null,
  );

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadNote, setUploadNote] = useState('');
  const [newLoopUrl, setNewLoopUrl] = useState('');
  const [dragging, setDragging] = useState(false);

  const updateMedia = (patch: Partial<HeroMediaSettings>) => {
    onChange({
      ...hero,
      media: { ...settings, ...patch },
    });
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>, target: 'primary' | 'loop') => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    setUploadError('');
    setUploadNote('');
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      const kb = Math.round((dataUrl.length * 0.75) / 1024);
      if (target === 'loop') {
        const nextLoop = [...settings.loopImages, dataUrl].slice(-6);
        updateMedia({ mode: 'loop', loopImages: nextLoop });
        setUploadNote(`Added to looping reel (${kb} KB). Save & Publish to go live.`);
      } else {
        onChange({
          ...hero,
          image: dataUrl,
          media: { ...settings, mode: 'image' },
        });
        setUploadNote(`Image ready (${kb} KB optimized). Save & Publish to go live.`);
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to process image.');
    } finally {
      setUploading(false);
    }
  };

  const handleVideoFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadError('');
    setUploadNote('');
    if (!file.type.startsWith('video/')) {
      setUploadError('Please choose an MP4, WebM, or MOV video file.');
      return;
    }
    const maxPreviewBytes = 35 * 1024 * 1024;
    if (file.size > maxPreviewBytes) {
      setUploadError('File is over 35 MB. Upload to YouTube, Vimeo, or cloud storage and paste the link below.');
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    updateMedia({ mode: 'video', videoUrl: previewUrl });
    setUploadNote(
      'Local preview loaded. Note: video files cannot be stored inside Firestore—upload to YouTube, Vimeo, or your host and paste the URL below before publishing live.',
    );
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      cropX: settings.cropX,
      cropY: settings.cropY,
    };
    setDragging(true);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const start = dragStateRef.current;
    if (!start) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = ((e.clientX - start.startX) / Math.max(rect.width, 1)) * 100;
    const dy = ((e.clientY - start.startY) / Math.max(rect.height, 1)) * 100;
    const nextX = Math.min(100, Math.max(0, Math.round(start.cropX - dx)));
    const nextY = Math.min(100, Math.max(0, Math.round(start.cropY - dy)));
    updateMedia({ cropX: nextX, cropY: nextY });
  };

  const handlePointerUp = () => {
    dragStateRef.current = null;
    setDragging(false);
  };

  const parsedVideo =
    settings.mode === 'video' && settings.videoUrl.trim()
      ? parseHeroVideoSource(settings.videoUrl)
      : null;

  const modes: { id: HeroMediaMode; label: string; icon: typeof Layers }[] = [
    { id: 'loop', label: 'Looping Reel', icon: Layers },
    { id: 'image', label: 'Single Image', icon: ImageIcon },
    { id: 'video', label: 'Video / Embed', icon: Film },
  ];

  const speeds: HeroMotionSpeed[] = ['slow', 'medium', 'fast'];

  return (
    <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-neutral-950 dark:text-white">
            Hero Media &amp; Visual Studio
          </h2>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            Upload or embed an image/video, choose a GIF-style loop, drag the preview to crop, and tune zoom and contrast.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-neutral-100 dark:bg-[#1b1b21]">
          {modes.map((m) => {
            const Icon = m.icon;
            const active = settings.mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => updateMedia({ mode: m.id })}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-[#2a2a33] text-neutral-950 dark:text-white shadow-sm'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Interactive Crop/Zoom/Contrast Preview */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3 text-xs text-neutral-500 dark:text-neutral-400">
          <span className="inline-flex items-center gap-1.5">
            <Move className="h-3.5 w-3.5 text-amber-500" />
            <span>Drag preview to adjust crop focal point</span>
          </span>
          <span className="font-mono tabular-nums">
            Crop {settings.cropX}%, {settings.cropY}% · Zoom {settings.zoom}% · Contrast {settings.contrast}%
          </span>
        </div>

        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`relative aspect-[16/9] w-full rounded-lg overflow-hidden border border-neutral-300 dark:border-neutral-700 bg-neutral-950 touch-none ${
            dragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          <HeroMediaStage
            image={hero.image}
            imageAlt={hero.imageAlt}
            media={settings}
            interactivePreview
            className="h-full w-full pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute h-4 w-4 rounded-full border-2 border-amber-400 bg-black/40 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10"
            style={{ left: `${settings.cropX}%`, top: `${settings.cropY}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          {LOOK_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => updateMedia(preset.values)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-neutral-300 dark:border-neutral-700 text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:border-amber-500 hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer"
            >
              {preset.label === 'Reset' && <RotateCcw className="h-3 w-3" />}
              <span>{preset.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Mode-specific Media Source Controls */}
      {settings.mode === 'image' && (
        <div className="space-y-4 pt-2 border-t border-neutral-200 dark:border-neutral-800">
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={(e) => void handleImageUpload(e, 'primary')}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 text-xs font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? 'Optimizing...' : 'Upload Image / GIF'}</span>
            </button>
            <span className="text-xs text-neutral-500 dark:text-neutral-400">
              Auto-compressed to save directly to your site.
            </span>
          </div>

          <label className={labelCls}>
            Or Paste Image / GIF URL
            <input
              className={`${inputCls} font-mono`}
              placeholder="/assets/musicbox/home_1.jpg or https://..."
              value={hero.image}
              onChange={(e) => onChange({ ...hero, image: e.target.value })}
            />
          </label>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {LIBRARY_PRESETS.map((preset) => {
              const selected = hero.image === preset.src;
              return (
                <button
                  key={preset.src}
                  type="button"
                  onClick={() => onChange({ ...hero, image: preset.src })}
                  className={`group rounded-md overflow-hidden border text-left transition-all cursor-pointer ${
                    selected
                      ? 'border-amber-500 ring-2 ring-amber-500/40'
                      : 'border-neutral-200 dark:border-neutral-800 hover:border-amber-500/60'
                  }`}
                >
                  <div className="aspect-[4/3] bg-neutral-900 overflow-hidden">
                    <img
                      src={preset.src}
                      alt={preset.label}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {settings.mode === 'loop' && (
        <div className="space-y-4 pt-2 border-t border-neutral-200 dark:border-neutral-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
              Loop Frames ({settings.loopImages.length}/6)
            </p>
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={(e) => void handleImageUpload(e, 'loop')}
              />
              <button
                type="button"
                disabled={uploading || settings.loopImages.length >= 6}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 text-xs font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>{uploading ? 'Optimizing...' : 'Upload Frame'}</span>
              </button>
              <button
                type="button"
                onClick={() => updateMedia({ loopImages: [...DEFAULT_HERO_LOOP_IMAGES] })}
                className="px-2.5 py-1.5 rounded-md border border-neutral-300 dark:border-neutral-700 text-xs text-neutral-600 dark:text-neutral-300 hover:border-amber-500 cursor-pointer"
              >
                Default Frames
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {settings.loopImages.map((src, idx) => (
              <div
                key={`${idx}-${src.slice(0, 24)}`}
                className="relative rounded-md overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-neutral-900 aspect-[16/10]"
              >
                <img src={src} alt={`Loop frame ${idx + 1}`} className="h-full w-full object-cover" />
                <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/75 font-mono text-xs tabular-nums text-white">
                  {idx + 1}
                </span>
                {settings.loopImages.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Remove frame ${idx + 1}`}
                    onClick={() =>
                      updateMedia({
                        loopImages: settings.loopImages.filter((_, i) => i !== idx),
                      })
                    }
                    className="absolute top-1.5 right-1.5 h-6 w-6 rounded bg-black/75 text-white hover:bg-red-600 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              className="flex-1 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#16161b] px-3 py-2 font-mono text-xs text-neutral-950 dark:text-neutral-100 placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              placeholder="Add frame image URL (/assets/... or https://...)"
              value={newLoopUrl}
              onChange={(e) => setNewLoopUrl(e.target.value)}
            />
            <button
              type="button"
              disabled={!isSafeMediaImageUrl(newLoopUrl) || settings.loopImages.length >= 6}
              onClick={() => {
                updateMedia({ loopImages: [...settings.loopImages, newLoopUrl.trim()].slice(0, 6) });
                setNewLoopUrl('');
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md border border-neutral-300 dark:border-neutral-700 text-xs font-medium hover:border-amber-500 disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add URL</span>
            </button>
          </div>
        </div>
      )}

      {settings.mode === 'video' && (
        <div className="space-y-4 pt-2 border-t border-neutral-200 dark:border-neutral-800">
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={videoInputRef}
              type="file"
              accept="video/mp4,video/webm,video/quicktime"
              className="hidden"
              onChange={handleVideoFile}
            />
            <button
              type="button"
              onClick={() => videoInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 text-xs font-semibold hover:opacity-90 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Preview Local Video</span>
            </button>
            <button
              type="button"
              onClick={() =>
                updateMedia({
                  videoUrl:
                    '/assets/aistudio/SnapInsta.to_AQMuqzDz3nrY2Dp81qUK_bWTsqr06qx5aW30XRYR1aJa6-SJ6f4vkYP4Y8Tu9WqrYUYBiK4eUebc4CZNwXfYSISoi2qn93ryHYuBn6s_587ee92a.mp4',
                })
              }
              className="px-3 py-2 rounded-md border border-neutral-300 dark:border-neutral-700 text-xs font-medium hover:border-amber-500 cursor-pointer"
            >
              Use Uploaded Trailer
            </button>
          </div>

          <label className={labelCls}>
            Video URL or Embed Snippet (Direct MP4/WebM, YouTube, Vimeo, or iframe code)
            <textarea
              rows={2}
              className={`${inputCls} font-mono text-xs`}
              placeholder="https://www.youtube.com/watch?v=...  or  https://vimeo.com/...  or  https://.../loop.mp4"
              value={settings.videoUrl}
              onChange={(e) => updateMedia({ videoUrl: e.target.value })}
            />
          </label>

          {settings.videoUrl.trim() && parsedVideo?.kind === 'invalid' && (
            <p className="text-xs text-red-600 dark:text-red-400">
              Enter a valid HTTPS video URL, YouTube link, Vimeo link, or iframe embed snippet.
            </p>
          )}
          {parsedVideo && parsedVideo.kind !== 'invalid' && (
            <p className="text-xs text-emerald-600 dark:text-emerald-400">
              Detected {parsedVideo.provider === 'youtube' ? 'YouTube embed' : parsedVideo.provider === 'vimeo' ? 'Vimeo embed' : 'direct looping video'}. Audio stays muted for smooth auto-loop playback.
            </p>
          )}
          {settings.videoUrl.startsWith('blob:') && (
            <p className="text-xs text-amber-600 dark:text-amber-400">
              This is a browser-only preview. Replace with a hosted MP4/WebM, YouTube, or Vimeo URL before publishing so visitors can see it.
            </p>
          )}
        </div>
      )}

      {uploadError && (
        <p className="text-xs text-red-600 dark:text-red-400">{uploadError}</p>
      )}
      {uploadNote && (
        <p className="text-xs text-amber-700 dark:text-amber-300">{uploadNote}</p>
      )}

      {/* Sliders: Contrast, Brightness, Saturation, Zoom, Crop X/Y */}
      <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
        <label className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-neutral-700 dark:text-neutral-300">Contrast</span>
            <span className="font-mono tabular-nums text-neutral-500">{settings.contrast}%</span>
          </div>
          <input
            type="range"
            min={60}
            max={180}
            value={settings.contrast}
            onChange={(e) => updateMedia({ contrast: Number(e.target.value) })}
            className="w-full accent-amber-500 cursor-pointer"
          />
        </label>

        <label className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-neutral-700 dark:text-neutral-300">Zoom</span>
            <span className="font-mono tabular-nums text-neutral-500">{settings.zoom}%</span>
          </div>
          <input
            type="range"
            min={100}
            max={220}
            value={settings.zoom}
            onChange={(e) => updateMedia({ zoom: Number(e.target.value) })}
            className="w-full accent-amber-500 cursor-pointer"
          />
        </label>

        <label className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-neutral-700 dark:text-neutral-300">Brightness</span>
            <span className="font-mono tabular-nums text-neutral-500">{settings.brightness}%</span>
          </div>
          <input
            type="range"
            min={60}
            max={140}
            value={settings.brightness}
            onChange={(e) => updateMedia({ brightness: Number(e.target.value) })}
            className="w-full accent-amber-500 cursor-pointer"
          />
        </label>

        <label className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-neutral-700 dark:text-neutral-300">Saturation</span>
            <span className="font-mono tabular-nums text-neutral-500">{settings.saturation}%</span>
          </div>
          <input
            type="range"
            min={50}
            max={160}
            value={settings.saturation}
            onChange={(e) => updateMedia({ saturation: Number(e.target.value) })}
            className="w-full accent-amber-500 cursor-pointer"
          />
        </label>

        <label className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-neutral-700 dark:text-neutral-300">Crop Horizontal</span>
            <span className="font-mono tabular-nums text-neutral-500">{settings.cropX}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={settings.cropX}
            onChange={(e) => updateMedia({ cropX: Number(e.target.value) })}
            className="w-full accent-amber-500 cursor-pointer"
          />
        </label>

        <label className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-neutral-700 dark:text-neutral-300">Crop Vertical</span>
            <span className="font-mono tabular-nums text-neutral-500">{settings.cropY}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={settings.cropY}
            onChange={(e) => updateMedia({ cropY: Number(e.target.value) })}
            className="w-full accent-amber-500 cursor-pointer"
          />
        </label>
      </div>

      {/* Motion, Speed, Fit, and Stage Glow */}
      <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-5 text-xs">
          <label className="inline-flex items-center gap-2 cursor-pointer text-neutral-700 dark:text-neutral-300">
            <input
              type="checkbox"
              checked={settings.motionLoop}
              onChange={(e) => updateMedia({ motionLoop: e.target.checked })}
              className="accent-amber-500 h-4 w-4 cursor-pointer"
            />
            <span>Looping motion (GIF effect)</span>
          </label>

          <label className="inline-flex items-center gap-2 cursor-pointer text-neutral-700 dark:text-neutral-300">
            <input
              type="checkbox"
              checked={settings.stageOverlay}
              onChange={(e) => updateMedia({ stageOverlay: e.target.checked })}
              className="accent-amber-500 h-4 w-4 cursor-pointer"
            />
            <span>Stage lighting sheen</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="inline-flex items-center gap-1 p-0.5 rounded-md bg-neutral-100 dark:bg-[#1b1b21]">
            {speeds.map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => updateMedia({ motionSpeed: sp })}
                className={`px-2.5 py-1 rounded capitalize transition-colors cursor-pointer ${
                  settings.motionSpeed === sp
                    ? 'bg-white dark:bg-[#2a2a33] text-neutral-950 dark:text-white font-medium shadow-sm'
                    : 'text-neutral-500 dark:text-neutral-400'
                }`}
              >
                {sp}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1 p-0.5 rounded-md bg-neutral-100 dark:bg-[#1b1b21]">
            {(['cover', 'contain'] as const).map((fit) => (
              <button
                key={fit}
                type="button"
                onClick={() => updateMedia({ fit })}
                className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                  settings.fit === fit
                    ? 'bg-white dark:bg-[#2a2a33] text-neutral-950 dark:text-white font-medium shadow-sm'
                    : 'text-neutral-500 dark:text-neutral-400'
                }`}
              >
                {fit === 'cover' ? 'Fill Crop' : 'Fit Frame'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* SEO Alt Text */}
      <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800 flex flex-wrap items-end justify-between gap-4">
        <label className={`${labelCls} flex-1 min-w-[220px]`}>
          Hero Media Alt Text (SEO)
          <input
            className={inputCls}
            value={hero.imageAlt}
            onChange={(e) => onChange({ ...hero, imageAlt: e.target.value })}
          />
        </label>
        <button
          type="button"
          onClick={() => updateMedia({ ...DEFAULT_HERO_MEDIA })}
          className="px-3 py-2 rounded-md border border-neutral-300 dark:border-neutral-700 text-xs text-neutral-600 dark:text-neutral-300 hover:border-amber-500 cursor-pointer whitespace-nowrap shrink-0"
        >
          Restore Reel Defaults
        </button>
      </div>
    </div>
  );
}
