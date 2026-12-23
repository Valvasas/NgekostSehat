/**
 * Helper pendaftaran PWA (`sw.js`), deteksi status jaringan offline/online,
 * dan pemicu prompt pemasangan aplikasi (`beforeinstallprompt`).
 */

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let pwaInitialized = false;
let deferredPrompt: BeforeInstallPromptEvent | null = null;
const installListeners = new Set<(available: boolean) => void>();
const networkListeners = new Set<(online: boolean) => void>();

function notifyInstallListeners(): void {
  const available = Boolean(deferredPrompt);
  for (const listener of installListeners) {
    listener(available);
  }
}

function notifyNetworkListeners(online: boolean): void {
  for (const listener of networkListeners) {
    listener(online);
  }
}

export function initPwa(): void {
  if (pwaInitialized || typeof window === 'undefined') {
    return;
  }
  pwaInitialized = true;

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      void navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {
        // Abaikan bila dijalankan pada context tanpa izin service worker (mis. sandbox iframe)
      });
    });
  }

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    notifyInstallListeners();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    notifyInstallListeners();
  });

  window.addEventListener('online', () => notifyNetworkListeners(true));
  window.addEventListener('offline', () => notifyNetworkListeners(false));
}

export function canInstallPwa(): boolean {
  return Boolean(deferredPrompt);
}

export function onPwaInstallChange(cb: (available: boolean) => void): () => void {
  installListeners.add(cb);
  return () => installListeners.delete(cb);
}

export function onNetworkStatusChange(cb: (online: boolean) => void): () => void {
  networkListeners.add(cb);
  return () => networkListeners.delete(cb);
}

export async function promptPwaInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  if (!deferredPrompt) {
    return 'unavailable';
  }
  await deferredPrompt.prompt();
  const choice = await deferredPrompt.userChoice;
  deferredPrompt = null;
  notifyInstallListeners();
  return choice.outcome;
}

export function isBrowserOnline(): boolean {
  return typeof navigator === 'undefined' ? true : navigator.onLine;
}
