/**
 * Validates URLs used in href attributes so untrusted or mistyped CMS values
 * cannot execute scripts (e.g. javascript:, data:, vbscript:) or produce broken links.
 */
export function sanitizeHref(raw: string | null | undefined, fallback = '#'): string {
  const value = (raw ?? '').trim();
  if (!value) return fallback;

  // Allow fragment links and safe single-slash relative paths
  if (value.startsWith('#')) {
    return /^#[a-zA-Z0-9_-]*$/.test(value) ? value : fallback;
  }
  if (value.startsWith('/')) {
    return value.startsWith('//') ? fallback : value;
  }

  try {
    const parsed = new URL(value);
    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:' ||
      parsed.protocol === 'tel:'
    ) {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function sanitizeExternalUrl(raw: string | null | undefined): string | null {
  const value = (raw ?? '').trim();
  if (!value) return null;
  try {
    const parsed = new URL(value);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function sanitizeMailto(rawEmail: string | null | undefined, subject?: string): string {
  const email = (rawEmail ?? '').trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return '#';
  }
  const base = `mailto:${encodeURIComponent(email).replace(/%40/g, '@')}`;
  return subject ? `${base}?subject=${encodeURIComponent(subject)}` : base;
}

export function sanitizeTel(rawPhone: string | null | undefined): string {
  const cleaned = (rawPhone ?? '').replace(/[^+\d]/g, '');
  return cleaned ? `tel:${cleaned}` : '#';
}
