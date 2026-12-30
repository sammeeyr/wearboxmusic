import { Film, Image as ImageIcon, Play, Upload } from 'lucide-react';
import { ChangeEvent, useMemo, useRef, useState } from 'react';
import {
  compressImageFileToDataUrl,
  extractPosterFromVideoFile,
  parseHeroVideoSource,
} from '../lib/heroMedia';

interface MediaUploadFieldProps {
  label?: string;
  value: string;
  alt?: string;
  kind?: 'image' | 'video' | 'both';
  posterValue?: string;
  onChange: (nextUrl: string) => void;
  onPosterGenerated?: (posterDataUrl: string) => void;
  aspectClass?: string;
  maxWidth?: number;
  targetMaxBytes?: number;
  objectFit?: 'cover' | 'contain';
  lightBg?: boolean;
  placeholder?: string;
  compact?: boolean;
}

export function MediaUploadField({
  label,
  value,
  alt = 'Media preview',
  kind = 'image',
  posterValue,
  onChange,
  onPosterGenerated,
  aspectClass = 'aspect-[4/3]',
  maxWidth = 960,
  targetMaxBytes = 65_000,
  objectFit = 'cover',
  lightBg = false,
  placeholder,
  compact = false,
}: MediaUploadFieldProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const accept =
    kind === 'video'
      ? 'video/mp4,video/webm,video/quicktime'
      : kind === 'both'
        ? 'image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime'
        : 'image/jpeg,image/png,image/webp,image/gif';

  const parsedVideo = useMemo(() => {
    if (!value) return null;
    if (kind === 'image') return null;
    if (value.startsWith('data:image/')) return null;
    const isLikelyVideo =
      kind === 'video' ||
      value.startsWith('blob:') ||
      /\.(mp4|webm|mov|m4v|ogv)(\?.*)?$/i.test(value) ||
      /youtube\.com|youtu\.be|vimeo\.com|<iframe/i.test(value);
    if (!isLikelyVideo) return null;
    return parseHeroVideoSource(value);
  }, [value, kind]);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setBusy(true);
    setError('');
    setNotice('');

    try {
      if (file.type.startsWith('video/')) {
        if (kind === 'image') {
          throw new Error('This slot expects an image file (JPG, PNG, WebP, or GIF).');
        }
        if (file.size > 35 * 1024 * 1024) {
          throw new Error('Video exceeds 35 MB. Host it on YouTube, Vimeo, or cloud storage and paste the link.');
        }
        const blobUrl = URL.createObjectURL(file);
        onChange(blobUrl);
        if (onPosterGenerated) {
          try {
            const poster = await extractPosterFromVideoFile(file);
            onPosterGenerated(poster);
            setNotice('Preview ready & poster generated. Replace with a hosted URL before publishing live.');
          } catch {
            setNotice('Preview ready. Replace with a hosted MP4/YouTube/Vimeo URL before publishing live.');
          }
        } else {
          setNotice('Preview ready. Replace with a hosted MP4/YouTube/Vimeo URL before publishing live.');
        }
      } else if (file.type.startsWith('image/')) {
        if (kind === 'video') {
          throw new Error('This slot expects a video file (MP4, WebM, MOV) or embed link.');
        }
        const optimized = await compressImageFileToDataUrl(file, maxWidth, targetMaxBytes);
        const kb = Math.round((optimized.length * 0.75) / 1024);
        onChange(optimized);
        setNotice(`Optimized to ${kb} KB for fast loading.`);
      } else {
        throw new Error('Unsupported file format.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process file.');
    } finally {
      setBusy(false);
    }
  };

  const triggerUpload = () => {
    if (!busy) fileInputRef.current?.click();
  };

  const showVideoIcon = kind === 'video' || Boolean(parsedVideo && parsedVideo.kind !== 'invalid');
  const effectivePlaceholder =
    placeholder ??
    (kind === 'video'
      ? 'MP4/WebM URL, YouTube, Vimeo, or iframe embed'
      : kind === 'both'
        ? 'Image URL, video URL, or YouTube/Vimeo embed'
        : '/assets/... or https://...');

  const previewIsBlob = value.startsWith('blob:');
  const thumbSrc =
    kind === 'video' ? posterValue || '' : parsedVideo && parsedVideo.kind !== 'invalid' ? posterValue || '' : value;

  return (
    <div className="space-y-1.5">
      {label && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
            {label}
          </span>
          <span className="text-xs text-neutral-400 dark:text-neutral-500">
            Tap preview to upload
          </span>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => void handleFileChange(e)}
      />

      <div className={`flex ${compact ? 'flex-row items-center gap-3' : 'flex-col sm:flex-row sm:items-start gap-3'}`}>
        {/* Tap-on-image / video preview upload surface */}
        <button
          type="button"
          onClick={triggerUpload}
          title={kind === 'video' ? 'Tap to upload video preview' : 'Tap to upload image'}
          className={`group relative overflow-hidden rounded-md border border-neutral-300 dark:border-neutral-700 hover:border-amber-500 transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
            compact ? 'w-24 h-16' : `w-full sm:w-32 ${aspectClass}`
          } ${lightBg ? 'bg-white' : 'bg-neutral-900'}`}
        >
          {showVideoIcon && parsedVideo?.kind === 'video' && !posterValue ? (
            <video
              src={parsedVideo.src}
              muted
              playsInline
              preload="metadata"
              className="h-full w-full object-cover"
            />
          ) : thumbSrc ? (
            <img
              src={thumbSrc}
              alt={alt}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className={`h-full w-full ${objectFit === 'contain' ? 'object-contain p-1.5' : 'object-cover'}`}
            />
          ) : (
            <div className="h-full w-full flex flex-col items-center justify-center gap-1 text-neutral-400">
              {kind === 'video' ? <Film className="h-4 w-4" /> : <ImageIcon className="h-4 w-4" />}
              <span className="text-xs">{busy ? 'Loading' : 'Upload'}</span>
            </div>
          )}

          {/* Hover / Tap overlay */}
          <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 text-white">
            {busy ? (
              <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-amber-400 animate-spin" />
            ) : (
              <>
                <Upload className="h-4 w-4 text-amber-400" />
                <span className="text-xs font-medium">
                  {kind === 'video' ? 'Replace' : 'Upload'}
                </span>
              </>
            )}
          </div>

          {showVideoIcon && (
            <span
              aria-hidden="true"
              className="absolute bottom-1 right-1 h-5 w-5 rounded bg-black/75 text-amber-400 flex items-center justify-center group-hover:opacity-0 transition-opacity"
            >
              <Play className="h-2.5 w-2.5 fill-current ml-0.5" />
            </span>
          )}
        </button>

        {/* Direct URL / Embed input + quick upload trigger */}
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={value}
              placeholder={effectivePlaceholder}
              onChange={(e) => {
                setError('');
                setNotice('');
                onChange(e.target.value);
              }}
              className="w-full min-w-0 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#16161b] px-3 py-2 font-mono text-xs text-neutral-950 dark:text-neutral-100 placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            />
            <button
              type="button"
              disabled={busy}
              onClick={triggerUpload}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1b1b21] hover:border-amber-500 text-xs font-medium text-neutral-800 dark:text-neutral-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              <Upload className="h-3.5 w-3.5 text-amber-500" />
              <span className="hidden sm:inline">{busy ? 'Working...' : 'Upload'}</span>
            </button>
          </div>

          {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
          {notice && <p className="text-xs text-emerald-600 dark:text-emerald-400">{notice}</p>}
          {!error && !notice && previewIsBlob && (
            <p className="text-xs text-amber-600 dark:text-amber-400">
              Local preview only — paste a hosted MP4/WebM, YouTube, or Vimeo URL before publishing.
            </p>
          )}
          {!error && !notice && parsedVideo?.provider === 'youtube' && (
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              YouTube embed detected — auto-plays inside the modal player.
            </p>
          )}
          {!error && !notice && parsedVideo?.provider === 'vimeo' && (
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Vimeo embed detected — auto-plays inside the modal player.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
