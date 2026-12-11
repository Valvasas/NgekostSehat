import '../styles/main.css';

// Entry point halaman Onboarding Cerita 3 Slide (implementasi penuh pada Fase 4).
const root = document.getElementById('app');
if (root) {
  const heading = document.createElement('h1');
  heading.className = 'p-6 text-2xl font-extrabold text-slate-900';
  heading.textContent = 'NgekosSehat — Cerita Anak Kost';
  root.replaceChildren(heading);
}
