export type HeroMediaMode = 'loop' | 'image' | 'video';
export type HeroMotionSpeed = 'slow' | 'medium' | 'fast';

export interface HeroMediaSettings {
  mode: HeroMediaMode;
  loopImages: string[];
  videoUrl: string;
  contrast: number; // 60 - 180 (%)
  brightness: number; // 60 - 140 (%)
  saturation: number; // 50 - 160 (%)
  zoom: number; // 100 - 220 (%)
  cropX: number; // 0 - 100 (%)
  cropY: number; // 0 - 100 (%)
  fit: 'cover' | 'contain';
  motionLoop: boolean;
  motionSpeed: HeroMotionSpeed;
  stageOverlay: boolean;
}

export const DEFAULT_HERO_LOOP_IMAGES: string[] = [
  '/assets/musicbox/home_1.jpg',
  '/assets/musicbox/home_featured.jpg',
  '/assets/musicbox/home_mixer.jpg',
  '/assets/musicbox/install_photo2.jpg',
];

export const DEFAULT_HERO_MEDIA: HeroMediaSettings = {
  mode: 'loop',
  loopImages: [...DEFAULT_HERO_LOOP_IMAGES],
  videoUrl: '',
  contrast: 114,
  brightness: 102,
  saturation: 120,
  zoom: 108,
  cropX: 50,
  cropY: 50,
  fit: 'cover',
  motionLoop: true,
  motionSpeed: 'medium',
  stageOverlay: true,
};

export interface ParsedEmbedSource {
  kind: 'video' | 'iframe' | 'invalid';
  src: string;
  provider?: 'direct' | 'youtube' | 'vimeo';
}

const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
  'youtu.be',
]);

const VIMEO_HOSTS = new Set(['vimeo.com', 'www.vimeo.com', 'player.vimeo.com']);

const SAFE_ID_RE = /^[a-zA-Z0-9_-]{6,20}$/;
const VIMEO_ID_RE = /^\d{6,14}$/;

export function isSafeMediaImageUrl(raw: string): boolean {
  const value = raw.trim();
  if (!value) return false;
  if (value.startsWith('/')) return !value.startsWith('//');
  if (/^data:image\/(jpeg|jpg|png|webp|gif);base64,/i.test(value)) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function extractEmbedSrcFromInput(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (!trimmed) return '';
  if (trimmed.toLowerCase().includes('<iframe')) {
    const match = trimmed.match(/\ssrc\s*=\s*["']([^"']+)["']/i);
    return match?.[1]?.trim() ?? '';
  }
  return trimmed;
}

export function parseHeroVideoSource(rawInput: string): ParsedEmbedSource {
  const candidate = extractEmbedSrcFromInput(rawInput);
  if (!candidate) return { kind: 'invalid', src: '' };

  if (candidate.startsWith('/') && !candidate.startsWith('//')) {
    return { kind: 'video', src: candidate, provider: 'direct' };
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return { kind: 'invalid', src: '' };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { kind: 'invalid', src: '' };
  }

  const host = parsed.hostname.toLowerCase();

  // YouTube URLs / Shorts / Embeds
  if (YOUTUBE_HOSTS.has(host)) {
    let videoId = '';
    if (host === 'youtu.be') {
      videoId = parsed.pathname.slice(1).split('/')[0] ?? '';
    } else if (parsed.pathname.startsWith('/embed/')) {
      videoId = parsed.pathname.split('/')[2] ?? '';
    } else if (parsed.pathname.startsWith('/shorts/')) {
      videoId = parsed.pathname.split('/')[2] ?? '';
    } else {
      videoId = parsed.searchParams.get('v') ?? '';
    }
    if (SAFE_ID_RE.test(videoId)) {
      const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&modestbranding=1&rel=0&playsinline=1`;
      return { kind: 'iframe', src: embedUrl, provider: 'youtube' };
    }
    return { kind: 'invalid', src: '' };
  }

  // Vimeo URLs / Embeds
  if (VIMEO_HOSTS.has(host)) {
    const segments = parsed.pathname.split('/').filter(Boolean);
    const id = segments[segments.length - 1] ?? '';
    if (VIMEO_ID_RE.test(id)) {
      const embedUrl = `https://player.vimeo.com/video/${id}?autoplay=1&muted=1&loop=1&background=1&autopause=0`;
      return { kind: 'iframe', src: embedUrl, provider: 'vimeo' };
    }
    return { kind: 'invalid', src: '' };
  }

  // Direct MP4 / WebM / MOV / OGG URL
  if (/\.(mp4|webm|mov|m4v|ogv)(\?.*)?$/i.test(parsed.pathname + parsed.search) || parsed.protocol === 'https:') {
    return { kind: 'video', src: parsed.toString(), provider: 'direct' };
  }

  return { kind: 'invalid', src: '' };
}

export function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

export function normalizeHeroMedia(input?: Partial<HeroMediaSettings> | null): HeroMediaSettings {
  const rawImages = Array.isArray(input?.loopImages)
    ? input!.loopImages.filter((s): s is string => typeof s === 'string' && isSafeMediaImageUrl(s))
    : [];
  const mode: HeroMediaMode =
    input?.mode === 'image' || input?.mode === 'video' || input?.mode === 'loop'
      ? input.mode
      : DEFAULT_HERO_MEDIA.mode;
  const motionSpeed: HeroMotionSpeed =
    input?.motionSpeed === 'slow' || input?.motionSpeed === 'fast' || input?.motionSpeed === 'medium'
      ? input.motionSpeed
      : DEFAULT_HERO_MEDIA.motionSpeed;

  return {
    mode,
    loopImages: rawImages.length > 0 ? rawImages.slice(0, 6) : [...DEFAULT_HERO_LOOP_IMAGES],
    videoUrl: typeof input?.videoUrl === 'string' ? input.videoUrl.trim().slice(0, 1000) : '',
    contrast: clampNumber(input?.contrast, 60, 180, DEFAULT_HERO_MEDIA.contrast),
    brightness: clampNumber(input?.brightness, 60, 140, DEFAULT_HERO_MEDIA.brightness),
    saturation: clampNumber(input?.saturation, 50, 160, DEFAULT_HERO_MEDIA.saturation),
    zoom: clampNumber(input?.zoom, 100, 220, DEFAULT_HERO_MEDIA.zoom),
    cropX: clampNumber(input?.cropX, 0, 100, DEFAULT_HERO_MEDIA.cropX),
    cropY: clampNumber(input?.cropY, 0, 100, DEFAULT_HERO_MEDIA.cropY),
    fit: input?.fit === 'contain' ? 'contain' : 'cover',
    motionLoop: typeof input?.motionLoop === 'boolean' ? input.motionLoop : DEFAULT_HERO_MEDIA.motionLoop,
    motionSpeed,
    stageOverlay:
      typeof input?.stageOverlay === 'boolean' ? input.stageOverlay : DEFAULT_HERO_MEDIA.stageOverlay,
  };
}

/**
 * Compresses an uploaded image file client-side to WebP (or JPEG fallback)
 * so it fits comfortably inside the Firestore siteContent/main document (< 220 KB).
 */
export async function compressImageFileToDataUrl(
  file: File,
  maxWidth = 1280,
  targetMaxBytes = 220_000,
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a JPG, PNG, WebP, or GIF image file.');
  }
  if (file.type === 'image/gif') {
    if (file.size > targetMaxBytes * 2) {
      throw new Error('GIF exceeds 440 KB. Please host larger GIFs externally and paste the URL.');
    }
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Could not read GIF file.'));
      reader.readAsDataURL(file);
    });
  }

  const bitmap = await new Promise<HTMLImageElement>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not decode that image file.'));
    };
    img.src = url;
  });

  const scale = Math.min(1, maxWidth / bitmap.naturalWidth);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(bitmap.naturalHeight * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas image processing is not available in this browser.');
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

  for (const quality of [0.82, 0.72, 0.6, 0.48]) {
    const dataUrl = canvas.toDataURL('image/webp', quality);
    if (dataUrl.startsWith('data:image/webp') && dataUrl.length * 0.75 <= targetMaxBytes) {
      return dataUrl;
    }
    const jpegUrl = canvas.toDataURL('image/jpeg', quality);
    if (jpegUrl.length * 0.75 <= targetMaxBytes) {
      return jpegUrl;
    }
  }

  // Final smaller fallback for very detailed photos
  const smallCanvas = document.createElement('canvas');
  smallCanvas.width = Math.max(1, Math.round(canvas.width * 0.7));
  smallCanvas.height = Math.max(1, Math.round(canvas.height * 0.7));
  const smallCtx = smallCanvas.getContext('2d');
  if (!smallCtx) throw new Error('Image is too large to save.');
  smallCtx.drawImage(canvas, 0, 0, smallCanvas.width, smallCanvas.height);
  const fallback = smallCanvas.toDataURL('image/jpeg', 0.62);
  if (fallback.length * 0.75 > targetMaxBytes * 1.35) {
    throw new Error('Image is too large even after compression. Try pasting a hosted URL instead.');
  }
  return fallback;
}

/**
 * Captures a lightweight compressed WebP/JPEG poster frame from a local video File
 * so reel and video slots load quickly with an instant preview image.
 */
export async function extractPosterFromVideoFile(
  file: File,
  maxWidth = 720,
  targetMaxBytes = 55_000,
): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.src = objectUrl;

    await new Promise<void>((resolve, reject) => {
      video.onloadeddata = () => resolve();
      video.onerror = () => reject(new Error('Could not read video frame.'));
    });

    const seekTarget = Number.isFinite(video.duration) && video.duration > 1 ? 0.5 : 0;
    if (seekTarget > 0) {
      video.currentTime = seekTarget;
      await new Promise<void>((resolve) => {
        video.onseeked = () => resolve();
        window.setTimeout(() => resolve(), 600);
      });
    }

    const scale = Math.min(1, maxWidth / Math.max(video.videoWidth, 1));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas not available.');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    for (const q of [0.78, 0.65, 0.52]) {
      const webp = canvas.toDataURL('image/webp', q);
      if (webp.startsWith('data:image/webp') && webp.length * 0.75 <= targetMaxBytes) {
        return webp;
      }
      const jpeg = canvas.toDataURL('image/jpeg', q);
      if (jpeg.length * 0.75 <= targetMaxBytes) {
        return jpeg;
      }
    }
    return canvas.toDataURL('image/jpeg', 0.45);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

