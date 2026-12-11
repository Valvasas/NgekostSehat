-- ==============================================================================
-- DATA CONTOH AWAL (SEED SAMPLE) — NGEKOSSEHAT
--
-- PERINGATAN PENTING:
-- Seluruh data menu di bawah ini adalah DATA CONTOH (`verified = false`, `source = 'sample'`).
-- Angka harga BUKAN klaim harga survei asli Pasar Lohbener atau warteg tertentu.
-- Setelah tim melakukan survei lapangan resmi, perbarui harga dan ubah
-- `verified = true` serta `source = 'survei_tim_lohbener_YYYYMMDD'`.
-- ==============================================================================

-- 1. Kota acuan
insert into public.cities (id, name, province, price_index)
values
  ('11111111-1111-4111-8111-111111111101', 'Indramayu', 'Jawa Barat', 1.00),
  ('11111111-1111-4111-8111-111111111102', 'Bandung', 'Jawa Barat', 1.10),
  ('11111111-1111-4111-8111-111111111103', 'Jakarta', 'DKI Jakarta', 1.30)
on conflict (name) do update
set province = excluded.province,
    price_index = excluded.price_index;

-- 2. Katalog 33 menu contoh anak kost Indramayu (11 sarapan, 11 siang, 11 malam)
insert into public.menus (
  id, city_id, name, meal_type, price_idr, kcal, protein_g, carbs_g, fat_g,
  ingredients, steps, tags, is_instant_noodle, verified, source
)
values
  -- ==================== SARAPAN (11 menu) ====================
  (
    '22222222-2222-4222-8222-222222220101',
    '11111111-1111-4111-8111-111111111101',
    'Oatmeal Pisang + Telur Rebus',
    'sarapan', 5000, 390, 14.0, 58.0, 9.5,
    '[{"name":"Oat instan","amount":"50 g","estimatedPriceIdr":2000},{"name":"Pisang lokal","amount":"1 buah","estimatedPriceIdr":1200},{"name":"Telur ayam rebus","amount":"1 butir","estimatedPriceIdr":1800}]'::jsonb,
    '["Seduh oat dengan air panas 3 menit.","Rebus telur 8 menit lalu kupas.","Iris pisang di atas oat hangat, sajikan."]'::jsonb,
    array['masak_sendiri', 'pakai_telur', 'hemat'], false, false, 'sample'
  ),
  (
    '22222222-2222-4222-8222-222222220102',
    '11111111-1111-4111-8111-111111111101',
    'Nasi Telur Dadar + Tumis Kangkung',
    'sarapan', 6000, 520, 18.0, 68.0, 17.0,
    '[{"name":"Beras","amount":"100 g","estimatedPriceIdr":1400},{"name":"Telur ayam","amount":"1 butir","estimatedPriceIdr":2200},{"name":"Kangkung","amount":"1/2 ikat","estimatedPriceIdr":1500},{"name":"Bawang, cabai & minyak","amount":"secukupnya","estimatedPriceIdr":900}]'::jsonb,
    '["Masak beras di rice cooker sambil menyiapkan bahan.","Kocok telur dengan irisan bawang dan sejumput garam.","Dadar telur di wajan lalu sisihkan.","Tumis bawang dan kangkung 2 menit sampai layu.","Sajikan nasi hangat, telur dadar, dan tumis kangkung."]'::jsonb,
    array['masak_sendiri', 'pakai_telur', 'pakai_sayur'], false, false, 'sample'
  ),
  (
    '22222222-2222-4222-8222-222222220103',
    '11111111-1111-4111-8111-111111111101',
    'Nasi Uduk + Telur Balado',
    'sarapan', 7000, 540, 16.5, 72.0, 18.0,
    '[{"name":"Nasi uduk porsi pagi","amount":"1 porsi","estimatedPriceIdr":4000},{"name":"Telur balado","amount":"1 butir","estimatedPriceIdr":3000}]'::jsonb,
    '["Beli porsi pagi di warung sarapan terdekat.","Tambahkan irisan timun gratis bila tersedia."]'::jsonb,
    array['beli_jadi', 'pakai_telur'], false, false, 'sample'
  ),
  (
    '22222222-2222-4222-8222-222222220104',
    '11111111-1111-4111-8111-111111111101',
    'Bubur Kacang Hijau + Roti Tawar',
    'sarapan', 5500, 430, 13.0, 74.0, 7.0,
    '[{"name":"Bubur kacang hijau","amount":"1 mangkok","estimatedPriceIdr":4000},{"name":"Roti tawar","amount":"1 lembar","estimatedPriceIdr":1500}]'::jsonb,
    '["Beli bubur kacang hijau hangat tanpa santan berlebih.","Sajikan bersama 1 lembar roti tawar."]'::jsonb,
    array['beli_jadi', 'hemat'], false, false, 'sample'
  ),
  (
    '22222222-2222-4222-8222-222222220105',
    '11111111-1111-4111-8111-111111111101',
    'Nasi + Tahu Kukus + Kecap Cabai',
    'sarapan', 3500, 370, 12.0, 62.0, 7.5,
    '[{"name":"Beras","amount":"100 g","estimatedPriceIdr":1400},{"name":"Tahu putih","amount":"2 potong","estimatedPriceIdr":1600},{"name":"Kecap & cabai rawit","amount":"secukupnya","estimatedPriceIdr":500}]'::jsonb,
    '["Kukus tahu di atas nasi rice cooker yang hampir matang.","Ulek/iris cabai rawit lalu campur kecap manis.","Sajikan bersama nasi hangat."]'::jsonb,
    array['masak_sendiri', 'hemat'], false, false, 'sample'
  ),
  (
    '22222222-2222-4222-8222-222222220106',
    '11111111-1111-4111-8111-111111111101',
    'Roti Gandum + Telur Orak-Arik + Tomat',
    'sarapan', 6500, 410, 17.5, 45.0, 15.0,
    '[{"name":"Roti tawar gandum","amount":"2 lembar","estimatedPriceIdr":3200},{"name":"Telur ayam","amount":"1 butir","estimatedPriceIdr":2200},{"name":"Tomat segar","amount":"1 buah","estimatedPriceIdr":1100}]'::jsonb,
    '["Orak-arik telur dengan sedikit margarin/minyak.","Panggang roti sebentar di teflon.","Sajikan bersama irisan tomat segar."]'::jsonb,
    array['masak_sendiri', 'pakai_telur'], false, false, 'sample'
  ),
  (
    '22222222-2222-4222-8222-222222220107',
    '11111111-1111-4111-8111-111111111101',
    'Bubur Ayam Kampung Porsi Sedang',
    'sarapan', 8000, 460, 21.0, 61.0, 13.0,
    '[{"name":"Bubur ayam lengkap","amount":"1 porsi","estimatedPriceIdr":8000}]'::jsonb,
    '["Pesan bubur ayam tanpa kerupuk berlebih dan minta ekstra daun bawang."]'::jsonb,
    array['beli_jadi', 'protein_tinggi'], false, false, 'sample'
  ),
  (
    '22222222-2222-4222-8222-222222220108',
    '11111111-1111-4111-8111-111111111101',
    'Nasi Goreng Kampung + Timun',
    'sarapan', 7500, 560, 15.0, 74.0, 20.0,
    '[{"name":"Nasi putih dingin","amount":"1 piring","estimatedPriceIdr":1500},{"name":"Telur ayam","amount":"1 butir","estimatedPriceIdr":2200},{"name":"Bumbu bawang & kecap","amount":"1 porsi","estimatedPriceIdr":1800},{"name":"Timun","amount":"1/2 buah","estimatedPriceIdr":2000}]'::jsonb,
    '["Tumis bawang merah dan bawang putih halus.","Masukkan telur lalu orak-arik.","Masukkan nasi dan kecap, aduk cepat 3 menit.","Sajikan dengan irisan timun."]'::jsonb,
    array['masak_sendiri', 'pakai_telur'], false, false, 'sample'
  ),
  (
    '22222222-2222-4222-8222-222222220109',
    '11111111-1111-4111-8111-111111111101',
    'Lontong Sayur Labu + Telur Setengah',
    'sarapan', 6500, 470, 13.5, 65.0, 15.5,
    '[{"name":"Lontong sayur","amount":"1 porsi","estimatedPriceIdr":5000},{"name":"Telur rebus","amount":"1/2 butir","estimatedPriceIdr":1500}]'::jsonb,
    '["Beli di lapak sarapan pagi sekitar kampus/kost."]'::jsonb,
    array['beli_jadi', 'pakai_sayur'], false, false, 'sample'
  ),
  (
    '22222222-2222-4222-8222-222222220110',
    '11111111-1111-4111-8111-111111111101',
    'Nasi + Tempe Goreng + Sambal Tomat',
    'sarapan', 4500, 440, 14.5, 64.0, 12.0,
    '[{"name":"Beras","amount":"100 g","estimatedPriceIdr":1400},{"name":"Tempe","amount":"3 potong","estimatedPriceIdr":2000},{"name":"Tomat & cabai","amount":"1 porsi","estimatedPriceIdr":1100}]'::jsonb,
    '["Masak nasi di rice cooker.","Goreng tempe berbalut garam ketumbar.","Sajikan dengan sambal tomat segar."]'::jsonb,
    array['masak_sendiri', 'hemat'], false, false, 'sample'
  ),
  (
    '22222222-2222-4222-8222-222222220111',
    '11111111-1111-4111-8111-111111111101',
    'Mi Instan Rebus + Telur + Sawi Hijau',
    'sarapan', 6000, 510, 15.0, 62.0, 19.0,
    '[{"name":"Mi instan kuah","amount":"1 bungkus","estimatedPriceIdr":3000},{"name":"Telur ayam","amount":"1 butir","estimatedPriceIdr":2200},{"name":"Sawi hijau","amount":"3 lembar","estimatedPriceIdr":800}]'::jsonb,
    '["Didihkan air lalu masukkan telur agar matang sempurna.","Masukkan mi dan potongan sawi hijau.","Masak 3 menit, tuang bumbu secukupnya."]'::jsonb,
    array['masak_sendiri', 'pakai_telur', 'pakai_sayur'], true, false, 'sample'
  ),

  -- ==================== MAKAN SIANG (11 menu) ====================
  (
    '22222222-2222-4222-8222-222222220201',
    '11111111-1111-4111-8111-111111111101',
    'Nasi Warteg: Tongkol Balado + Sayur Asem',
    'siang', 9500, 780, 28.0, 96.0, 24.0,
    '[{"name":"Nasi putih","amount":"1.5 porsi","estimatedPriceIdr":3000},{"name":"Ikan tongkol balado","amount":"1 potong","estimatedPriceIdr":4500},{"name":"Sayur asem","amount":"1 mangkok kecil","estimatedPriceIdr":2000}]'::jsonb,
    '["Pilih potongan tongkol bagian daging dan kuah sayur asem segar."]'::jsonb,
    array['beli_jadi', 'protein_tinggi', 'pakai_sayur'], false, false, 'sample'
  ),
  (
    '22222222-2222-4222-8222-222222220202',
    '11111111-1111-4111-8111-111111111101',
    'Nasi + Ayam Goreng + Lalapan Timun Kol',
    'siang', 10000, 820, 30.0, 94.0, 28.0,
    '[{"name":"Nasi putih","amount":"1 porsi","estimatedPriceIdr":3000},{"name":"Ayam goreng serundeng","amount":"1 potong","estimatedPriceIdr":6000},{"name":"Lalapan & sambal","amount":"1 porsi","estimatedPriceIdr":1000}]'::jsonb,
    '["Pesan ayam bagian dada atau paha dengan lalapan segar."]'::jsonb,
    array['beli_jadi', 'protein_tinggi'], false, false, 'sample'
  ),
  (
    '22222222-2222-4222-8222-222222220203',
    '11111111-1111-4111-8111-111111111101',
    'Nasi + Tempe Mendoan + Sayur Lodeh',
    'siang', 8000, 740, 20.0, 102.0, 23.0,
    '[{"name":"Nasi putih","amount":"1 porsi","estimatedPriceIdr":3000},{"name":"Tempe mendoan","amount":"2 potong","estimatedPriceIdr":2500},{"name":"Sayur lodeh","amount":"1 porsi","estimatedPriceIdr":2500}]'::jsonb,
    '["Pilih sayur lodeh dengan isian labu dan kacang panjang."]'::jsonb,
    array['beli_jadi', 'pakai_sayur'], false, false, 'sample'
  ),
  (
    '22222222-2222-4222-8222-222222220204',
    '11111111-1111-4111-8111-111111111101',
    'Nasi Pecel Sayur + Telur Dadar',
    'siang', 8500, 690, 21.0, 90.0, 22.0,
    '[{"name":"Nasi putih","amount":"1 porsi","estimatedPriceIdr":2500},{"name":"Sayur pecel & bumbu kacang","amount":"1 porsi","estimatedPriceIdr":3500},{"name":"Telur dadar","amount":"1 butir","estimatedPriceIdr":2500}]'::jsonb,
    '["Campur bayam, tauge, dan kacang panjang rebus.","Siram bumbu kacang hangat dan tambahkan telur dadar."]'::jsonb,
    array['beli_jadi', 'pakai_telur', 'pakai_sayur'], false, false, 'sample'
  ),
  (
    '22222222-2222-4222-8222-222222220205',
    '11111111-1111-4111-8111-111111111101',
    'Soto Ayam + Nasi + Tauge',
    'siang', 11000, 670, 26.0, 82.0, 21.0,
    '[{"name":"Soto ayam kampung","amount":"1 mangkok","estimatedPriceIdr":8500},{"name":"Nasi putih","amount":"1 porsi","estimatedPriceIdr":2500}]'::jsonb,
    '["Tambahkan perasan jeruk nipis dan tauge segar."]'::jsonb,
    array['beli_jadi', 'protein_tinggi'], false, false, 'sample'
  ),
  (
    '22222222-2222-4222-8222-222222220206',
    '11111111-1111-4111-8111-111111111101',
    'Nasi + Tumis Ayam Suwir Buncis',
    'siang', 9000, 710, 27.0, 88.0, 19.0,
    '[{"name":"Beras","amount":"130 g","estimatedPriceIdr":1800},{"name":"Dada ayam filet","amount":"80 g","estimatedPriceIdr":4500},{"name":"Buncis","amount":"75 g","estimatedPriceIdr":1700},{"name":"Bawang & saus tiram","amount":"secukupnya","estimatedPriceIdr":1000}]'::jsonb,
    '["Masak nasi terlebih dahulu.","Tumis bawang putih hingga harum.","Masukkan potongan dada ayam sampai berubah warna.","Masukkan buncis dan saus tiram, aduk 3 menit.","Sajikan hangat bersama nasi."]'::jsonb,
    array['masak_sendiri', 'protein_tinggi', 'pakai_sayur'], false, false, 'sample'
  ),
  (
    '22222222-2222-4222-8222-222222220207',
    '11111111-1111-4111-8111-111111111101',
    'Gado-gado + Lontong + Telur Rebus',
    'siang', 9500, 640, 20.0, 78.0, 24.0,
    '[{"name":"Sayuran rebus & tahu tempe","amount":"1 porsi","estimatedPriceIdr":5500},{"name":"Lontong","amount":"1 buah","estimatedPriceIdr":2000},{"name":"Telur rebus","amount":"1 butir","estimatedPriceIdr":2000}]'::jsonb,
    '["Minta bumbu kacang ulek secukupnya tanpa terlalu banyak kerupuk."]'::jsonb,
    array['beli_jadi', 'pakai_sayur', 'pakai_telur'], false, false, 'sample'
  ),
  (
    '22222222-2222-4222-8222-222222220208',
    '11111111-1111-4111-8111-111111111101',
    'Nasi + Orek Tempe + Telur Ceplok',
    'siang', 7000, 730, 22.0, 95.0, 22.0,
    '[{"name":"Beras","amount":"130 g","estimatedPriceIdr":1800},{"name":"Tempe","amount":"1/2 papan","estimatedPriceIdr":2000},{"name":"Telur ayam","amount":"1 butir","estimatedPriceIdr":2200},{"name":"Kecap, cabai, bawang","amount":"secukupnya","estimatedPriceIdr":1000}]'::jsonb,
    '["Potong dadu tempe lalu tumis dengan bawang, cabai, dan kecap.","Ceplok 1 butir telur di wajan yang sama.","Sajikan bersama nasi hangat."]'::jsonb,
    array['masak_sendiri', 'pakai_telur', 'hemat'], false, false, 'sample'
  ),
  (
    '22222222-2222-4222-8222-222222220209',
    '11111111-1111-4111-8111-111111111101',
    'Nasi + Lele Goreng + Sayur Sop',
    'siang', 10500, 760, 27.5, 89.0, 26.0,
    '[{"name":"Nasi putih","amount":"1 porsi","estimatedPriceIdr":3000},{"name":"Ikan lele goreng","amount":"1 ekor","estimatedPriceIdr":5500},{"name":"Sayur sop wortel kol","amount":"1 porsi","estimatedPriceIdr":2000}]'::jsonb,
    '["Pesan lele ukuran sedang beserta sayur sop bening."]'::jsonb,
    array['beli_jadi', 'protein_tinggi', 'pakai_sayur'], false, false, 'sample'
  ),
  (
    '22222222-2222-4222-8222-222222220210',
    '11111111-1111-4111-8111-111111111101',
    'Nasi + Tahu Tempe Kukus + Sayur Bening',
    'siang', 5500, 590, 19.0, 92.0, 12.0,
    '[{"name":"Beras","amount":"130 g","estimatedPriceIdr":1800},{"name":"Tempe & tahu","amount":"1 porsi","estimatedPriceIdr":2500},{"name":"Bayam & jagung manis","amount":"1/2 ikat","estimatedPriceIdr":1200}]'::jsonb,
    '["Masak nasi di rice cooker.","Rebus air dengan bawang merah, masukkan jagung dan bayam.","Kukus tahu tempe di saringan rice cooker."]'::jsonb,
    array['masak_sendiri', 'pakai_sayur', 'hemat'], false, false, 'sample'
  ),
  (
    '22222222-2222-4222-8222-222222220211',
    '11111111-1111-4111-8111-111111111101',
    'Nasi Padang Ayam Pop + Daun Singkong',
    'siang', 15000, 860, 32.0, 96.0, 31.0,
    '[{"name":"Nasi padang","amount":"1 porsi","estimatedPriceIdr":4000},{"name":"Ayam pop / gulai","amount":"1 potong","estimatedPriceIdr":9500},{"name":"Daun singkong rebus","amount":"1 porsi","estimatedPriceIdr":1500}]'::jsonb,
    '["Pesan porsi standar dengan ekstra daun singkong rebus dan sambal ijo."]'::jsonb,
    array['beli_jadi', 'protein_tinggi', 'pakai_sayur'], false, false, 'sample'
  ),

  -- ==================== MAKAN MALAM (11 menu) ====================
  (
    '22222222-2222-4222-8222-222222220301',
    '11111111-1111-4111-8111-111111111101',
    'Nasi + Tahu Tempe Bacem + Sayur Bayam',
    'malam', 8500, 680, 24.0, 94.0, 19.0,
    '[{"name":"Beras","amount":"120 g","estimatedPriceIdr":1700},{"name":"Tahu & tempe","amount":"4 potong","estimatedPriceIdr":3500},{"name":"Bayam segar","amount":"1 ikat kecil","estimatedPriceIdr":2000},{"name":"Gula merah & ketumbar","amount":"secukupnya","estimatedPriceIdr":1300}]'::jsonb,
    '["Rebus tahu dan tempe dengan gula merah, bawang putih, dan ketumbar.","Rebus bayam bening selama 3 menit dengan temu kunci/bawang merah.","Tiriskan dan panggang sebentar tahu tempe di wajan.","Sajikan hangat bersama nasi."]'::jsonb,
    array['masak_sendiri', 'pakai_sayur', 'protein_tinggi'], false, false, 'sample'
  ),
  (
    '22222222-2222-4222-8222-222222220302',
    '11111111-1111-4111-8111-111111111101',
    'Nasi + Telur Ceplok + Tumis Tauge Tahu',
    'malam', 6500, 620, 19.5, 84.0, 18.0,
    '[{"name":"Beras","amount":"120 g","estimatedPriceIdr":1700},{"name":"Telur ayam","amount":"1 butir","estimatedPriceIdr":2200},{"name":"Tauge & tahu putih","amount":"1 porsi","estimatedPriceIdr":1800},{"name":"Bawang & saus tiram","amount":"secukupnya","estimatedPriceIdr":800}]'::jsonb,
    '["Ceplok telur di wajan anti lengket.","Tumis bawang putih, tahu dadu, dan tauge 2 menit.","Sajikan di atas nasi hangat."]'::jsonb,
    array['masak_sendiri', 'pakai_telur', 'pakai_sayur', 'hemat'], false, false, 'sample'
  ),
  (
    '22222222-2222-4222-8222-222222220303',
    '11111111-1111-4111-8111-111111111101',
    'Capcay Kuah + Telur + Nasi Putih',
    'malam', 9500, 640, 21.0, 88.0, 16.0,
    '[{"name":"Capcay sayur & bakso/telur","amount":"1 porsi","estimatedPriceIdr":7000},{"name":"Nasi putih","amount":"1 porsi","estimatedPriceIdr":2500}]'::jsonb,
    '["Beli capcay kuah hangat di warung tenda sore/malam."]'::jsonb,
    array['beli_jadi', 'pakai_sayur', 'pakai_telur'], false, false, 'sample'
  ),
  (
    '22222222-2222-4222-8222-222222220304',
    '11111111-1111-4111-8111-111111111101',
    'Nasi + Ikan Kembung Goreng + Tumis Labu Siam',
    'malam', 10000, 710, 29.0, 86.0, 22.0,
    '[{"name":"Nasi putih","amount":"1 porsi","estimatedPriceIdr":3000},{"name":"Ikan kembung","amount":"1 ekor","estimatedPriceIdr":5000},{"name":"Tumis labu siam","amount":"1 porsi","estimatedPriceIdr":2000}]'::jsonb,
    '["Pilih ikan kembung segar di warteg untuk asupan omega-3 murah."]'::jsonb,
    array['beli_jadi', 'protein_tinggi', 'pakai_sayur'], false, false, 'sample'
  ),
  (
    '22222222-2222-4222-8222-222222220305',
    '11111111-1111-4111-8111-111111111101',
    'Nasi + Sup Telur Wortel Kentang (Rice Cooker)',
    'malam', 7000, 590, 17.5, 86.0, 14.0,
    '[{"name":"Beras","amount":"110 g","estimatedPriceIdr":1600},{"name":"Telur ayam","amount":"1 butir","estimatedPriceIdr":2200},{"name":"Wortel & kentang","amount":"100 g","estimatedPriceIdr":2200},{"name":"Daun bawang & merica","amount":"secukupnya","estimatedPriceIdr":1000}]'::jsonb,
    '["Rebus potongan wortel dan kentang di panci/rice cooker sampai empuk.","Tuang kocokan telur sambil diaduk perlahan.","Bumbui garam, merica, dan daun bawang; sajikan dengan nasi."]'::jsonb,
    array['masak_sendiri', 'pakai_telur', 'pakai_sayur'], false, false, 'sample'
  ),
  (
    '22222222-2222-4222-8222-222222220306',
    '11111111-1111-4111-8111-111111111101',
    'Nasi + Terong Balado + Tempe Penyet',
    'malam', 7500, 670, 18.5, 92.0, 21.0,
    '[{"name":"Nasi putih","amount":"1 porsi","estimatedPriceIdr":2500},{"name":"Terong balado","amount":"1 porsi","estimatedPriceIdr":2500},{"name":"Tempe penyet","amount":"2 potong","estimatedPriceIdr":2500}]'::jsonb,
    '["Pilih terong balado yang tidak terlalu berminyak dan tempe goreng hangat."]'::jsonb,
    array['beli_jadi', 'pakai_sayur'], false, false, 'sample'
  ),
  (
    '22222222-2222-4222-8222-222222220307',
    '11111111-1111-4111-8111-111111111101',
    'Nasi + Pepes Tahu Jamur + Sayur Bening',
    'malam', 8000, 580, 21.5, 85.0, 13.0,
    '[{"name":"Beras","amount":"110 g","estimatedPriceIdr":1600},{"name":"Tahu putih & jamur tiram","amount":"1 porsi","estimatedPriceIdr":4200},{"name":"Bayam & kemangi","amount":"1 porsi","estimatedPriceIdr":2200}]'::jsonb,
    '["Haluskan tahu, campur jamur tiram suwir, kemangi, dan bawang.","Kukus dalam wadah tahan panas di rice cooker 12 menit.","Sajikan bersama nasi dan sayur bening."]'::jsonb,
    array['masak_sendiri', 'pakai_sayur', 'protein_tinggi'], false, false, 'sample'
  ),
  (
    '22222222-2222-4222-8222-222222220308',
    '11111111-1111-4111-8111-111111111101',
    'Kwetiau Kuah Sayur + Telur Orak-Arik',
    'malam', 9000, 650, 18.0, 90.0, 19.0,
    '[{"name":"Kwetiau kuah warung","amount":"1 porsi","estimatedPriceIdr":9000}]'::jsonb,
    '["Pesan kwetiau kuah dengan banyak sawi dan kol, kurangi micin berlebih."]'::jsonb,
    array['beli_jadi', 'pakai_sayur', 'pakai_telur'], false, false, 'sample'
  ),
  (
    '22222222-2222-4222-8222-222222220309',
    '11111111-1111-4111-8111-111111111101',
    'Nasi + Telur Rebus Kecap + Lalap Timun',
    'malam', 4800, 510, 14.0, 74.0, 13.0,
    '[{"name":"Beras","amount":"110 g","estimatedPriceIdr":1600},{"name":"Telur ayam","amount":"1 butir","estimatedPriceIdr":2200},{"name":"Timun & kecap manis","amount":"1 porsi","estimatedPriceIdr":1000}]'::jsonb,
    '["Rebus telur 8 menit, belah dua lalu siram kecap dan irisan cabai.","Sajikan dengan nasi dan irisan timun segar."]'::jsonb,
    array['masak_sendiri', 'pakai_telur', 'hemat'], false, false, 'sample'
  ),
  (
    '22222222-2222-4222-8222-222222220310',
    '11111111-1111-4111-8111-111111111101',
    'Mi Instan Goreng + Telur + Pakcoy',
    'malam', 6200, 560, 15.5, 66.0, 21.0,
    '[{"name":"Mi instan goreng","amount":"1 bungkus","estimatedPriceIdr":3100},{"name":"Telur ayam","amount":"1 butir","estimatedPriceIdr":2200},{"name":"Pakcoy","amount":"1 batang","estimatedPriceIdr":900}]'::jsonb,
    '["Rebus mi dan potongan pakcoy 3 menit lalu tiriskan.","Ceplok/orak-arik telur di wajan.","Aduk mi, sayuran, dan bumbu secukupnya."]'::jsonb,
    array['masak_sendiri', 'pakai_telur', 'pakai_sayur'], true, false, 'sample'
  ),
  (
    '22222222-2222-4222-8222-222222220311',
    '11111111-1111-4111-8111-111111111101',
    'Mi Instan Rebus Polos (Tanpa Tambahan)',
    'malam', 3500, 380, 7.5, 54.0, 14.0,
    '[{"name":"Mi instan kuah","amount":"1 bungkus","estimatedPriceIdr":3500}]'::jsonb,
    '["Rebus mi hingga matang.","Sajikan sebagai pilihan darurat saat kuota mingguan masih tersedia."]'::jsonb,
    array['masak_sendiri', 'hemat'], true, false, 'sample'
  )
on conflict (id) do nothing;

-- 3. Contoh lokasi awal (3 approved contoh + 1 pending untuk verifikasi RLS)
insert into public.places (
  id, city_id, name, type, address, lat, lng, price_range, submitted_by, status
)
values
  (
    '33333333-3333-4333-8333-333333330001',
    '11111111-1111-4111-8111-111111111101',
    'Warteg Contoh Gang Mangga (Ilustrasi)',
    'warung',
    'Area Lohbener, Indramayu (data contoh awal)',
    -6.4084, 108.2815,
    'Rp8.000–Rp12.000/porsi',
    null,
    'approved'
  ),
  (
    '33333333-3333-4333-8333-333333330002',
    '11111111-1111-4111-8111-111111111101',
    'Pasar Pagi Sekitar Lohbener (Contoh)',
    'pasar',
    'Jalan Raya Lohbener, Indramayu (data contoh awal)',
    -6.4041, 108.2768,
    'Bahan mentah Rp2.000–Rp15.000',
    null,
    'approved'
  ),
  (
    '33333333-3333-4333-8333-333333330003',
    '11111111-1111-4111-8111-111111111101',
    'Warung Sarapan Contoh Kampus',
    'warung',
    'Sekitar Jalan Raya Karanganyar, Indramayu (data contoh awal)',
    -6.4092, 108.2842,
    'Rp5.000–Rp8.000/porsi',
    null,
    'approved'
  ),
  (
    '33333333-3333-4333-8333-333333330004',
    '11111111-1111-4111-8111-111111111101',
    'Usulan Warung Baru (Belum Diverifikasi)',
    'toko',
    'Gang Kelapa, Indramayu',
    null, null,
    'Rp10.000–Rp14.000/porsi',
    null,
    'pending'
  )
on conflict (id) do nothing;
