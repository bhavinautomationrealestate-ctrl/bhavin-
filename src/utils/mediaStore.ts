// IndexedDB storage for uploaded property photos and short walkthrough videos
// so large media files do not hit localStorage's ~5 MB limit.

const DB_NAME = 'bre_media_db';
const STORE_NAME = 'media';
const DB_VERSION = 1;

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Could not open media store'));
  });
}

export async function saveMediaBlob(file: File): Promise<string> {
  const id = `idb:${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(file, id);
    tx.oncomplete = () => resolve(id);
    tx.onerror = () => reject(tx.error || new Error('Failed to save media file'));
  });
}

export async function getMediaBlobUrl(ref: string): Promise<string | null> {
  if (!ref.startsWith('idb:')) return null;
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(ref);
    req.onsuccess = () => {
      const blob = req.result as Blob | undefined;
      if (!blob) return resolve(null);
      resolve(URL.createObjectURL(blob));
    };
    req.onerror = () => reject(req.error || new Error('Failed to load media file'));
  });
}

export async function deleteMediaBlob(ref: string): Promise<void> {
  if (!ref.startsWith('idb:')) return;
  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(ref);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore cleanup failures
  }
}

export type ParsedVideoSource =
  | { kind: 'youtube'; embedUrl: string }
  | { kind: 'vimeo'; embedUrl: string }
  | { kind: 'idb'; ref: string }
  | { kind: 'direct'; url: string }
  | { kind: 'invalid' };

export function parseSafeVideoSource(raw: string): ParsedVideoSource {
  const trimmed = (raw || '').trim();
  if (!trimmed) return { kind: 'invalid' };
  if (trimmed.startsWith('idb:')) return { kind: 'idb', ref: trimmed };
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return { kind: 'direct', url: trimmed };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { kind: 'invalid' };
    }
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      if (/^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return { kind: 'youtube', embedUrl: `https://www.youtube-nocookie.com/embed/${id}` };
      }
    }
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const vParam = parsed.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{6,20}$/.test(vParam)) {
        return { kind: 'youtube', embedUrl: `https://www.youtube-nocookie.com/embed/${vParam}` };
      }
      const shortsMatch = parsed.pathname.match(/^\/shorts\/([a-zA-Z0-9_-]{6,20})/);
      if (shortsMatch) {
        return { kind: 'youtube', embedUrl: `https://www.youtube-nocookie.com/embed/${shortsMatch[1]}` };
      }
      const embedMatch = parsed.pathname.match(/^\/embed\/([a-zA-Z0-9_-]{6,20})/);
      if (embedMatch) {
        return { kind: 'youtube', embedUrl: `https://www.youtube-nocookie.com/embed/${embedMatch[1]}` };
      }
    }
    if (host === 'vimeo.com') {
      const id = parsed.pathname.replace(/^\//, '').split('/')[0];
      if (/^\d{5,15}$/.test(id)) {
        return { kind: 'vimeo', embedUrl: `https://player.vimeo.com/video/${id}` };
      }
    }
    return { kind: 'direct', url: parsed.toString() };
  } catch {
    return { kind: 'invalid' };
  }
}

export function isSafeHttpOrDataImageUrl(raw: string): boolean {
  const trimmed = (raw || '').trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('data:image/')) return true;
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
