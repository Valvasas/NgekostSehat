import '../styles/main.css';

// Entry point halaman Hasil Status Gizi IMT/BMR/TDEE (implementasi penuh pada Fase 4).
const root = document.getElementById('app');
if (root) {
  const heading = document.createElement('h1');
  heading.className = 'p-6 text-2xl font-extrabold text-slate-900';
  heading.textContent = 'NgekosSehat — Hasil Status Gizi';
  root.replaceChildren(heading);
}
