/**
 * Helper penyimpanan & navigasi tangguh untuk NgekosSehat:
 * - Aman di dalam cross-origin / sandboxed preview `<iframe>` ketika browser memblokir
 *   `localStorage` / `sessionStorage` (mencegah uncaught `DOMException: SecurityError`).
 * - Fallback otomatis ke in-memory `Map` yang dicerminkan ke `window.name` agar sesi login,
 *   profil gizi, log makan, dan edit admin tetap bertahan saat berpindah halaman MPA
 *   (`masuk.html` → `beranda.html` / `admin.html`).
 * - Navigasi relatif berbasis `window.location.href` agar aman di root maupun subpath proxy.
 */

export type StorageScope = 'local' | 'session';

const WINDOW_NAME_PREFIX = '__NGEKOSSEHAT_MEM__:';
const ALWAYS_MIRROR_KEYS = new Set<string>([
  'ngekossehat:local:user:v2',
  'ngekossehat:guest_draft:v1',
]);

let memoryStore: Map<string, string> | null = null;
const availabilityCache: Partial<Record<StorageScope, boolean>> = {};

function getMemoryStore(): Map<string, string> {
  if (memoryStore) {
    return memoryStore;
  }

  memoryStore = new Map<string, string>();
  if (typeof window === 'undefined') {
    return memoryStore;
  }

  try {
    const rawName = window.name ?? '';
    if (rawName.startsWith(WINDOW_NAME_PREFIX)) {
      const parsed = JSON.parse(rawName.slice(WINDOW_NAME_PREFIX.length)) as unknown;
      if (parsed && typeof parsed === 'object') {
        for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
          if (typeof value === 'string') {
            memoryStore.set(key, value);
          }
        }
      }
    }
  } catch {
    // Abaikan bila window.name tidak dapat diparse atau dibatasi
  }

  return memoryStore;
}

function persistMemoryToWindowName(store: Map<string, string>): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    const obj: Record<string, string> = {};
    for (const [k, v] of store.entries()) {
      obj[k] = v;
    }
    window.name = WINDOW_NAME_PREFIX + JSON.stringify(obj);
  } catch {
    // Abaikan bila window.name dibatasi lingkungan browser
  }
}

function getWebStorage(scope: StorageScope): Storage | null {
  if (typeof window === 'undefined') {
    return null;
  }

  if (availabilityCache[scope] === false) {
    return null;
  }

  try {
    const candidate = scope === 'session' ? window.sessionStorage : window.localStorage;
    if (!candidate) {
      availabilityCache[scope] = false;
      return null;
    }

    if (availabilityCache[scope] === undefined) {
      const probeKey = '__ns_probe__';
      candidate.setItem(probeKey, '1');
      const ok = candidate.getItem(probeKey) === '1';
      candidate.removeItem(probeKey);
      availabilityCache[scope] = ok;
      if (!ok) {
        return null;
      }
    }

    return candidate;
  } catch {
    availabilityCache[scope] = false;
    return null;
  }
}

function scopedMemKey(scope: StorageScope, key: string): string {
  return `${scope}:${key}`;
}

export function safeStorageGet(key: string, scope: StorageScope = 'local'): string | null {
  const storage = getWebStorage(scope);
  if (storage) {
    try {
      const val = storage.getItem(key);
      if (val !== null) {
        return val;
      }
    } catch {
      availabilityCache[scope] = false;
    }
  }

  const mem = getMemoryStore();
  return mem.get(scopedMemKey(scope, key)) ?? null;
}

export function safeStorageSet(key: string, value: string, scope: StorageScope = 'local'): void {
  const storage = getWebStorage(scope);
  let storedInWeb = false;

  if (storage) {
    try {
      storage.setItem(key, value);
      storedInWeb = true;
    } catch {
      availabilityCache[scope] = false;
    }
  }

  if (!storedInWeb || ALWAYS_MIRROR_KEYS.has(key)) {
    const mem = getMemoryStore();
    mem.set(scopedMemKey(scope, key), value);
    persistMemoryToWindowName(mem);
  }
}

export function safeStorageRemove(key: string, scope: StorageScope = 'local'): void {
  const storage = getWebStorage(scope);
  if (storage) {
    try {
      storage.removeItem(key);
    } catch {
      availabilityCache[scope] = false;
    }
  }

  const mem = getMemoryStore();
  if (mem.delete(scopedMemKey(scope, key))) {
    persistMemoryToWindowName(mem);
  }
}

export function navigateTo(relativeTarget: string): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    const nextUrl = new URL(relativeTarget, window.location.href).href;
    window.location.assign(nextUrl);
  } catch {
    window.location.href = relativeTarget;
  }
}
