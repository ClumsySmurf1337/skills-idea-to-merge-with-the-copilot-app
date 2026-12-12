export type Bookmark = {
  url: string;
  slug: string;
};

const alphabet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const slugPattern = /^mona-[0-9a-zA-Z]+$/;

export function normalizeUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(trimmed);
  const hasPort = /^[^/?#]+:\d+(?:[/?#]|$)/.test(trimmed);
  const candidate = hasScheme && !hasPort ? trimmed : `https://${trimmed}`;

  try {
    const url = new URL(candidate);
    if ((url.protocol !== 'http:' && url.protocol !== 'https:') || !url.hostname) {
      return null;
    }
    return url.href;
  } catch {
    return null;
  }
}

function base62(value: number): string {
  let result = '';
  do {
    result = alphabet[value % alphabet.length] + result;
    value = Math.floor(value / alphabet.length);
  } while (value > 0);
  return result;
}

export function nextSlug(used: ReadonlySet<string>): string {
  let value = 1;
  while (used.has(`mona-${base62(value)}`)) value++;
  return `mona-${base62(value)}`;
}

export function formatBookmark(bookmark: Bookmark): string {
  return `${bookmark.url} :: ${bookmark.slug}`;
}

export function loadBookmarks(raw: string | null): { bookmarks: Bookmark[]; recovered: boolean } {
  if (raw === null) return { bookmarks: [], recovered: false };

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { bookmarks: [], recovered: true };
  }
  if (!Array.isArray(data)) return { bookmarks: [], recovered: true };

  const reserved = new Set<string>();
  for (const entry of data) {
    if (entry && typeof entry === 'object' && !Array.isArray(entry) &&
        typeof entry.url === 'string' && normalizeUrl(entry.url) &&
        typeof entry.slug === 'string' && slugPattern.test(entry.slug)) {
      reserved.add(entry.slug);
    }
  }

  const bookmarks: Bookmark[] = [];
  const assigned = new Set<string>();
  let recovered = false;
  for (const entry of data) {
    let url: string | null = null;
    let slug: string | undefined;
    let legacy = false;

    if (typeof entry === 'string') {
      url = normalizeUrl(entry);
      legacy = true;
    } else if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
      if (typeof entry.url === 'string') url = normalizeUrl(entry.url);
      if (!('slug' in entry)) {
        legacy = true;
      } else if (typeof entry.slug === 'string' && slugPattern.test(entry.slug)) {
        slug = entry.slug;
      }
    }

    if (!url || (!legacy && (!slug || assigned.has(slug)))) {
      recovered = true;
      continue;
    }
    if (legacy) {
      slug = nextSlug(reserved);
      reserved.add(slug);
      recovered = true;
    }
    if (!slug) continue;
    assigned.add(slug);
    bookmarks.push({ url, slug });
  }
  return { bookmarks, recovered };
}
