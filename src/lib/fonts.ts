/**
 * Memuat font lokal melalui Vite JS module pipeline (bukan CSS @import)
 * agar tidak terkena pembatasan FS path 403 di Vite 8 dev server dan tetap
 * ter-bundle rapi ke `dist/assets/` tanpa ketergantungan CDN eksternal.
 */
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource/caveat/700.css';
