import '../styles/main.css';
import { ArrowRight, Check, Eye, EyeOff, Lock, ShieldCheck, Sparkles } from 'lucide';
import {
  isDemoFallbackMode,
  signInAsDemoAdmin,
  signInAsDemoJudge,
  signInWithEmail,
  signUpWithEmail,
} from '../api/auth';
import {
  LOCAL_ADMIN_EMAIL,
  LOCAL_ADMIN_PASSWORD,
  LOCAL_DEMO_EMAIL,
  LOCAL_DEMO_PASSWORD,
} from '../api/localStore';
import { fetchMyProfile } from '../api/profile';
import {
  createAppHeader,
  createButton,
  createInputField,
  createLoginSceneIllustration,
  createSiNasiLogoSvg,
  showToast,
} from '../components';
import { COPY } from '../content/copy';
import { createEl, createLucideIcon, replaceContent } from '../lib/dom';
import { loadGuestDraft } from '../lib/guestDraft';
import { triggerErrorShake } from '../lib/motion';
import { navigateTo } from '../lib/storage';
import type { UserRole } from '../types/domain';

const root = document.getElementById('app');
let mode: 'login' | 'register' = 'login';
let showPassword = false;
let rememberMe = true;

async function redirectAfterAuth(role: UserRole): Promise<void> {
  if (role === 'admin') {
    navigateTo('./admin.html');
    return;
  }

  const draft = loadGuestDraft();
  if (draft) {
    navigateTo('./profil-gizi.html?from=kalkulator');
    return;
  }

  try {
    const profileRes = await fetchMyProfile();
    if (profileRes.data) {
      navigateTo('./beranda.html');
    } else {
      navigateTo('./profil-gizi.html');
    }
  } catch {
    navigateTo('./beranda.html');
  }
}

function passwordStrengthLabel(pw: string): { label: string; width: string; color: string } {
  if (!pw) return { label: '', width: '0%', color: 'bg-slate-200' };
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score += 1;
  if (/[^a-zA-Z0-9]/.test(pw)) score += 1;

  if (score <= 1) return { label: 'Lemah', width: '28%', color: 'bg-red-500' };
  if (score === 2) return { label: 'Cukup', width: '58%', color: 'bg-amber-500' };
  return { label: 'Kuat', width: '100%', color: 'bg-emerald-600' };
}

function renderCredentialRow(label: string, email: string, password: string): HTMLElement {
  return createEl('div', {
    className:
      'flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs',
    children: [
      createEl('div', {
        className: 'min-w-0',
        children: [
          createEl('p', { className: 'font-bold text-slate-900', text: label }),
          createEl('p', {
            className: 'truncate font-mono text-[11px] text-slate-600',
            text: `${email} / ${password}`,
          }),
        ],
      }),
      createEl('button', {
        className:
          'ui-tactile inline-flex min-h-9 shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-slate-50 px-3 text-[11px] font-bold text-slate-800 hover:border-emerald-600 hover:bg-emerald-50 hover:text-emerald-800 cursor-pointer',
        attrs: { type: 'button', 'aria-label': `Isi form dengan ${label}` },
        text: 'Isi Form',
        on: {
          click: () => {
            mode = 'login';
            renderPage();
            const eInput = document.getElementById('auth-email') as HTMLInputElement | null;
            const pInput = document.getElementById('auth-password') as HTMLInputElement | null;
            const sBtn = document.getElementById('auth-submit-btn') as HTMLButtonElement | null;
            if (eInput) eInput.value = email;
            if (pInput) pInput.value = password;
            showToast({ message: `Kredensial ${label} diisi. Tekan “Masuk ke akun”.` });
            sBtn?.focus();
          },
        },
      }),
    ],
  });
}

function renderPage(): void {
  if (!root) return;

  const mobileHeader = createEl('div', {
    className: 'lg:hidden',
    children: [createAppHeader({ title: 'Akun NgekosSehat', backHref: './index.html' })],
  });

  const tabBar = createEl('div', {
    className: 'grid grid-cols-2 rounded-full border border-slate-200 bg-slate-100 p-1',
    attrs: { role: 'tablist', 'aria-label': 'Pilih Masuk atau Daftar' },
    children: [
      createEl('button', {
        className:
          'ui-tactile min-h-10 rounded-full text-sm font-bold cursor-pointer ' +
          (mode === 'login'
            ? 'bg-emerald-700 text-white shadow-sm'
            : 'text-slate-600 hover:text-slate-900'),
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
          'ui-tactile min-h-10 rounded-full text-sm font-bold cursor-pointer ' +
          (mode === 'register'
            ? 'bg-emerald-700 text-white shadow-sm'
            : 'text-slate-600 hover:text-slate-900'),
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
          placeholder: 'Contoh: Dinda',
          autocomplete: 'name',
        })
      : null;

  const emailField = createInputField({
    id: 'auth-email',
    name: 'email',
    label: 'Email',
    type: 'email',
    placeholder: 'raka@ngekossehat.id',
    autocomplete: 'email',
    required: true,
  });

  const strengthText = createEl('span', { className: 'text-[11px] font-semibold text-slate-600' });
  const strengthBar = createEl('div', {
    className: 'h-full rounded-full transition-all duration-150',
  });
  const strengthMeter =
    mode === 'register'
      ? createEl('div', {
          className: 'mt-1.5 space-y-1',
          children: [
            createEl('div', {
              className: 'h-1.5 w-full overflow-hidden rounded-full bg-slate-200',
              children: [strengthBar],
            }),
            strengthText,
          ],
        })
      : null;

  const passwordField = createInputField({
    id: 'auth-password',
    name: 'password',
    label: 'Kata sandi',
    type: showPassword ? 'text' : 'password',
    placeholder: 'Minimal 6 karakter',
    autocomplete: mode === 'login' ? 'current-password' : 'new-password',
    required: true,
    onInput: (val) => {
      if (mode === 'register') {
        const s = passwordStrengthLabel(val);
        strengthBar.className = `h-full rounded-full transition-all duration-150 ${s.color}`;
        strengthBar.style.width = s.width;
        strengthText.textContent = s.label ? `Kekuatan sandi: ${s.label}` : '';
      }
    },
  });

  const togglePasswordBtn = createEl('button', {
    className:
      'ui-tactile inline-flex min-h-8 items-center gap-1.5 text-xs font-bold text-emerald-700 cursor-pointer',
    attrs: { type: 'button' },
    children: [
      createLucideIcon(showPassword ? EyeOff : Eye, { size: 15 }),
      showPassword ? 'Sembunyikan' : 'Lihat sandi',
    ],
    on: {
      click: () => {
        const eVal = emailField.input.value;
        const pVal = passwordField.input.value;
        showPassword = !showPassword;
        renderPage();
        const ne = document.getElementById('auth-email') as HTMLInputElement | null;
        const np = document.getElementById('auth-password') as HTMLInputElement | null;
        if (ne) ne.value = eVal;
        if (np) np.value = pVal;
      },
    },
  });

  const rememberCheckbox = createEl('input', {
    id: 'auth-remember',
    className: 'h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600',
    attrs: { type: 'checkbox', checked: rememberMe ? true : undefined },
    on: {
      change: () => {
        rememberMe = rememberCheckbox.checked;
      },
    },
  });

  const errorBanner = createEl('p', {
    className:
      'hidden rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-700',
    attrs: { role: 'alert' },
  });

  const submitBtn = createButton({
    label: mode === 'login' ? 'Masuk ke akun' : 'Buat akun gratis',
    variant: 'primary',
    type: 'submit',
    fullWidth: true,
  });
  submitBtn.id = 'auth-submit-btn';

  const formCard = createEl('form', {
    className: 'mt-4 space-y-3.5',
    attrs: { novalidate: '' },
    on: {
      submit: async (e) => {
        e.preventDefault();
        emailField.setError(null);
        passwordField.setError(null);
        errorBanner.className = 'hidden';

        const email = emailField.input.value.trim();
        const password = passwordField.input.value;
        if (!email || !email.includes('@')) {
          emailField.setError('Masukkan alamat email yang valid (atau tekan “Isi Form”).');
          errorBanner.textContent = 'Masukkan alamat email yang valid terlebih dahulu.';
          errorBanner.className =
            'rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-700';
          triggerErrorShake(formCard);
          return;
        }
        if (password.length < 6) {
          passwordField.setError('Kata sandi minimal 6 karakter.');
          errorBanner.textContent = 'Kata sandi minimal 6 karakter.';
          errorBanner.className =
            'rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-700';
          triggerErrorShake(formCard);
          return;
        }

        let redirecting = false;
        submitBtn.setLoading(
          true,
          mode === 'login' ? 'Memeriksa kredensial...' : 'Mendaftarkan akun...',
        );
        try {
          const result =
            mode === 'login'
              ? await signInWithEmail(email, password, rememberMe)
              : await signUpWithEmail(email, password, nameField?.input.value);

          if (result.error || !result.data) {
            errorBanner.textContent = result.error ?? COPY.errors.unknown;
            errorBanner.className =
              'rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-700';
            triggerErrorShake(formCard);
            return;
          }

          redirecting = true;
          submitBtn.setLoading(true, 'Membuka aplikasi...');
          showToast({
            message: `Selamat datang, ${result.data.displayName || result.data.email}!`,
          });
          await redirectAfterAuth(result.data.role);
        } catch {
          errorBanner.textContent = 'Gagal memproses login. Silakan coba tombol Demo di bawah.';
          errorBanner.className =
            'rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-700';
          triggerErrorShake(formCard);
        } finally {
          if (!redirecting) {
            submitBtn.setLoading(false);
          }
        }
      },
    },
    children: [
      nameField?.wrapper ?? null,
      emailField.wrapper,
      createEl('div', {
        children: [
          passwordField.wrapper,
          strengthMeter,
          createEl('div', {
            className: 'mt-1.5 flex items-center justify-between',
            children: [
              createEl('label', {
                className:
                  'inline-flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer',
                attrs: { for: 'auth-remember' },
                children: [rememberCheckbox, 'Ingat sesi saya'],
              }),
              togglePasswordBtn,
            ],
          }),
        ],
      }),
      errorBanner,
      submitBtn,
    ],
  });

  const demoStudentBtn = createButton({
    label: 'Demo Mahasiswa',
    variant: 'accent',
    icon: Sparkles,
    fullWidth: true,
    onClick: async () => {
      demoStudentBtn.setLoading(true, 'Membuka Beranda...');
      try {
        const res = await signInAsDemoJudge();
        if (res.data) {
          navigateTo('./beranda.html');
          return;
        }
        showToast({ message: res.error ?? COPY.errors.unknown });
      } catch {
        showToast({ message: 'Gagal membuka akun demo. Silakan coba lagi.' });
      }
      demoStudentBtn.setLoading(false);
    },
  });

  const demoAdminBtn = createButton({
    label: 'Demo Admin',
    variant: 'secondary',
    icon: ShieldCheck,
    fullWidth: true,
    onClick: async () => {
      demoAdminBtn.setLoading(true, 'Membuka Admin...');
      try {
        const res = await signInAsDemoAdmin();
        if (res.data) {
          navigateTo('./admin.html');
          return;
        }
        showToast({ message: res.error ?? COPY.errors.unknown });
      } catch {
        showToast({ message: 'Gagal membuka panel admin. Silakan coba lagi.' });
      }
      demoAdminBtn.setLoading(false);
    },
  });

  const judgePanel = createEl('section', {
    className: 'sketch-card-amber mt-4 space-y-2.5 rounded-2xl bg-amber-50 p-3.5',
    children: [
      createEl('div', {
        className: 'flex items-center gap-2 text-xs font-bold text-amber-900',
        children: [createLucideIcon(Lock, { size: 15 }), COPY.auth.judgeBoxTitle],
      }),
      createEl('p', {
        className: 'text-xs leading-relaxed text-slate-700',
        text: COPY.auth.judgeBoxDesc,
      }),
      createEl('div', {
        className: 'space-y-1.5',
        children: [
          renderCredentialRow('Akun Mahasiswa (Raka)', LOCAL_DEMO_EMAIL, LOCAL_DEMO_PASSWORD),
          renderCredentialRow('Akun Admin Verifikator', LOCAL_ADMIN_EMAIL, LOCAL_ADMIN_PASSWORD),
        ],
      }),
      createEl('div', {
        className: 'grid gap-2 sm:grid-cols-2',
        children: [demoStudentBtn, demoAdminBtn],
      }),
    ],
  });

  const desktopBrandPanel = createEl('aside', {
    className:
      'hidden lg:flex lg:flex-col lg:justify-between lg:gap-6 lg:rounded-3xl lg:bg-slate-900 lg:p-8 lg:text-white',
    children: [
      createEl('a', {
        className: 'inline-flex items-center gap-2.5',
        attrs: { href: './index.html' },
        children: [
          createSiNasiLogoSvg(38),
          createEl('span', {
            className: 'text-xl font-extrabold tracking-tight',
            text: COPY.brand.name,
          }),
        ],
      }),
      createEl('div', {
        className: 'space-y-5',
        children: [
          createLoginSceneIllustration(),
          createEl('div', {
            children: [
              createEl('p', {
                className: 'font-hand text-3xl leading-none text-amber-400',
                text: '“Kenyang itu direncanakan.”',
              }),
              createEl('h2', {
                className: 'mt-2 text-2xl font-extrabold leading-tight tracking-tight',
                text: 'Biar tanggal 28 rasanya tetap kayak tanggal 1.',
              }),
              createEl('ul', {
                className: 'mt-4 space-y-2.5 text-sm text-slate-300',
                children: [
                  'Jurnal 90 piring & sisa budget tersimpan rapi dalam satu akun',
                  'Rekomendasi 3× makan menyesuaikan isi dompet dan target kalorimu',
                  'Acuan harga pasar nyata (default Kab. Indramayu) yang ikut indeks kota',
                ].map((item) =>
                  createEl('li', {
                    className: 'flex items-start gap-2.5',
                    children: [
                      createLucideIcon(Check, {
                        size: 16,
                        className: 'mt-0.5 shrink-0 text-emerald-400',
                      }),
                      item,
                    ],
                  }),
                ),
              }),
            ],
          }),
        ],
      }),
      createEl('p', {
        className: 'border-t border-slate-800 pt-4 text-xs leading-relaxed text-slate-400',
        text: isDemoFallbackMode()
          ? 'Mode penyimpanan perangkat aktif — akun dan catatan makanmu langsung tersimpan aman di browser ini.'
          : 'Akun tersinkronisasi aman ke cloud.',
      }),
    ],
  });

  const authColumn = createEl('div', {
    className:
      'mx-auto w-full max-w-md rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 lg:max-w-none',
    children: [
      tabBar,
      createEl('div', {
        className: 'mt-4',
        children: [
          createEl('h1', {
            className: 'text-2xl font-extrabold tracking-tight text-slate-900',
            text: mode === 'login' ? COPY.auth.title : 'Bikin akun kost baru',
          }),
          createEl('p', {
            className: 'mt-1 text-xs leading-relaxed text-slate-600',
            text: COPY.auth.subtitle,
          }),
        ],
      }),
      formCard,
      judgePanel,
      createEl('div', {
        className: 'mt-2 text-center',
        children: [
          createEl('a', {
            className:
              'inline-flex min-h-9 items-center gap-1 text-xs font-bold text-slate-600 hover:text-emerald-700',
            attrs: { href: './index.html' },
            children: ['Kembali ke beranda utama', createLucideIcon(ArrowRight, { size: 14 })],
          }),
        ],
      }),
    ],
  });

  const pageWrap = createEl('div', {
    className:
      'mx-auto grid max-w-5xl gap-7 px-4 py-6 lg:min-h-screen lg:grid-cols-2 lg:items-center lg:px-6',
    children: [desktopBrandPanel, authColumn],
  });

  replaceContent(root, [mobileHeader, pageWrap]);
}

renderPage();
