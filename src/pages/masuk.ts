import '../styles/main.css';
import { ArrowRight, Eye, EyeOff, Sparkles } from 'lucide';
import {
  isDemoFallbackMode,
  signInAsDemoJudge,
  signInWithEmail,
  signUpWithEmail,
} from '../api/auth';
import { fetchMyProfile } from '../api/profile';
import {
  createAppHeader,
  createBadge,
  createButton,
  createInputField,
  createSiNasiIllustration,
  showToast,
} from '../components';
import { COPY } from '../content/copy';
import { createEl, createLucideIcon, replaceContent } from '../lib/dom';
import { loadGuestDraft } from '../lib/guestDraft';

const root = document.getElementById('app');
let mode: 'login' | 'register' = 'login';
let showPassword = false;

async function redirectAfterAuth(): Promise<void> {
  const draft = loadGuestDraft();
  if (draft) {
    window.location.href = '/profil-gizi.html?from=kalkulator';
    return;
  }

  const profileRes = await fetchMyProfile();
  if (profileRes.data) {
    window.location.href = '/beranda.html';
  } else {
    window.location.href = '/profil-gizi.html';
  }
}

function renderPage(): void {
  if (!root) return;

  const header = createAppHeader({
    title: 'Akun NgekosSehat',
    backHref: '/index.html',
  });

  const tabBar = createEl('div', {
    className: 'grid grid-cols-2 rounded-full border border-slate-200 bg-white p-1',
    attrs: { role: 'tablist', 'aria-label': 'Pilih Masuk atau Daftar' },
    children: [
      createEl('button', {
        className:
          mode === 'login'
            ? 'min-h-11 rounded-full bg-emerald-700 text-sm font-bold text-white'
            : 'min-h-11 rounded-full text-sm font-semibold text-slate-600',
        attrs: { type: 'button', role: 'tab', 'aria-selected': String(mode === 'login') },
        text: 'Masuk',
        on: {
          click: () => {
            mode = 'login';
            renderPage();
          },
        },
      }),
      createEl('button', {
        className:
          mode === 'register'
            ? 'min-h-11 rounded-full bg-emerald-700 text-sm font-bold text-white'
            : 'min-h-11 rounded-full text-sm font-semibold text-slate-600',
        attrs: { type: 'button', role: 'tab', 'aria-selected': String(mode === 'register') },
        text: 'Daftar',
        on: {
          click: () => {
            mode = 'register';
            renderPage();
          },
        },
      }),
    ],
  });

  const nameField =
    mode === 'register'
      ? createInputField({
          id: 'auth-name',
          name: 'displayName',
          label: 'Nama panggilan',
          placeholder: 'Contoh: Raka',
          autocomplete: 'name',
        })
      : null;

  const emailField = createInputField({
    id: 'auth-email',
    name: 'email',
    label: 'Email',
    type: 'email',
    placeholder: 'raka@kampus.ac.id',
    autocomplete: 'email',
    required: true,
  });

  const passwordField = createInputField({
    id: 'auth-password',
    name: 'password',
    label: 'Kata sandi',
    type: showPassword ? 'text' : 'password',
    placeholder: 'Minimal 6 karakter',
    autocomplete: mode === 'login' ? 'current-password' : 'new-password',
    required: true,
  });

  const togglePasswordBtn = createEl('button', {
    className: 'mt-1 inline-flex min-h-11 items-center gap-1.5 text-xs font-bold text-emerald-700',
    attrs: { type: 'button' },
    children: [
      createLucideIcon(showPassword ? EyeOff : Eye, { size: 15 }),
      showPassword ? 'Sembunyikan sandi' : 'Lihat sandi',
    ],
    on: {
      click: () => {
        const currentEmail = emailField.input.value;
        const currentPass = passwordField.input.value;
        showPassword = !showPassword;
        renderPage();
        const nextEmail = document.getElementById('auth-email') as HTMLInputElement | null;
        const nextPass = document.getElementById('auth-password') as HTMLInputElement | null;
        if (nextEmail) nextEmail.value = currentEmail;
        if (nextPass) nextPass.value = currentPass;
      },
    },
  });

  const submitStatusEl = createEl('p', {
    className: 'hidden rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700',
    attrs: { role: 'alert' },
  });

  const submitBtn = createButton({
    label: mode === 'login' ? 'Masuk ke Akun' : 'Daftar Gratis',
    variant: 'primary',
    type: 'submit',
    fullWidth: true,
  });

  const formEl = createEl('form', {
    className: 'mt-5 space-y-4',
    on: {
      submit: async (e) => {
        e.preventDefault();
        emailField.setError(null);
        passwordField.setError(null);
        submitStatusEl.className = 'hidden';

        const email = emailField.input.value.trim();
        const password = passwordField.input.value;
        if (!email || !email.includes('@')) {
          emailField.setError('Masukkan alamat email yang valid.');
          return;
        }
        if (password.length < 6) {
          passwordField.setError('Kata sandi minimal 6 karakter.');
          return;
        }

        submitBtn.disabled = true;
        const result =
          mode === 'login'
            ? await signInWithEmail(email, password)
            : await signUpWithEmail(email, password, nameField?.input.value);
        submitBtn.disabled = false;

        if (result.error || !result.data) {
          submitStatusEl.textContent = result.error ?? COPY.errors.unknown;
          submitStatusEl.className =
            'rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700';
          return;
        }

        showToast({ message: 'Berhasil masuk! Membuka halamanmu...' });
        await redirectAfterAuth();
      },
    },
    children: [
      nameField?.wrapper ?? null,
      emailField.wrapper,
      createEl('div', { children: [passwordField.wrapper, togglePasswordBtn] }),
      submitStatusEl,
      submitBtn,
    ],
  });

  const judgeDemoBox = createEl('section', {
    className: 'sketch-card-amber mt-6 rounded-2xl bg-amber-50 p-4',
    children: [
      createEl('div', {
        className: 'flex items-center justify-between gap-2',
        children: [
          createEl('p', {
            className: 'text-[11px] font-bold uppercase tracking-[0.08em] text-amber-800',
            text: COPY.auth.judgeBoxBadge,
          }),
          createBadge(isDemoFallbackMode() ? 'Siap Offline' : 'Supabase Auth', 'amber'),
        ],
      }),
      createEl('p', {
        className: 'mt-2 text-xs leading-relaxed text-slate-700',
        text: COPY.auth.judgeBoxDesc,
      }),
      createButton({
        label: COPY.auth.judgeBoxCta,
        variant: 'accent',
        icon: ArrowRight,
        iconPosition: 'right',
        fullWidth: true,
        className: 'mt-3',
        onClick: async () => {
          const res = await signInAsDemoJudge();
          if (res.data) {
            window.location.href = '/beranda.html';
          } else {
            showToast({ message: res.error ?? COPY.errors.unknown });
          }
        },
      }),
    ],
  });

  const mainContainer = createEl('div', {
    className: 'mx-auto max-w-md px-4 py-6',
    children: [
      tabBar,
      createEl('div', {
        className: 'mt-5 flex items-center justify-between gap-3',
        children: [
          createEl('div', {
            children: [
              createEl('h2', {
                className: 'text-2xl font-extrabold text-slate-900',
                text: mode === 'login' ? COPY.auth.title : 'Buat akun NgekosSehat',
              }),
              createEl('p', {
                className: 'mt-1 text-xs leading-relaxed text-slate-600',
                text: COPY.auth.subtitle,
              }),
            ],
          }),
          createSiNasiIllustration(64),
        ],
      }),
      formEl,
      createEl('div', {
        className: 'mt-4 flex items-center gap-2 text-[11px] font-medium text-slate-500',
        children: [
          createLucideIcon(Sparkles, { size: 14, className: 'text-emerald-600' }),
          isDemoFallbackMode()
            ? 'Mode Demo Lokal aktif: data tersimpan aman di browser untuk pengujian cepat.'
            : 'Terhubung ke autentikasi Supabase.',
        ],
      }),
      judgeDemoBox,
    ],
  });

  replaceContent(root, [header, mainContainer]);
}

renderPage();
