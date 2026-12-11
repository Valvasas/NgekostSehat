import '../styles/main.css';

// Entry point halaman Lokasi Warung & Pasar (implementasi penuh pada Fase 4/Bonus).
const root = document.getElementById('app');
if (root) {
  const heading = document.createElement('h1');
  heading.className = 'p-6 text-2xl font-extrabold text-slate-900';
  heading.textContent = 'NgekosSehat — Lokasi Warung & Pasar';
  root.replaceChildren(heading);
}
