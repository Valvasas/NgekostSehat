import '../styles/main.css';
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Lock,
  Megaphone,
  Pencil,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBasket,
  Store,
  Trash2,
  Utensils,
  X,
} from 'lucide';
import {
  createVerifiedPlaceAsAdmin,
  deleteFoodPriceAsAdmin,
  deleteMenuAsAdmin,
  deletePlaceAsAdmin,
  fetchAllMenusForAdmin,
  fetchAllPlacesForAdmin,
  fetchPriceReportsForAdmin,
  moderatePriceReportAsAdmin,
  resetDemoWorkspaceAsAdmin,
  saveFoodPriceWithCalibrationAsAdmin,
  saveMenuAsAdmin,
  setPlaceStatusAsAdmin,
  toggleMenuVerifiedAsAdmin,
} from '../api/admin';
import { getCurrentUser, signInAsDemoAdmin } from '../api/auth';
import { fetchFoodPrices } from '../api/foodPrices';
import { fetchCities } from '../api/menus';
import {
  createAppShell,
  createBadge,
  createButton,
  createInputField,
  createSkeletonList,
  showConfirmDialog,
  showToast,
} from '../components';
import { COPY } from '../content/copy';
import { createEl, createLucideIcon, replaceContent } from '../lib/dom';
import { formatKalori, formatRupiah } from '../lib/format';
import { triggerErrorShake } from '../lib/motion';
import { calculateSuggestedPortionPrice, previewCommodityPriceImpact } from '../services';
import type {
  City,
  FoodCommodityCategory,
  FoodPriceItem,
  FoodPriceReport,
  MealType,
  MenuItem,
  Place,
  PlaceType,
} from '../types/domain';

const root = document.getElementById('app');

type AdminTab = 'places' | 'prices' | 'menus';

const FOOD_CAT_LABELS: Record<'semua' | FoodCommodityCategory, string> = {
  semua: 'Semua',
  pokok: 'Pokok',
  protein: 'Protein',
  sayur: 'Sayur',
  bumbu: 'Bumbu',
};

async function initPage(): Promise<void> {
  if (!root) return;

  replaceContent(root, [
    createAppShell({
      activeTab: 'admin',
      title: 'Meja Kurasi & Verifikasi',
      subtitle: 'Jaga info warteg & patokan harga pasar tetap jujur buat anak kost',
      content: createSkeletonList(3, 'Memeriksa akses admin'),
    }),
  ]);

  const userRes = await getCurrentUser();
  if (!userRes.data || userRes.data.role !== 'admin') {
    const enterAdminBtn = createButton({
      label: 'Masuk sebagai Admin Demo',
      variant: 'primary',
      icon: ShieldCheck,
      onClick: async () => {
        enterAdminBtn.setLoading(true, 'Mengaktifkan sesi admin...');
        const res = await signInAsDemoAdmin();
        enterAdminBtn.setLoading(false);
        if (res.error) {
          showToast({ message: res.error });
          return;
        }
        window.location.reload();
      },
    });

    const gateCard = createEl('section', {
      className: 'sketch-card-emerald mx-auto max-w-lg rounded-3xl bg-white p-6 text-center sm:p-8',
      children: [
        createEl('span', {
          className:
            'mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-[1.5px] border-slate-900 bg-[#0F172A] text-amber-400',
          children: [createLucideIcon(Lock, { size: 24 })],
        }),
        createEl('h2', {
          className: 'mt-4 text-2xl font-extrabold text-slate-900',
          text: 'Akses khusus Admin Verifikator',
        }),
        createEl('p', {
          className: 'mx-auto mt-2 max-w-[46ch] text-sm leading-relaxed text-slate-600',
          text: userRes.data
            ? `Akun saat ini (${userRes.data.email}) berstatus Mahasiswa. Untuk menjaga keamanan data harga pangan dan moderasi warung, panel ini hanya terbuka untuk peran admin.`
            : 'Masuk memakai akun Admin Verifikator untuk menyetujui warung pending, mengelola harga bahan pangan Kab. Indramayu, dan memverifikasi katalog menu.',
        }),
        createEl('div', {
          className: 'mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center',
          children: [
            enterAdminBtn,
            createEl('a', {
              className:
                'sketch-press inline-flex min-h-11 items-center justify-center rounded-xl bg-white px-4 text-sm font-bold text-slate-900 hover:bg-[#FAF8F5]',
              attrs: { href: './masuk.html' },
              text: 'Halaman Masuk',
            }),
          ],
        }),
        createEl('p', {
          className:
            'mt-5 rounded-xl border border-[#E4DDD0] bg-[#FAF8F5] px-3.5 py-2.5 text-xs font-medium text-slate-600',
          text: 'Kredensial demo lokal: admin@ngekossehat.id / AdminNgekos2026!',
        }),
      ],
    });

    replaceContent(root, [
      createAppShell({
        activeTab: 'admin',
        title: 'Panel Admin & Verifikasi',
        subtitle: 'Dilindungi role guard — hanya dapat diakses akun peran admin',
        content: gateCard,
      }),
    ]);
    return;
  }

  const [citiesRes, placesRes, pricesRes, menusRes, reportsRes] = await Promise.all([
    fetchCities(),
    fetchAllPlacesForAdmin(),
    fetchFoodPrices(),
    fetchAllMenusForAdmin(),
    fetchPriceReportsForAdmin(),
  ]);

  const cities: City[] = citiesRes.data ?? [];
  const defaultCityId = cities.find((c) => c.name === 'Indramayu')?.id ?? cities[0]?.id ?? '';
  let places: Place[] = placesRes.data ?? [];
  let foodPrices: FoodPriceItem[] = pricesRes.data ?? [];
  let menus: MenuItem[] = menusRes.data ?? [];
  let priceReports: FoodPriceReport[] = reportsRes.data ?? [];

  let activeTab: AdminTab = 'places';
  let placeFilter: 'semua' | 'pending' | 'approved' = 'semua';
  let foodCatFilter: 'semua' | FoodCommodityCategory = 'semua';
  let menuSlotFilter: 'semua' | MealType = 'semua';
  let menuStatusFilter: 'semua' | 'verified' | 'sample' = 'semua';

  const modalMount = createEl('div');
  const workspaceEl = createEl('div', { className: 'space-y-5' });

  function closeModal(): void {
    replaceContent(modalMount, []);
    document.body.style.overflow = '';
  }

  async function refreshAllData(): Promise<void> {
    const [pRes, fRes, mRes, rRes] = await Promise.all([
      fetchAllPlacesForAdmin(),
      fetchFoodPrices(),
      fetchAllMenusForAdmin(),
      fetchPriceReportsForAdmin(),
    ]);
    if (pRes.data) places = pRes.data;
    if (fRes.data) foodPrices = fRes.data;
    if (mRes.data) menus = mRes.data;
    if (rRes.data) priceReports = rRes.data;
    render();
  }

  function openModalShell(title: string, subtitle: string, body: HTMLElement): void {
    const closeBtn = createEl('button', {
      className:
        'ui-tactile inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full border border-[#E4DDD0] bg-white text-slate-700 hover:bg-[#F2EDE4] cursor-pointer',
      attrs: { type: 'button', 'aria-label': COPY.actions.close },
      children: [createLucideIcon(X, { size: 18 })],
      on: { click: closeModal },
    });

    const card = createEl('div', {
      className:
        'anim-sheet-up modal-frame-outer max-h-[90vh] w-full max-w-lg rounded-t-3xl sm:rounded-3xl',
      attrs: { role: 'dialog', 'aria-modal': 'true' },
      children: [
        createEl('div', {
          className:
            'flex items-start justify-between gap-3 border-b border-[#E4DDD0] bg-[#FAF8F5] px-5 py-4',
          children: [
            createEl('div', {
              children: [
                createEl('h2', { className: 'text-lg font-extrabold text-slate-900', text: title }),
                createEl('p', { className: 'mt-0.5 text-xs text-slate-600', text: subtitle }),
              ],
            }),
            closeBtn,
          ],
        }),
        createEl('div', {
          className: 'modal-scroll-body px-5 py-4',
          children: [body],
        }),
      ],
    });

    const backdrop = createEl('div', {
      className:
        'anim-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-slate-900/55 sm:items-center sm:p-4',
      on: {
        click: (e) => {
          if (e.target === backdrop) closeModal();
        },
        keydown: (e) => {
          if ((e as KeyboardEvent).key === 'Escape') closeModal();
        },
      },
      children: [card],
    });

    document.body.style.overflow = 'hidden';
    replaceContent(modalMount, [backdrop]);
    closeBtn.focus();
  }

  function openPlaceModal(): void {
    const nameField = createInputField({
      id: 'adm-place-name',
      name: 'name',
      label: 'Nama warung / pasar',
      placeholder: 'Contoh: Warteg Bahari Lohbener',
      required: true,
    });
    const addrField = createInputField({
      id: 'adm-place-addr',
      name: 'address',
      label: 'Alamat lengkap',
      placeholder: 'Jl. Raya Lohbener, Indramayu',
      required: true,
    });
    const priceField = createInputField({
      id: 'adm-place-price',
      name: 'priceRange',
      label: 'Kisaran harga',
      placeholder: 'Rp9.000–Rp15.000/porsi',
      required: true,
    });
    const typeSelect = createEl('select', {
      id: 'adm-place-type',
      className:
        'mt-1.5 min-h-11 w-full rounded-xl border-[1.5px] border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none',
      children: (['warung', 'pasar', 'toko'] as PlaceType[]).map((t) =>
        createEl('option', { attrs: { value: t }, text: COPY.placeTypeLabels[t] }),
      ),
    });
    const submitBtn = createButton({
      label: 'Simpan & Langsung Terverifikasi',
      variant: 'primary',
      type: 'submit',
      fullWidth: true,
    });

    const form = createEl('form', {
      className: 'space-y-3.5',
      attrs: { novalidate: '' },
      on: {
        submit: async (e) => {
          e.preventDefault();
          const name = nameField.input.value.trim();
          const address = addrField.input.value.trim();
          const priceRange = priceField.input.value.trim();
          if (!name || !address || !priceRange) {
            triggerErrorShake(form);
            showToast({ message: 'Lengkapi nama, alamat, dan kisaran harga.' });
            return;
          }
          submitBtn.setLoading(true, 'Menyimpan...');
          const res = await createVerifiedPlaceAsAdmin({
            cityId: defaultCityId,
            name,
            type: typeSelect.value as PlaceType,
            address,
            priceRange,
          });
          submitBtn.setLoading(false);
          if (res.error) {
            showToast({ message: res.error });
            return;
          }
          closeModal();
          showToast({ message: `${name} ditambahkan sebagai lokasi terverifikasi.` });
          await refreshAllData();
        },
      },
      children: [
        nameField.wrapper,
        createEl('div', {
          children: [
            createEl('label', {
              className: 'block text-sm font-semibold text-slate-900',
              attrs: { for: 'adm-place-type' },
              text: 'Kategori lokasi',
            }),
            typeSelect,
          ],
        }),
        addrField.wrapper,
        priceField.wrapper,
        submitBtn,
      ],
    });

    openModalShell(
      'Tambah Lokasi Terverifikasi',
      'Otomatis tayang di halaman Lokasi publik.',
      form,
    );
  }

  function openFoodPriceModal(existing?: FoodPriceItem): void {
    const commField = createInputField({
      id: 'adm-fp-comm',
      name: 'commodity',
      label: 'Nama komoditas',
      value: existing?.commodity ?? '',
      placeholder: 'Contoh: Telur ayam ras',
      required: true,
    });
    const unitField = createInputField({
      id: 'adm-fp-unit',
      name: 'unit',
      label: 'Satuan pasar',
      value: existing?.unit ?? 'kg',
      placeholder: 'kg / liter / ikat / papan',
      required: true,
    });
    const priceField = createInputField({
      id: 'adm-fp-price',
      name: 'priceIdr',
      label: 'Harga pasar (Rp)',
      type: 'number',
      value: String(existing?.priceIdr ?? 15000),
      min: 0,
      required: true,
    });
    const portionAmtField = createInputField({
      id: 'adm-fp-pamt',
      name: 'portionAmount',
      label: 'Takaran 1 porsi',
      value: existing?.portionAmount ?? '100 g',
      required: true,
    });
    const portionPriceField = createInputField({
      id: 'adm-fp-pprice',
      name: 'portionPriceIdr',
      label: 'Modal per porsi (Rp)',
      type: 'number',
      value: String(existing?.portionPriceIdr ?? 2000),
      min: 0,
      required: true,
    });
    const sourceField = createInputField({
      id: 'adm-fp-source',
      name: 'marketSource',
      label: 'Sumber pasar',
      value: existing?.marketSource ?? 'Pasar Tradisional Indramayu',
      required: true,
    });
    const noteField = createInputField({
      id: 'adm-fp-note',
      name: 'referenceNote',
      label: 'Catatan rentang / tanggal pantauan',
      value: existing?.referenceNote ?? 'Estimasi pantauan lokal 2026',
    });
    const catSelect = createEl('select', {
      id: 'adm-fp-cat',
      className:
        'mt-1.5 min-h-11 w-full rounded-xl border-[1.5px] border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none',
      children: (['pokok', 'protein', 'sayur', 'bumbu'] as FoodCommodityCategory[]).map((cat) =>
        createEl('option', {
          attrs: { value: cat, selected: existing?.category === cat ? true : undefined },
          text: FOOD_CAT_LABELS[cat],
        }),
      ),
    });

    const impactHintEl = createEl('div', {
      className:
        'rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs text-slate-700',
      text: existing
        ? 'Ubah harga pasar untuk melihat berapa menu yang otomatis terkalibrasi ulang.'
        : 'Komoditas baru akan langsung tampil di tabel patokan harga publik.',
    });

    if (existing) {
      const updateCalibrationHint = (): void => {
        const nextPrice = Number(priceField.input.value);
        if (!Number.isFinite(nextPrice) || nextPrice <= 0) return;
        const suggestedPortion = calculateSuggestedPortionPrice({
          oldMarketPriceIdr: existing.priceIdr,
          oldPortionPriceIdr: existing.portionPriceIdr,
          newMarketPriceIdr: nextPrice,
        });
        portionPriceField.input.value = String(suggestedPortion);
        const impact = previewCommodityPriceImpact({
          menus,
          commodity: existing,
          newMarketPriceIdr: nextPrice,
        });
        if (impact.affectedMenuCount > 0 && nextPrice !== existing.priceIdr) {
          const dir = impact.avgDeltaIdr > 0 ? 'naik' : impact.avgDeltaIdr < 0 ? 'turun' : 'tetap';
          impactHintEl.textContent = `Simulasi what-if: ${impact.affectedMenuCount} menu otomatis dikalibrasi (rata-rata ${dir} ${formatRupiah(Math.abs(impact.avgDeltaIdr))}/porsi).`;
        } else if (impact.affectedMenuCount > 0) {
          impactHintEl.textContent = `${impact.affectedMenuCount} menu memakai bahan ini (contoh: ${impact.sampleMenuNames.join(', ')}).`;
        } else {
          impactHintEl.textContent =
            'Belum ada menu katalog yang memakai komoditas ini secara langsung.';
        }
      };
      priceField.input.addEventListener('input', updateCalibrationHint);
      updateCalibrationHint();
    }

    const submitBtn = createButton({
      label: existing ? 'Simpan & Kalibrasi Menu' : 'Tambah Komoditas Pangan',
      variant: 'primary',
      type: 'submit',
      fullWidth: true,
    });

    const form = createEl('form', {
      className: 'space-y-3',
      attrs: { novalidate: '' },
      on: {
        submit: async (e) => {
          e.preventDefault();
          const commodity = commField.input.value.trim();
          const unit = unitField.input.value.trim();
          const priceIdr = Number(priceField.input.value);
          const portionAmount = portionAmtField.input.value.trim();
          const portionPriceIdr = Number(portionPriceField.input.value);
          if (!commodity || !unit || !Number.isFinite(priceIdr) || priceIdr <= 0) {
            triggerErrorShake(form);
            showToast({ message: 'Pastikan nama komoditas, satuan, dan harga valid.' });
            return;
          }
          submitBtn.setLoading(true, 'Menyimpan...');
          const res = await saveFoodPriceWithCalibrationAsAdmin({
            id: existing?.id,
            cityId: existing?.cityId ?? defaultCityId,
            commodity,
            category: catSelect.value as FoodCommodityCategory,
            unit,
            priceIdr,
            portionAmount: portionAmount || '1 porsi',
            portionPriceIdr:
              Number.isFinite(portionPriceIdr) && portionPriceIdr >= 0 ? portionPriceIdr : 0,
            marketSource: sourceField.input.value.trim() || 'Pasar Indramayu',
            referenceNote: noteField.input.value.trim(),
          });
          submitBtn.setLoading(false);
          if (res.error || !res.data) {
            showToast({ message: res.error ?? COPY.errors.unknown });
            return;
          }
          closeModal();
          const count = res.data.affectedMenuCount;
          showToast({
            message:
              count > 0
                ? `Harga ${commodity} disimpan & ${count} menu otomatis terkalibrasi!`
                : `Harga ${commodity} disimpan.`,
          });
          await refreshAllData();
        },
      },
      children: [
        commField.wrapper,
        createEl('div', {
          className: 'grid gap-3 sm:grid-cols-2',
          children: [
            createEl('div', {
              children: [
                createEl('label', {
                  className: 'block text-sm font-semibold text-slate-900',
                  attrs: { for: 'adm-fp-cat' },
                  text: 'Kategori',
                }),
                catSelect,
              ],
            }),
            unitField.wrapper,
          ],
        }),
        createEl('div', {
          className: 'grid gap-3 sm:grid-cols-3',
          children: [priceField.wrapper, portionAmtField.wrapper, portionPriceField.wrapper],
        }),
        impactHintEl,
        sourceField.wrapper,
        noteField.wrapper,
        submitBtn,
      ],
    });

    openModalShell(
      existing ? `Edit Harga: ${existing.commodity}` : 'Tambah Komoditas Pangan',
      'Perubahan langsung tersinkron ke tabel patokan publik & state budget mepet.',
      form,
    );
  }

  function openMenuModal(existing?: MenuItem): void {
    const nameField = createInputField({
      id: 'adm-menu-name',
      name: 'name',
      label: 'Nama menu',
      value: existing?.name ?? '',
      placeholder: 'Contoh: Nasi + Telur Balado + Tumis Kangkung',
      required: true,
    });
    const priceField = createInputField({
      id: 'adm-menu-price',
      name: 'priceIdr',
      label: 'Harga estimasi (Rp)',
      type: 'number',
      value: String(existing?.priceIdr ?? 10000),
      min: 1000,
      required: true,
    });
    const kcalField = createInputField({
      id: 'adm-menu-kcal',
      name: 'kcal',
      label: 'Energi (kkal)',
      type: 'number',
      value: String(existing?.kcal ?? 500),
      min: 50,
      required: true,
    });
    const proteinField = createInputField({
      id: 'adm-menu-protein',
      name: 'proteinG',
      label: 'Protein (g)',
      type: 'number',
      value: String(existing?.proteinG ?? 18),
      min: 0,
      required: true,
    });
    const slotSelect = createEl('select', {
      id: 'adm-menu-slot',
      className:
        'mt-1.5 min-h-11 w-full rounded-xl border-[1.5px] border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none',
      children: (['sarapan', 'siang', 'malam'] as MealType[]).map((slot) =>
        createEl('option', {
          attrs: { value: slot, selected: existing?.mealType === slot ? true : undefined },
          text: COPY.mealSlotLabels[slot],
        }),
      ),
    });
    const modeSelect = createEl('select', {
      id: 'adm-menu-mode',
      className:
        'mt-1.5 min-h-11 w-full rounded-xl border-[1.5px] border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none',
      children: [
        createEl('option', {
          attrs: {
            value: 'masak_sendiri',
            selected: !existing?.tags.includes('beli_jadi') ? true : undefined,
          },
          text: 'Masak sendiri',
        }),
        createEl('option', {
          attrs: {
            value: 'beli_jadi',
            selected: existing?.tags.includes('beli_jadi') ? true : undefined,
          },
          text: 'Beli jadi',
        }),
      ],
    });

    const submitBtn = createButton({
      label: existing ? 'Simpan Perubahan Menu' : 'Tambah Menu Baru',
      variant: 'primary',
      type: 'submit',
      fullWidth: true,
    });

    const form = createEl('form', {
      className: 'space-y-3',
      attrs: { novalidate: '' },
      on: {
        submit: async (e) => {
          e.preventDefault();
          const name = nameField.input.value.trim();
          const priceIdr = Number(priceField.input.value);
          const kcal = Number(kcalField.input.value);
          const proteinG = Number(proteinField.input.value);
          if (
            !name ||
            !Number.isFinite(priceIdr) ||
            priceIdr <= 0 ||
            !Number.isFinite(kcal) ||
            kcal <= 0
          ) {
            triggerErrorShake(form);
            showToast({ message: 'Lengkapi nama, harga, dan kalori menu dengan valid.' });
            return;
          }
          submitBtn.setLoading(true, 'Menyimpan...');
          const modeTag = modeSelect.value;
          const nextTags = Array.from(
            new Set([
              ...(existing?.tags ?? []).filter((t) => t !== 'beli_jadi' && t !== 'masak_sendiri'),
              modeTag,
            ]),
          );
          const res = await saveMenuAsAdmin({
            id: existing?.id,
            cityId: existing?.cityId ?? defaultCityId,
            name,
            mealType: slotSelect.value as MealType,
            priceIdr,
            kcal,
            proteinG: Number.isFinite(proteinG) ? proteinG : 0,
            carbsG: existing?.carbsG ?? 60,
            fatG: existing?.fatG ?? 14,
            ingredients: existing?.ingredients ?? [
              { name: 'Bahan pokok & lauk utama', amount: '1 porsi', estimatedPriceIdr: priceIdr },
            ],
            steps: existing?.steps ?? [
              'Siapkan bahan sesuai takaran.',
              'Masak hingga matang dan sajikan hangat.',
            ],
            tags: nextTags,
            isInstantNoodle: existing?.isInstantNoodle ?? false,
            verified: existing?.verified ?? true,
            source: existing?.source ?? 'verifikasi_admin_indramayu_2026',
          });
          submitBtn.setLoading(false);
          if (res.error) {
            showToast({ message: res.error });
            return;
          }
          closeModal();
          showToast({ message: `Menu “${name}” disimpan.` });
          await refreshAllData();
        },
      },
      children: [
        nameField.wrapper,
        createEl('div', {
          className: 'grid gap-3 sm:grid-cols-2',
          children: [
            createEl('div', {
              children: [
                createEl('label', {
                  className: 'block text-sm font-semibold text-slate-900',
                  attrs: { for: 'adm-menu-slot' },
                  text: 'Slot makan',
                }),
                slotSelect,
              ],
            }),
            createEl('div', {
              children: [
                createEl('label', {
                  className: 'block text-sm font-semibold text-slate-900',
                  attrs: { for: 'adm-menu-mode' },
                  text: 'Mode penyajian',
                }),
                modeSelect,
              ],
            }),
          ],
        }),
        createEl('div', {
          className: 'grid gap-3 sm:grid-cols-3',
          children: [priceField.wrapper, kcalField.wrapper, proteinField.wrapper],
        }),
        submitBtn,
      ],
    });

    openModalShell(
      existing ? `Edit Menu: ${existing.name}` : 'Tambah Menu Katalog',
      'Menu terverifikasi akan menampilkan centang verifikasi di kartu paket makan.',
      form,
    );
  }

  function renderPlacesPanel(): HTMLElement {
    const filtered = places.filter((p) =>
      placeFilter === 'semua' ? true : p.status === placeFilter,
    );

    const handleApprovePlace = async (place: Place): Promise<void> => {
      const res = await setPlaceStatusAsAdmin(place.id, 'approved');
      if (res.error) {
        showToast({ message: res.error });
        return;
      }
      showToast({
        message: `${place.name} disetujui & tayang publik!`,
      });
      await refreshAllData();
    };

    const handleHoldPlace = async (place: Place): Promise<void> => {
      await setPlaceStatusAsAdmin(place.id, 'pending');
      showToast({
        message: `${place.name} dikembalikan ke antrean cek.`,
      });
      await refreshAllData();
    };

    const handleDeletePlace = async (place: Place): Promise<void> => {
      const ok = await showConfirmDialog({
        title: `Hapus ${place.name}?`,
        description:
          'Lokasi warung/pasar ini akan dihapus dari daftar moderasi dan direktori publik.',
        confirmLabel: 'Ya, hapus',
        cancelLabel: 'Batal',
        variant: 'danger',
      });
      if (!ok) return;
      await deletePlaceAsAdmin(place.id);
      showToast({ message: `${place.name} dihapus.` });
      await refreshAllData();
    };

    const mobileCards = createEl('div', {
      className: 'space-y-3 md:hidden',
      children:
        filtered.length === 0
          ? [
              createEl('div', {
                className: 'warm-card rounded-2xl p-6 text-center text-xs text-slate-500',
                text: 'Tidak ada lokasi pada filter status ini.',
              }),
            ]
          : filtered.map((place) =>
              createEl('article', {
                className: 'warm-card rounded-2xl p-4',
                children: [
                  createEl('div', {
                    className: 'flex items-start justify-between gap-2',
                    children: [
                      createEl('div', {
                        className: 'min-w-0',
                        children: [
                          createEl('h3', {
                            className: 'text-sm font-extrabold text-slate-900',
                            text: place.name,
                          }),
                          createEl('p', {
                            className: 'mt-0.5 text-xs text-slate-600',
                            text: place.address,
                          }),
                        ],
                      }),
                      createBadge(
                        place.status === 'approved'
                          ? COPY.badges.verifiedPlace
                          : COPY.badges.pendingPlace,
                        place.status === 'approved' ? 'emerald' : 'amber',
                      ),
                    ],
                  }),
                  createEl('div', {
                    className:
                      'mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-[#E4DDD0] bg-[#FAF8F5] px-3 py-2 text-xs',
                    children: [
                      createBadge(COPY.placeTypeLabels[place.type], 'neutral'),
                      createEl('span', {
                        className: 'font-bold text-slate-800 tabular-nums',
                        text: place.priceRange,
                      }),
                    ],
                  }),
                  createEl('div', {
                    className: 'mt-3 flex items-center gap-2',
                    children: [
                      place.status === 'pending'
                        ? createEl('button', {
                            className:
                              'ui-tactile inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#047857] px-3 text-xs font-bold text-white hover:bg-emerald-800 cursor-pointer',
                            attrs: { type: 'button' },
                            children: [createLucideIcon(Check, { size: 14 }), 'Setujui'],
                            on: { click: () => void handleApprovePlace(place) },
                          })
                        : createEl('button', {
                            className:
                              'ui-tactile inline-flex min-h-11 flex-1 items-center justify-center rounded-xl border border-[#D6CFC2] bg-white px-3 text-xs font-bold text-slate-700 hover:bg-[#FAF8F5] cursor-pointer',
                            attrs: { type: 'button' },
                            text: 'Tahan',
                            on: { click: () => void handleHoldPlace(place) },
                          }),
                      createEl('button', {
                        className:
                          'ui-tactile inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[#D6CFC2] bg-white text-slate-600 hover:border-red-300 hover:bg-red-50 hover:text-red-600 cursor-pointer',
                        attrs: {
                          type: 'button',
                          'aria-label': `Hapus ${place.name}`,
                        },
                        children: [createLucideIcon(Trash2, { size: 15 })],
                        on: { click: () => void handleDeletePlace(place) },
                      }),
                    ],
                  }),
                ],
              }),
            ),
    });

    return createEl('div', {
      className: 'space-y-4',
      children: [
        createEl('div', {
          className:
            'flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between',
          children: [
            createEl('div', {
              className: 'flex flex-wrap gap-1.5',
              children: (
                [
                  { key: 'semua', label: `Semua (${places.length})` },
                  {
                    key: 'pending',
                    label: `Menunggu cek (${places.filter((p) => p.status === 'pending').length})`,
                  },
                  {
                    key: 'approved',
                    label: `Terverifikasi (${places.filter((p) => p.status === 'approved').length})`,
                  },
                ] as const
              ).map((f) =>
                createEl('button', {
                  className:
                    'ui-tactile min-h-10 rounded-full px-3.5 text-xs tabular-nums cursor-pointer ' +
                    (placeFilter === f.key
                      ? 'border-[1.5px] border-emerald-700 bg-[#ECFDF5] font-bold text-emerald-800'
                      : 'border border-[#D6CFC2] bg-white font-medium text-slate-700 hover:border-slate-900 hover:bg-[#FAF8F5]'),
                  attrs: { type: 'button' },
                  text: f.label,
                  on: {
                    click: () => {
                      placeFilter = f.key;
                      render();
                    },
                  },
                }),
              ),
            }),
            createButton({
              label: 'Tambah Lokasi',
              variant: 'primary',
              icon: Plus,
              className: 'w-full sm:w-auto',
              onClick: openPlaceModal,
            }),
          ],
        }),
        mobileCards,
        createEl('div', {
          className: 'warm-card hidden overflow-hidden rounded-2xl md:block',
          children: [
            createEl('div', {
              className: 'overflow-x-auto',
              children: [
                createEl('table', {
                  className: 'w-full text-left',
                  children: [
                    createEl('thead', {
                      className:
                        'border-b border-[#E4DDD0] bg-[#FAF8F5] text-[11px] font-bold uppercase tracking-[0.06em] text-slate-500',
                      children: [
                        createEl('tr', {
                          children: [
                            createEl('th', { className: 'px-4 py-3', text: 'Nama & Alamat' }),
                            createEl('th', { className: 'px-4 py-3', text: 'Kategori' }),
                            createEl('th', { className: 'px-4 py-3', text: 'Kisaran Harga' }),
                            createEl('th', { className: 'px-4 py-3', text: 'Status' }),
                            createEl('th', { className: 'px-4 py-3 text-right', text: 'Aksi' }),
                          ],
                        }),
                      ],
                    }),
                    createEl('tbody', {
                      className: 'divide-y divide-[#E4DDD0]',
                      children:
                        filtered.length === 0
                          ? [
                              createEl('tr', {
                                children: [
                                  createEl('td', {
                                    className: 'px-4 py-8 text-center text-xs text-slate-500',
                                    attrs: { colspan: 5 },
                                    text: 'Tidak ada lokasi pada filter status ini.',
                                  }),
                                ],
                              }),
                            ]
                          : filtered.map((place) =>
                              createEl('tr', {
                                className: 'transition-colors hover:bg-[#FAF8F5]',
                                children: [
                                  createEl('td', {
                                    className: 'px-4 py-3.5',
                                    children: [
                                      createEl('p', {
                                        className: 'text-xs font-bold text-slate-900',
                                        text: place.name,
                                      }),
                                      createEl('p', {
                                        className: 'text-[11px] text-slate-500',
                                        text: place.address,
                                      }),
                                    ],
                                  }),
                                  createEl('td', {
                                    className: 'px-4 py-3.5 text-xs text-slate-700',
                                    text: COPY.placeTypeLabels[place.type],
                                  }),
                                  createEl('td', {
                                    className:
                                      'px-4 py-3.5 text-xs font-semibold text-slate-800 tabular-nums',
                                    text: place.priceRange,
                                  }),
                                  createEl('td', {
                                    className: 'px-4 py-3.5',
                                    children: [
                                      createBadge(
                                        place.status === 'approved'
                                          ? COPY.badges.verifiedPlace
                                          : COPY.badges.pendingPlace,
                                        place.status === 'approved' ? 'emerald' : 'amber',
                                      ),
                                    ],
                                  }),
                                  createEl('td', {
                                    className: 'px-4 py-3.5 text-right',
                                    children: [
                                      createEl('div', {
                                        className: 'inline-flex items-center justify-end gap-1.5',
                                        children: [
                                          place.status === 'pending'
                                            ? createEl('button', {
                                                className:
                                                  'ui-tactile inline-flex min-h-10 items-center gap-1 rounded-xl bg-[#047857] px-3 text-xs font-bold text-white hover:bg-emerald-800 cursor-pointer',
                                                attrs: { type: 'button' },
                                                children: [
                                                  createLucideIcon(Check, { size: 13 }),
                                                  'Setujui',
                                                ],
                                                on: { click: () => void handleApprovePlace(place) },
                                              })
                                            : createEl('button', {
                                                className:
                                                  'ui-tactile inline-flex min-h-10 items-center rounded-xl border border-[#D6CFC2] bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-[#FAF8F5] cursor-pointer',
                                                attrs: { type: 'button' },
                                                text: 'Tahan',
                                                on: { click: () => void handleHoldPlace(place) },
                                              }),
                                          createEl('button', {
                                            className:
                                              'ui-tactile inline-flex min-h-10 min-w-10 items-center justify-center rounded-xl border border-[#D6CFC2] bg-white text-slate-500 hover:border-red-300 hover:bg-red-50 hover:text-red-600 cursor-pointer',
                                            attrs: {
                                              type: 'button',
                                              'aria-label': `Hapus ${place.name}`,
                                            },
                                            children: [createLucideIcon(Trash2, { size: 14 })],
                                            on: { click: () => void handleDeletePlace(place) },
                                          }),
                                        ],
                                      }),
                                    ],
                                  }),
                                ],
                              }),
                            ),
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    });
  }

  function renderFoodPricesPanel(): HTMLElement {
    const filtered = foodPrices.filter((f) =>
      foodCatFilter === 'semua' ? true : f.category === foodCatFilter,
    );
    const pendingReports = priceReports.filter((r) => r.status === 'pending');

    const handleDeleteFoodPrice = async (item: FoodPriceItem): Promise<void> => {
      const ok = await showConfirmDialog({
        title: `Hapus ${item.commodity}?`,
        description:
          'Data harga pangan acuan ini akan dihapus dari daftar komoditas Kab. Indramayu.',
        confirmLabel: 'Ya, hapus',
        cancelLabel: 'Batal',
        variant: 'danger',
      });
      if (!ok) return;
      await deleteFoodPriceAsAdmin(item.id);
      showToast({ message: `${item.commodity} dihapus.` });
      await refreshAllData();
    };

    const reportsQueueCard =
      pendingReports.length > 0
        ? createEl('section', {
            className: 'sketch-card-amber space-y-3 rounded-2xl bg-[#FEF3C7]/75 p-4',
            children: [
              createEl('div', {
                className: 'flex flex-wrap items-center justify-between gap-2',
                children: [
                  createEl('div', {
                    className: 'flex items-center gap-2',
                    children: [
                      createLucideIcon(Megaphone, { size: 17, className: 'text-[#B45309]' }),
                      createEl('h3', {
                        className: 'text-sm font-extrabold text-slate-900',
                        text: 'Antrean Laporan Harga Mahasiswa',
                      }),
                    ],
                  }),
                  createBadge(`${pendingReports.length} menunggu cek`, 'amber'),
                ],
              }),
              createEl('div', {
                className: 'space-y-2.5',
                children: pendingReports.map((report) => {
                  const targetCommodity = foodPrices.find((f) => f.id === report.foodPriceId);
                  const deltaPrice = report.reportedPriceIdr - report.oldPriceIdr;
                  const impact = targetCommodity
                    ? previewCommodityPriceImpact({
                        menus,
                        commodity: targetCommodity,
                        newMarketPriceIdr: report.reportedPriceIdr,
                      })
                    : { affectedMenuCount: 0, sampleMenuNames: [], avgDeltaIdr: 0 };

                  return createEl('div', {
                    className:
                      'flex flex-col justify-between gap-3 rounded-xl border border-amber-300/80 bg-white p-3.5 sm:flex-row sm:items-center',
                    children: [
                      createEl('div', {
                        className: 'min-w-0 space-y-1',
                        children: [
                          createEl('div', {
                            className: 'flex flex-wrap items-center gap-2',
                            children: [
                              createEl('p', {
                                className: 'text-sm font-extrabold text-slate-900',
                                text: report.commodity,
                              }),
                              createBadge(
                                `${deltaPrice >= 0 ? '+' : ''}${formatRupiah(deltaPrice)}`,
                                deltaPrice > 0 ? 'red' : 'emerald',
                              ),
                            ],
                          }),
                          createEl('p', {
                            className:
                              'flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-700 tabular-nums',
                            children: [
                              formatRupiah(report.oldPriceIdr),
                              createLucideIcon(ArrowRight, {
                                size: 12,
                                className: 'text-slate-400',
                              }),
                              `${formatRupiah(report.reportedPriceIdr)}/${report.unit}`,
                              `· ${report.marketSource}`,
                            ],
                          }),
                          createEl('p', {
                            className: 'text-[11px] text-slate-600',
                            text: `${report.reporterName}: “${report.note}”`,
                          }),
                          createEl('p', {
                            className: 'text-[11px] font-bold text-emerald-800',
                            text:
                              impact.affectedMenuCount > 0
                                ? `Mengkalibrasi otomatis ${impact.affectedMenuCount} menu katalog`
                                : 'Menyimpan pembaruan harga bahan acuan',
                          }),
                        ],
                      }),
                      createEl('div', {
                        className: 'flex shrink-0 flex-wrap items-center gap-2',
                        children: [
                          createEl('button', {
                            className:
                              'ui-tactile inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#047857] px-3.5 text-xs font-bold text-white hover:bg-emerald-800 cursor-pointer sm:flex-initial',
                            attrs: { type: 'button' },
                            children: [
                              createLucideIcon(Check, { size: 14 }),
                              'Setujui & Kalibrasi',
                            ],
                            on: {
                              click: async () => {
                                const res = await moderatePriceReportAsAdmin(report.id, 'approved');
                                if (res.error || !res.data) {
                                  showToast({ message: res.error ?? COPY.errors.unknown });
                                  return;
                                }
                                const affected = res.data.affectedMenuCount;
                                showToast({
                                  message: `Disetujui! Harga ${report.commodity} diperbarui & ${affected} menu otomatis terkalibrasi.`,
                                });
                                await refreshAllData();
                              },
                            },
                          }),
                          createEl('button', {
                            className:
                              'ui-tactile inline-flex min-h-11 items-center justify-center rounded-xl border border-[#D6CFC2] bg-white px-3.5 text-xs font-bold text-slate-700 hover:border-red-300 hover:bg-red-50 hover:text-red-700 cursor-pointer',
                            attrs: { type: 'button' },
                            text: 'Tolak',
                            on: {
                              click: async () => {
                                const res = await moderatePriceReportAsAdmin(report.id, 'rejected');
                                if (res.error) {
                                  showToast({ message: res.error });
                                  return;
                                }
                                showToast({
                                  message: `Laporan harga ${report.commodity} ditolak.`,
                                });
                                await refreshAllData();
                              },
                            },
                          }),
                        ],
                      }),
                    ],
                  });
                }),
              }),
            ],
          })
        : null;

    const mobileCards = createEl('div', {
      className: 'space-y-3 md:hidden',
      children: filtered.map((item) =>
        createEl('article', {
          className: 'warm-card rounded-2xl p-4',
          children: [
            createEl('div', {
              className: 'flex items-start justify-between gap-2',
              children: [
                createEl('h3', {
                  className: 'text-sm font-extrabold text-slate-900',
                  text: item.commodity,
                }),
                createBadge(FOOD_CAT_LABELS[item.category], 'neutral'),
              ],
            }),
            createEl('div', {
              className:
                'mt-3 grid grid-cols-2 gap-2.5 rounded-xl border border-[#E4DDD0] bg-[#FAF8F5] p-3',
              children: [
                createEl('div', {
                  children: [
                    createEl('p', {
                      className: 'text-[10px] font-bold uppercase tracking-[0.06em] text-slate-500',
                      text: 'Harga Pasar',
                    }),
                    createEl('p', {
                      className: 'mt-0.5 text-sm font-bold text-slate-900 tabular-nums',
                      text: `${formatRupiah(item.priceIdr)}/${item.unit}`,
                    }),
                    createEl('p', {
                      className: 'mt-0.5 text-[11px] text-slate-500',
                      text: item.portionAmount,
                    }),
                  ],
                }),
                createEl('div', {
                  className: 'border-l border-[#E4DDD0] pl-2.5',
                  children: [
                    createEl('p', {
                      className:
                        'text-[10px] font-bold uppercase tracking-[0.06em] text-emerald-800',
                      text: 'Modal / Porsi',
                    }),
                    createEl('p', {
                      className: 'mt-0.5 text-base font-extrabold text-emerald-800 tabular-nums',
                      text: formatRupiah(item.portionPriceIdr),
                    }),
                  ],
                }),
              ],
            }),
            createEl('p', {
              className: 'mt-2.5 text-xs text-slate-600',
              text: `Sumber: ${item.marketSource}`,
            }),
            createEl('div', {
              className: 'mt-3 flex items-center gap-2',
              children: [
                createEl('button', {
                  className:
                    'ui-tactile inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#D6CFC2] bg-white px-3 text-xs font-bold text-slate-800 hover:border-slate-900 hover:bg-[#FAF8F5] cursor-pointer',
                  attrs: { type: 'button' },
                  children: [createLucideIcon(Pencil, { size: 13 }), 'Edit Harga'],
                  on: { click: () => openFoodPriceModal(item) },
                }),
                createEl('button', {
                  className:
                    'ui-tactile inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[#D6CFC2] bg-white text-slate-600 hover:border-red-300 hover:bg-red-50 hover:text-red-600 cursor-pointer',
                  attrs: {
                    type: 'button',
                    'aria-label': `Hapus ${item.commodity}`,
                  },
                  children: [createLucideIcon(Trash2, { size: 15 })],
                  on: { click: () => void handleDeleteFoodPrice(item) },
                }),
              ],
            }),
          ],
        }),
      ),
    });

    return createEl('div', {
      className: 'space-y-4',
      children: [
        reportsQueueCard,
        createEl('div', {
          className:
            'flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between',
          children: [
            createEl('div', {
              className: 'flex flex-wrap gap-1.5',
              children: (['semua', 'pokok', 'protein', 'sayur', 'bumbu'] as const).map((cat) =>
                createEl('button', {
                  className:
                    'ui-tactile min-h-10 rounded-full px-3.5 text-xs cursor-pointer ' +
                    (foodCatFilter === cat
                      ? 'border-[1.5px] border-emerald-700 bg-[#ECFDF5] font-bold text-emerald-800'
                      : 'border border-[#D6CFC2] bg-white font-medium text-slate-700 hover:border-slate-900 hover:bg-[#FAF8F5]'),
                  attrs: { type: 'button' },
                  text: FOOD_CAT_LABELS[cat],
                  on: {
                    click: () => {
                      foodCatFilter = cat;
                      render();
                    },
                  },
                }),
              ),
            }),
            createButton({
              label: 'Tambah Bahan Pangan',
              variant: 'primary',
              icon: Plus,
              className: 'w-full sm:w-auto',
              onClick: () => openFoodPriceModal(),
            }),
          ],
        }),
        mobileCards,
        createEl('div', {
          className: 'warm-card hidden overflow-hidden rounded-2xl md:block',
          children: [
            createEl('div', {
              className: 'overflow-x-auto',
              children: [
                createEl('table', {
                  className: 'w-full text-left',
                  children: [
                    createEl('thead', {
                      className:
                        'border-b border-[#E4DDD0] bg-[#FAF8F5] text-[11px] font-bold uppercase tracking-[0.06em] text-slate-500',
                      children: [
                        createEl('tr', {
                          children: [
                            createEl('th', { className: 'px-4 py-3', text: 'Komoditas' }),
                            createEl('th', {
                              className: 'px-4 py-3 text-right',
                              text: 'Harga Pasar',
                            }),
                            createEl('th', { className: 'px-4 py-3', text: 'Takaran Porsi' }),
                            createEl('th', {
                              className: 'px-4 py-3 text-right',
                              text: 'Modal/Porsi',
                            }),
                            createEl('th', { className: 'px-4 py-3', text: 'Sumber Pasar' }),
                            createEl('th', { className: 'px-4 py-3 text-right', text: 'Aksi' }),
                          ],
                        }),
                      ],
                    }),
                    createEl('tbody', {
                      className: 'divide-y divide-[#E4DDD0]',
                      children: filtered.map((item) =>
                        createEl('tr', {
                          className: 'transition-colors hover:bg-[#FAF8F5]',
                          children: [
                            createEl('td', {
                              className: 'px-4 py-3.5',
                              children: [
                                createEl('p', {
                                  className: 'text-xs font-bold text-slate-900',
                                  text: item.commodity,
                                }),
                                createEl('p', {
                                  className: 'text-[11px] text-slate-500',
                                  text: FOOD_CAT_LABELS[item.category],
                                }),
                              ],
                            }),
                            createEl('td', {
                              className:
                                'px-4 py-3.5 text-right text-xs font-bold text-slate-900 tabular-nums',
                              text: `${formatRupiah(item.priceIdr)}/${item.unit}`,
                            }),
                            createEl('td', {
                              className: 'px-4 py-3.5 text-xs text-slate-700',
                              text: item.portionAmount,
                            }),
                            createEl('td', {
                              className:
                                'px-4 py-3.5 text-right text-xs font-extrabold text-emerald-800 tabular-nums',
                              text: formatRupiah(item.portionPriceIdr),
                            }),
                            createEl('td', {
                              className: 'px-4 py-3.5 text-[11px] text-slate-600',
                              text: item.marketSource,
                            }),
                            createEl('td', {
                              className: 'px-4 py-3.5 text-right',
                              children: [
                                createEl('div', {
                                  className: 'inline-flex items-center gap-1.5',
                                  children: [
                                    createEl('button', {
                                      className:
                                        'ui-tactile inline-flex min-h-10 items-center gap-1 rounded-xl border border-[#D6CFC2] bg-white px-3 text-xs font-bold text-slate-800 hover:border-slate-900 hover:bg-[#FAF8F5] cursor-pointer',
                                      attrs: { type: 'button' },
                                      children: [createLucideIcon(Pencil, { size: 13 }), 'Edit'],
                                      on: { click: () => openFoodPriceModal(item) },
                                    }),
                                    createEl('button', {
                                      className:
                                        'ui-tactile inline-flex min-h-10 min-w-10 items-center justify-center rounded-xl border border-[#D6CFC2] bg-white text-slate-500 hover:border-red-300 hover:bg-red-50 hover:text-red-600 cursor-pointer',
                                      attrs: {
                                        type: 'button',
                                        'aria-label': `Hapus ${item.commodity}`,
                                      },
                                      children: [createLucideIcon(Trash2, { size: 14 })],
                                      on: { click: () => void handleDeleteFoodPrice(item) },
                                    }),
                                  ],
                                }),
                              ],
                            }),
                          ],
                        }),
                      ),
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    });
  }

  function renderMenusPanel(): HTMLElement {
    const filtered = menus.filter((m) => {
      if (menuSlotFilter !== 'semua' && m.mealType !== menuSlotFilter) return false;
      if (menuStatusFilter === 'verified' && !m.verified) return false;
      if (menuStatusFilter === 'sample' && m.verified) return false;
      return true;
    });

    const handleToggleMenuVerified = async (menu: MenuItem): Promise<void> => {
      await toggleMenuVerifiedAsAdmin(menu.id, !menu.verified);
      showToast({
        message: menu.verified
          ? `${menu.name} ditandai sebagai sampel.`
          : `${menu.name} berhasil diverifikasi!`,
      });
      await refreshAllData();
    };

    const handleDeleteMenu = async (menu: MenuItem): Promise<void> => {
      const ok = await showConfirmDialog({
        title: `Hapus menu ${menu.name}?`,
        description: 'Menu ini akan dihapus dari katalog rekomendasi harian.',
        confirmLabel: 'Ya, hapus',
        cancelLabel: 'Batal',
        variant: 'danger',
      });
      if (!ok) return;
      await deleteMenuAsAdmin(menu.id);
      showToast({ message: `Menu ${menu.name} dihapus.` });
      await refreshAllData();
    };

    const mobileCards = createEl('div', {
      className: 'space-y-3 md:hidden',
      children:
        filtered.length === 0
          ? [
              createEl('div', {
                className: 'warm-card rounded-2xl p-6 text-center text-xs text-slate-500',
                text: 'Tidak ada menu yang cocok dengan filter ini.',
              }),
            ]
          : filtered.map((menu) =>
              createEl('article', {
                className: 'warm-card rounded-2xl p-4',
                children: [
                  createEl('div', {
                    className: 'flex items-start justify-between gap-2',
                    children: [
                      createEl('div', {
                        className: 'min-w-0',
                        children: [
                          createEl('h3', {
                            className: 'text-sm font-extrabold text-slate-900',
                            text: menu.name,
                          }),
                          createEl('p', {
                            className: 'mt-0.5 text-xs text-slate-500',
                            text: `${COPY.mealSlotLabels[menu.mealType]} · ${
                              menu.tags.includes('beli_jadi') ? 'Beli jadi' : 'Masak sendiri'
                            }`,
                          }),
                        ],
                      }),
                      createBadge(
                        menu.verified ? COPY.badges.verifiedMenu : COPY.badges.sampleMenu,
                        menu.verified ? 'emerald' : 'amber',
                      ),
                    ],
                  }),
                  createEl('div', {
                    className:
                      'mt-3 grid grid-cols-2 gap-2.5 rounded-xl border border-[#E4DDD0] bg-[#FAF8F5] p-3',
                    children: [
                      createEl('div', {
                        children: [
                          createEl('p', {
                            className:
                              'text-[10px] font-bold uppercase tracking-[0.06em] text-slate-500',
                            text: 'Harga Estimasi',
                          }),
                          createEl('p', {
                            className: 'mt-0.5 text-sm font-extrabold text-slate-900 tabular-nums',
                            text: formatRupiah(menu.priceIdr),
                          }),
                        ],
                      }),
                      createEl('div', {
                        className: 'border-l border-[#E4DDD0] pl-2.5',
                        children: [
                          createEl('p', {
                            className:
                              'text-[10px] font-bold uppercase tracking-[0.06em] text-slate-500',
                            text: 'Gizi',
                          }),
                          createEl('p', {
                            className: 'mt-0.5 text-sm font-bold text-emerald-800 tabular-nums',
                            text: `${formatKalori(menu.kcal)} · ${Math.round(menu.proteinG)}g`,
                          }),
                        ],
                      }),
                    ],
                  }),
                  createEl('div', {
                    className: 'mt-3 flex items-center gap-2',
                    children: [
                      createEl('button', {
                        className:
                          'ui-tactile inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold cursor-pointer ' +
                          (menu.verified
                            ? 'border border-[#D6CFC2] bg-white text-slate-700 hover:bg-[#FAF8F5]'
                            : 'bg-[#047857] text-white hover:bg-emerald-800'),
                        attrs: { type: 'button' },
                        children: [
                          createLucideIcon(BadgeCheck, { size: 14 }),
                          menu.verified ? 'Batalkan' : 'Verifikasi',
                        ],
                        on: { click: () => void handleToggleMenuVerified(menu) },
                      }),
                      createEl('button', {
                        className:
                          'ui-tactile inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[#D6CFC2] bg-white text-slate-700 hover:border-slate-900 hover:bg-[#FAF8F5] cursor-pointer',
                        attrs: { type: 'button', 'aria-label': `Edit ${menu.name}` },
                        children: [createLucideIcon(Pencil, { size: 14 })],
                        on: { click: () => openMenuModal(menu) },
                      }),
                      createEl('button', {
                        className:
                          'ui-tactile inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[#D6CFC2] bg-white text-slate-600 hover:border-red-300 hover:bg-red-50 hover:text-red-600 cursor-pointer',
                        attrs: { type: 'button', 'aria-label': `Hapus ${menu.name}` },
                        children: [createLucideIcon(Trash2, { size: 15 })],
                        on: { click: () => void handleDeleteMenu(menu) },
                      }),
                    ],
                  }),
                ],
              }),
            ),
    });

    return createEl('div', {
      className: 'space-y-4',
      children: [
        createEl('div', {
          className:
            'flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between',
          children: [
            createEl('div', {
              className: 'flex flex-wrap gap-1.5',
              children: [
                ...(['semua', 'sarapan', 'siang', 'malam'] as const).map((slot) =>
                  createEl('button', {
                    className:
                      'ui-tactile min-h-10 rounded-full px-3 text-xs cursor-pointer ' +
                      (menuSlotFilter === slot
                        ? 'border-[1.5px] border-emerald-700 bg-[#ECFDF5] font-bold text-emerald-800'
                        : 'border border-[#D6CFC2] bg-white font-medium text-slate-700 hover:border-slate-900 hover:bg-[#FAF8F5]'),
                    attrs: { type: 'button' },
                    text: slot === 'semua' ? 'Semua Slot' : COPY.mealSlotLabels[slot],
                    on: {
                      click: () => {
                        menuSlotFilter = slot;
                        render();
                      },
                    },
                  }),
                ),
                ...(['semua', 'verified', 'sample'] as const).map((st) =>
                  createEl('button', {
                    className:
                      'ui-tactile min-h-10 rounded-full px-3 text-xs cursor-pointer ' +
                      (menuStatusFilter === st
                        ? 'border-[1.5px] border-[#0F172A] bg-[#0F172A] font-bold text-white'
                        : 'border border-[#E4DDD0] bg-[#F2EDE4] font-medium text-slate-700 hover:bg-white'),
                    attrs: { type: 'button' },
                    text:
                      st === 'semua'
                        ? 'Semua Status'
                        : st === 'verified'
                          ? 'Terverifikasi'
                          : 'Sampel',
                    on: {
                      click: () => {
                        menuStatusFilter = st;
                        render();
                      },
                    },
                  }),
                ),
              ],
            }),
            createButton({
              label: 'Tambah Menu',
              variant: 'primary',
              icon: Plus,
              className: 'w-full sm:w-auto',
              onClick: () => openMenuModal(),
            }),
          ],
        }),
        mobileCards,
        createEl('div', {
          className: 'warm-card hidden overflow-hidden rounded-2xl md:block',
          children: [
            createEl('div', {
              className: 'overflow-x-auto',
              children: [
                createEl('table', {
                  className: 'w-full text-left',
                  children: [
                    createEl('thead', {
                      className:
                        'border-b border-[#E4DDD0] bg-[#FAF8F5] text-[11px] font-bold uppercase tracking-[0.06em] text-slate-500',
                      children: [
                        createEl('tr', {
                          children: [
                            createEl('th', { className: 'px-4 py-3', text: 'Menu' }),
                            createEl('th', { className: 'px-4 py-3', text: 'Slot' }),
                            createEl('th', { className: 'px-4 py-3 text-right', text: 'Harga' }),
                            createEl('th', { className: 'px-4 py-3 text-right', text: 'Gizi' }),
                            createEl('th', { className: 'px-4 py-3', text: 'Status Data' }),
                            createEl('th', { className: 'px-4 py-3 text-right', text: 'Aksi' }),
                          ],
                        }),
                      ],
                    }),
                    createEl('tbody', {
                      className: 'divide-y divide-[#E4DDD0]',
                      children:
                        filtered.length === 0
                          ? [
                              createEl('tr', {
                                children: [
                                  createEl('td', {
                                    className: 'px-4 py-8 text-center text-xs text-slate-500',
                                    attrs: { colspan: 6 },
                                    text: 'Tidak ada menu yang cocok dengan filter ini.',
                                  }),
                                ],
                              }),
                            ]
                          : filtered.map((menu) =>
                              createEl('tr', {
                                className: 'transition-colors hover:bg-[#FAF8F5]',
                                children: [
                                  createEl('td', {
                                    className: 'px-4 py-3.5',
                                    children: [
                                      createEl('p', {
                                        className: 'text-xs font-bold text-slate-900',
                                        text: menu.name,
                                      }),
                                      createEl('p', {
                                        className: 'text-[11px] text-slate-500',
                                        text: menu.tags.includes('beli_jadi')
                                          ? 'Beli jadi'
                                          : 'Masak sendiri',
                                      }),
                                    ],
                                  }),
                                  createEl('td', {
                                    className: 'px-4 py-3.5 text-xs text-slate-700',
                                    text: COPY.mealSlotLabels[menu.mealType],
                                  }),
                                  createEl('td', {
                                    className:
                                      'px-4 py-3.5 text-right text-xs font-bold text-slate-900 tabular-nums',
                                    text: formatRupiah(menu.priceIdr),
                                  }),
                                  createEl('td', {
                                    className:
                                      'px-4 py-3.5 text-right text-xs text-slate-600 tabular-nums',
                                    text: `${formatKalori(menu.kcal)} · ${Math.round(menu.proteinG)}g`,
                                  }),
                                  createEl('td', {
                                    className: 'px-4 py-3.5',
                                    children: [
                                      createBadge(
                                        menu.verified
                                          ? COPY.badges.verifiedMenu
                                          : COPY.badges.sampleMenu,
                                        menu.verified ? 'emerald' : 'amber',
                                      ),
                                    ],
                                  }),
                                  createEl('td', {
                                    className: 'px-4 py-3.5 text-right',
                                    children: [
                                      createEl('div', {
                                        className: 'inline-flex items-center gap-1.5',
                                        children: [
                                          createEl('button', {
                                            className:
                                              'ui-tactile inline-flex min-h-10 items-center gap-1 rounded-xl px-3 text-xs font-bold cursor-pointer ' +
                                              (menu.verified
                                                ? 'border border-[#D6CFC2] bg-white text-slate-700 hover:bg-[#FAF8F5]'
                                                : 'bg-[#047857] text-white hover:bg-emerald-800'),
                                            attrs: { type: 'button' },
                                            children: [
                                              createLucideIcon(BadgeCheck, { size: 13 }),
                                              menu.verified ? 'Batalkan' : 'Verifikasi',
                                            ],
                                            on: {
                                              click: () => void handleToggleMenuVerified(menu),
                                            },
                                          }),
                                          createEl('button', {
                                            className:
                                              'ui-tactile inline-flex min-h-10 min-w-10 items-center justify-center rounded-xl border border-[#D6CFC2] bg-white text-slate-600 hover:border-slate-900 hover:bg-[#FAF8F5] cursor-pointer',
                                            attrs: {
                                              type: 'button',
                                              'aria-label': `Edit ${menu.name}`,
                                            },
                                            children: [createLucideIcon(Pencil, { size: 13 })],
                                            on: { click: () => openMenuModal(menu) },
                                          }),
                                          createEl('button', {
                                            className:
                                              'ui-tactile inline-flex min-h-10 min-w-10 items-center justify-center rounded-xl border border-[#D6CFC2] bg-white text-slate-500 hover:border-red-300 hover:bg-red-50 hover:text-red-600 cursor-pointer',
                                            attrs: {
                                              type: 'button',
                                              'aria-label': `Hapus ${menu.name}`,
                                            },
                                            children: [createLucideIcon(Trash2, { size: 14 })],
                                            on: { click: () => void handleDeleteMenu(menu) },
                                          }),
                                        ],
                                      }),
                                    ],
                                  }),
                                ],
                              }),
                            ),
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    });
  }

  function render(): void {
    const pendingCount = places.filter((p) => p.status === 'pending').length;
    const pendingReportsCount = priceReports.filter((r) => r.status === 'pending').length;
    const totalPending = pendingCount + pendingReportsCount;
    const approvedCount = places.filter((p) => p.status === 'approved').length;
    const verifiedMenusCount = menus.filter((m) => m.verified).length;

    const kpiRow = createEl('section', {
      className: 'grid grid-cols-2 gap-3 lg:grid-cols-4',
      children: [
        {
          label: 'MENU TERVERIFIKASI',
          value: `${verifiedMenusCount}/${menus.length}`,
          hint: 'Terkalibrasi pasar Indramayu',
          tone: 'emerald',
        },
        {
          label: 'ANTREAN MODERASI',
          value: String(totalPending),
          hint: `${pendingCount} warung · ${pendingReportsCount} laporan harga`,
          tone: totalPending > 0 ? 'amber' : 'neutral',
        },
        {
          label: 'BAHAN PANGAN',
          value: String(foodPrices.length),
          hint: 'Patokan pokok, protein, sayur',
          tone: 'neutral',
        },
        {
          label: 'LOKASI PUBLIK',
          value: String(approvedCount),
          hint: 'Tayang di halaman Lokasi',
          tone: 'emerald',
        },
      ].map((kpi) =>
        createEl('div', {
          className:
            'rounded-2xl p-4 ' +
            (kpi.tone === 'amber'
              ? 'sketch-card-amber bg-[#FEF3C7]/80'
              : kpi.tone === 'emerald'
                ? 'sketch-card-emerald bg-white'
                : 'warm-card'),
          children: [
            createEl('p', {
              className:
                'text-[10px] font-bold uppercase tracking-[0.06em] text-slate-500 sm:text-[11px]',
              text: kpi.label,
            }),
            createEl('p', {
              className: 'mt-1 text-2xl font-extrabold text-slate-900 tabular-nums sm:text-3xl',
              text: kpi.value,
            }),
            createEl('p', {
              className: 'mt-1 text-[11px] leading-snug text-slate-600 sm:text-xs',
              text: kpi.hint,
            }),
          ],
        }),
      ),
    });

    const tabBar = createEl('div', {
      className:
        'flex flex-col gap-2.5 rounded-2xl border border-[#E4DDD0] bg-[#F2EDE4] p-2.5 lg:flex-row lg:items-center lg:justify-between',
      children: [
        createEl('div', {
          className: 'flex flex-wrap gap-1.5',
          attrs: { role: 'tablist', 'aria-label': 'Bagian panel admin' },
          children: (
            [
              {
                key: 'places',
                label: 'Moderasi Warung',
                icon: Store,
                badge: pendingCount > 0 ? String(pendingCount) : undefined,
              },
              {
                key: 'prices',
                label: 'Harga Pangan Indramayu',
                icon: ShoppingBasket,
                badge: pendingReportsCount > 0 ? String(pendingReportsCount) : undefined,
              },
              { key: 'menus', label: 'Verifikasi Menu', icon: Utensils },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.key;
            return createEl('button', {
              className:
                'ui-tactile inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-3.5 text-xs sm:flex-initial sm:justify-start sm:text-sm cursor-pointer ' +
                (active
                  ? 'bg-[#0F172A] font-bold text-white shadow-sm'
                  : 'border border-[#E4DDD0] bg-white font-semibold text-slate-700 hover:border-slate-900 hover:text-slate-900'),
              attrs: { type: 'button', role: 'tab', 'aria-selected': String(active) },
              children: [
                createLucideIcon(tab.icon, { size: 15, className: 'shrink-0' }),
                createEl('span', { className: 'truncate', text: tab.label }),
                'badge' in tab && tab.badge
                  ? createEl('span', {
                      className: active
                        ? 'rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-extrabold text-slate-900 tabular-nums'
                        : 'rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-extrabold text-[#B45309] tabular-nums',
                      text: tab.badge,
                    })
                  : null,
              ],
              on: {
                click: () => {
                  activeTab = tab.key;
                  render();
                },
              },
            });
          }),
        }),
        createButton({
          label: 'Reset Data Demo Awal',
          variant: 'secondary',
          icon: RotateCcw,
          className: 'w-full lg:w-auto',
          onClick: async () => {
            const ok = await showConfirmDialog({
              title: 'Reset seluruh data demo?',
              description:
                'Semua perubahan warung, harga pangan, dan menu di sesi lokal akan dikembalikan ke data awal.',
              confirmLabel: 'Ya, reset semua',
              cancelLabel: 'Batal',
              variant: 'danger',
            });
            if (!ok) return;
            resetDemoWorkspaceAsAdmin();
            showToast({ message: 'Data demo lokal dikembalikan ke kondisi awal.' });
            await refreshAllData();
          },
        }),
      ],
    });

    const activePanel =
      activeTab === 'places'
        ? renderPlacesPanel()
        : activeTab === 'prices'
          ? renderFoodPricesPanel()
          : renderMenusPanel();

    replaceContent(workspaceEl, [kpiRow, tabBar, activePanel]);
  }

  render();
  replaceContent(root, [
    createAppShell({
      activeTab: 'admin',
      title: 'Panel Admin & Verifikasi',
      subtitle: 'Moderasi warung komunitas, harga bahan pangan Kab. Indramayu, dan katalog menu',
      headerAction: createEl('div', {
        className: 'hidden sm:inline-flex',
        children: [createBadge('Mode Admin Aktif', 'sky')],
      }),
      content: workspaceEl,
    }),
    modalMount,
  ]);
}

void initPage();
