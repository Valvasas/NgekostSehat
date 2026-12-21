import { resolve } from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

/**
 * Konfigurasi Vite untuk Multi-Page App (MPA) NgekosSehat.
 * `base: './'` memastikan seluruh asset & link relatif tetap aman baik di root maupun subpath proxy.
 */
export default defineConfig({
  base: './',
  server: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: true,
  },
  plugins: [tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, 'index.html'),
        masuk: resolve(import.meta.dirname, 'masuk.html'),
        onboarding: resolve(import.meta.dirname, 'onboarding.html'),
        profilGizi: resolve(import.meta.dirname, 'profil-gizi.html'),
        hasil: resolve(import.meta.dirname, 'hasil.html'),
        beranda: resolve(import.meta.dirname, 'beranda.html'),
        dashboard: resolve(import.meta.dirname, 'dashboard.html'),
        lokasi: resolve(import.meta.dirname, 'lokasi.html'),
        admin: resolve(import.meta.dirname, 'admin.html'),
      },
    },
  },
});
