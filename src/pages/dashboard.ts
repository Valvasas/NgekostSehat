import '../styles/main.css';

// Entry point halaman Dashboard Jurnal & Grafik (implementasi penuh pada Fase 4).
const root = document.getElementById('app');
if (root) {
  const heading = document.createElement('h1');
  heading.className = 'p-6 text-2xl font-extrabold text-slate-900';
  heading.textContent = 'NgekosSehat — Dashboard Jurnal & Budget';
  root.replaceChildren(heading);
}
