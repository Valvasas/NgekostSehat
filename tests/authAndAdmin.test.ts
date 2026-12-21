import { beforeEach, describe, expect, it, vi } from 'vitest';

// Mock minimal localStorage & sessionStorage di lingkungan Node
function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

describe('auth & admin — Validasi kredensial nyata dan moderasi lokal', () => {
  beforeEach(async () => {
    vi.stubGlobal('window', {
      localStorage: createMemoryStorage(),
      sessionStorage: createMemoryStorage(),
    });
    vi.resetModules();
  });

  it('menolak email belum terdaftar dan password salah pada login nyata', async () => {
    const { authenticateLocalAccount, LOCAL_DEMO_EMAIL, LOCAL_DEMO_PASSWORD } =
      await import('../src/api/localStore');

    const unknown = authenticateLocalAccount('tidakada@kampus.ac.id', 'Rahasia123', true);
    expect(unknown.user).toBeNull();
    expect(unknown.error).toContain('belum terdaftar');

    const wrongPass = authenticateLocalAccount(LOCAL_DEMO_EMAIL, 'PasswordSalah!', true);
    expect(wrongPass.user).toBeNull();
    expect(wrongPass.error).toContain('Kata sandi belum cocok');

    const ok = authenticateLocalAccount(LOCAL_DEMO_EMAIL, LOCAL_DEMO_PASSWORD, true);
    expect(ok.error).toBeNull();
    expect(ok.user?.role).toBe('user');
  });

  it('mengizinkan registrasi akun baru lalu login dengan kredensial tersebut', async () => {
    const { registerLocalAccount, authenticateLocalAccount, setLocalUser } =
      await import('../src/api/localStore');

    const reg = registerLocalAccount('nadia@polindra.ac.id', 'KostSehat99', 'Nadia');
    expect(reg.error).toBeNull();
    expect(reg.user?.role).toBe('user');

    setLocalUser(null);

    const dup = registerLocalAccount('nadia@polindra.ac.id', 'KostSehat99', 'Nadia');
    expect(dup.user).toBeNull();
    expect(dup.error).toContain('sudah terdaftar');

    const login = authenticateLocalAccount('nadia@polindra.ac.id', 'KostSehat99', false);
    expect(login.error).toBeNull();
    expect(login.user?.displayName).toBe('Nadia');
  });

  it('menjaga panel admin hanya untuk role=admin serta mendukung moderasi warung & edit harga pangan Indramayu', async () => {
    const { seedLocalDemoJudgeSession, seedLocalAdminSession, LOCAL_INDRAMAYU_ID } =
      await import('../src/api/localStore');
    const {
      fetchAllPlacesForAdmin,
      setPlaceStatusAsAdmin,
      saveFoodPriceAsAdmin,
      toggleMenuVerifiedAsAdmin,
    } = await import('../src/api/admin');
    const { fetchFoodPrices } = await import('../src/api/foodPrices');
    const { fetchMenusByCity } = await import('../src/api/menus');

    // Mahasiswa tidak boleh mengakses API admin
    seedLocalDemoJudgeSession();
    const denied = await fetchAllPlacesForAdmin();
    expect(denied.data).toBeNull();
    expect(denied.error).toContain('Admin');

    // Login sebagai admin -> dapat menyetujui warung pending
    seedLocalAdminSession();
    const allPlaces = await fetchAllPlacesForAdmin();
    expect(allPlaces.error).toBeNull();
    const pendingPlace = allPlaces.data?.find((p) => p.status === 'pending');
    expect(pendingPlace).toBeTruthy();

    if (pendingPlace) {
      const approved = await setPlaceStatusAsAdmin(pendingPlace.id, 'approved');
      expect(approved.error).toBeNull();
      expect(approved.data?.status).toBe('approved');
    }

    // Update harga pangan Indramayu
    const pricesBefore = await fetchFoodPrices();
    const beras = pricesBefore.data?.[0];
    expect(beras).toBeTruthy();
    if (beras) {
      const savedPrice = await saveFoodPriceAsAdmin({
        id: beras.id,
        cityId: beras.cityId,
        commodity: beras.commodity,
        category: beras.category,
        unit: beras.unit,
        priceIdr: 14000,
        portionAmount: beras.portionAmount,
        portionPriceIdr: 1400,
        marketSource: beras.marketSource,
        referenceNote: 'Uji pembaruan harga admin',
      });
      expect(savedPrice.error).toBeNull();
      expect(savedPrice.data?.priceIdr).toBe(14000);
    }

    // Toggle verifikasi menu
    const menusRes = await fetchMenusByCity(LOCAL_INDRAMAYU_ID);
    const sampleMenu = menusRes.data?.find((m) => !m.verified);
    expect(sampleMenu).toBeTruthy();
    if (sampleMenu) {
      const verified = await toggleMenuVerifiedAsAdmin(sampleMenu.id, true);
      expect(verified.error).toBeNull();
      expect(verified.data?.verified).toBe(true);
    }
  });
});
