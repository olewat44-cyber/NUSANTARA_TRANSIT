# NUSANTARA TRANSIT — GAME BALANCING (v1.0)

Statistik ekonomi, biaya, dan parameter gameplay. Dokumen ini adalah **sumber tunggal** untuk angka gameplay. Dokumen lain merujuk ke sini.

| Item | Nilai |
|---|---|
| Versi | 1.0 (FINAL) — 18 Desember 2026 |
| Status | Tahap perencanaan. Tidak ada kode. |
| Sifat angka | **Semua angka adalah ESTIMASI GAMEPLAY**, bukan data resmi perusahaan/statistik. |
| Satuan uang | `T` = triliun (10¹²), `M` = miliar (10⁹), `jt` = juta (10⁶). Contoh: Rp1,8 M = Rp1.800.000.000. |
| Label | `[WAJIB]`, `[OPSIONAL]`, `[FUTURE]`, `[PROPOSED]` sesuai `GAME_DESIGN_DOCUMENT.md`. |

---

## 1. Aturan Umum Penalaran Angka

1. Semua parameter disimpan di satu modul `balance.ts` (konstanta bernama). Tidak ada angka ajaib di kode.
2. Pengali kesulitan (§9) dan pengali Sandbox (`GAME_DESIGN_DOCUMENT.md` §4.2) dikalikan ke nilai dasar.
3. Nilai dibulatkan ke tampilan: uang ≥ Rp1 T dengan 1 desimal; < Rp1 T dalam miliar dengan 1 desimal; < Rp1 M dalam juta.
4. Bila sebuah nilai belum punya dasar data, nilai ditandai `[EST]` di dokumen ini. Semua nilai di dokumen ini `[EST]` kecuali dinyatakan lain.
5. Perubahan angka harus menjaga konsistensi dengan contoh perhitungan §7.4 (skenario acuan pembukaan).

---

## 2. Konstanta Waktu dan Kecepatan

| Konstanta | Nilai | Catatan |
|---|---|---|
| Skala waktu | 1 detik nyata = 1 menit permainan | `GAME_DESIGN_DOCUMENT.md` §3.1 |
| 1 hari permainan | 24 jam = 24 menit nyata pada 1× | |
| 1 bulan permainan | 30 hari = 12 jam nyata pada 1× | |
| 1 tahun permainan | 12 bulan = 360 hari = 144 jam nyata pada 1× | |
| Tick simulasi | 6 detik permainan (0,1 detik nyata pada 1×) | 10 tick/detik pada 1× |
| Tick pada 8× | 80 tick/detik nyata | Batas performa Worker |
| Kecepatan | 0,5×–8× (preset 1×, 2×, 4×, 8×) | 1 hari = 48–3 menit nyata |
| Langkah simulasi penumpang | 1 menit permainan (10 tick) | |
| Siklus perawatan armada | 30 hari permainan (disarankan sistem) | 2 hari permainan di depo |
| Penutupan bulan | Tepat sekali saat `totalTick % 432.000 == 0` dan `totalTick > 0` (00:00 Hari 1 bulan berikutnya setelah Hari 30 selesai); 1 bulan = 30 × 14.400 = 432.000 tick | Sama dengan GDD §3.4 dan TD §7.8 |

## 3. Biaya Pembangunan (CAPEX)

### 3.1 Rel

| Item | Nilai dasar | Satuan |
|---|---|---|
| Rel single track sebidang, medan datar | Rp0,70 T | per km rute |
| Rel double track sebidang, medan datar | Rp1,25 T | per km rute |
| Rasio double/single | 1,8× (dibulatkan ke 1,25) | — |
| Biaya minimum satu proyek | Rp0,001 T (Rp1 M) | per proyek |
| Kecepatan pembangunan | 4 km per hari permainan per proyek | — |
| Waktu proyek | `panjangKm / 4 × faktorMedan × faktorKesulitan` hari, minimum 0,25 hari | — |
| Biaya pembongkaran | 10% biaya bangun asli (tanpa refund) | per segmen |
| Refund pembatalan sebelum mulai | 50% biaya proyek | per proyek |

**Faktor jenis konstruksi** (dikalikan):

| Jenis | Faktor biaya |
|---|---|
| Sebidang | 1,00 |
| Timbunan | 1,15 |
| Jembatan | 2,20 |
| Layang | 3,00 |
| Terowongan | 4,50 |

**Faktor waktu jenis konstruksi** (dikalikan ke durasi; F-15) [PROPOSED]:

| Jenis | Faktor waktu |
|---|---|
| Sebidang | 1,00 |
| Timbunan | 1,10 |
| Jembatan | 1,60 |
| Layang | 1,80 |
| Terowongan | 2,20 |

Durasi proyek rel = panjangKm / 4 × faktor waktu jenis × faktor medan × faktor kesulitan (susunan lengkap di GDD §7.3).

**Faktor medan** (dikalikan):

| Medan | Faktor |
|---|---|
| Datar | 1,00 |
| Perbukitan | 1,25 |
| Pegunungan | 1,60 |
| Rawa | 1,40 |
| Kawasan padat (termasuk pembebasan lahan) | 1,30 |

**Wesel:**

| Item | Biaya |
|---|---|
| Wesel tunggal | Rp0,5 T per unit |
| Persilangan (crossover) | Rp0,9 T per unit |

**Contoh biaya rel:**
- 26 km double sebidang datar = 26 × 1,25 × 1,00 × 1,00 = **Rp32,50 T**.
- 2 km double layang kawasan padat = 2 × 1,25 × 3,00 × 1,30 = **Rp9,75 T**.
- 10 km double sebidang perbukitan = 10 × 1,25 × 1,00 × 1,25 = **Rp15,625 T**.

### 3.2 Upgrade Single ke Double Track

| Item | Nilai |
|---|---|
| Biaya upgrade | 0,80 × biaya double track segmen (termasuk faktor jenis & medan) |
| Waktu upgrade | 70% dari waktu bangun double track baru |
| Kapasitas selama upgrade | 60% kapasitas single normal |
| Batas kecepatan selama upgrade | 40 km/jam |
| Opsi tutup jalur | Waktu 50% (dari waktu upgrade), jalur tidak dilalui; hanya bila ada jalur alternatif |
| Dampak kepuasan | −1 poin per hari upgrade pada layanan terdampak |
| Penyesuaian LAA | 25% biaya LAA segmen bila LAA lama hanya melayani single |

### 3.3 LAA (Listrik Aliran Atas)

| Item | Nilai |
|---|---|
| LAA per km rute sebidang | Rp0,60 T/km (melayani hingga dua jalur sebidang) |
| LAA layang/jembatan | ×1,30 |
| LAA terowongan | ×1,50 |
| Gardu traksi | Rp1,20 T per unit; radius suplai 12 km sepanjang rel |
| Kecepatan pembangunan LAA | 6 km per hari permainan per proyek × faktor waktu jenis LAA (sebidang 1,00; layang/jembatan 1,30; terowongan 1,50) [PROPOSED] |
| Sensor rel/LAA | Rp0,25 T per segmen (sama dengan §3.6) |
| Perawatan | 0,08% nilai pembangunan LAA per bulan |

**Contoh:** 24 km sebidang + 2 km layang + 3 gardu = (24 × 0,60) + (2 × 0,78) + (3 × 1,20) = 14,40 + 1,56 + 3,60 = **Rp19,56 T**.

### 3.4 Stasiun

| Item | Biaya | Waktu | Efek |
|---|---|---|---|
| Stasiun dasar (2 jalur platform, tanpa fasilitas) | Rp3,00 T | 3 hari | 8.000 pnp/jam, antrean 2.000 |
| Tambahan jalur platform (maks 6 total) | Rp1,00 T | 2 hari | +4.000 pnp/jam, +1.000 antrean |
| Jalur simpan / siding (maks 4) | Rp0,40 T | 1 hari | tempat tunggu/persilangan |
| Peron & ruang tunggu | Rp0,60 T | 1 hari | antrean ×1,5; kenyamanan +5 |
| Waktu keluar-masuk jalur (untuk kapasitas lintas stasiun) | — | — | 60–120 detik, default 90 detik [PROPOSED] |
| Aksesibilitas (lift/eskalator) | Rp0,80 T | 2 hari | kenyamanan +6; waktu naik-turn −10% |
| Gerbang tiket otomatis | Rp0,50 T | 1 hari | kapasitas peron ×1,05; dwell −15% |
| Ruang iklan | Rp0,40 T | 1 hari | iklan Rp1.500/pnp naik |
| Ritel/penyewaan | Rp0,70 T | 2 hari | sewa Rp2.500/pnp naik |
| Drainase & pompa | Rp0,50 T | 1 hari | dampak banjir stasiun −50% durasi, −40% kerusakan |
| Perkuatan struktural | Rp0,60 T | 2 hari | kerusakan gempa −50% |
| Renovasi (kondisi ke 100%) | 30% nilai bangunan | 3 hari | — |
| Akuisisi stasiun warisan | 60% biaya bangun stasiun setara | 1 hari | stasiun langsung aktif |

- Selama upgrade berlangsung (1–2 hari): kapasitas stasiun −20%, dwell +10%.
- Perawatan stasiun & depo: 0,10% nilai bangunan per bulan.
- Nilai bangunan = total biaya bangun + upgrade (setelah pengali kesulitan).

### 3.5 Depo

| Item | Biaya | Kapasitas | Waktu |
|---|---|---|---|
| Depo kecil | Rp2,00 T | 6 rangkaian | 3 hari |
| Depo besar | Rp5,00 T | 18 rangkaian | 5 hari |
| Upgrade kecil → besar | Rp3,50 T | tambahan 12 rangkaian | 3 hari |

- **Slot depo**: setiap rangkaian yang dimiliki (aktif, cadangan, perawatan, dikirim) menempati 1 slot. Jumlah rangkaian dimiliki ≤ total slot depo; pembelian ditolak bila slot tidak cukup. Rangkaian aktif di luar jam operasi tetap memakai slot depo; jalur simpan stasiun bukan pengganti slot depo [PROPOSED].
- Perawatan depo: 0,10% nilai bangunan per bulan.
- Satu depo melayani banyak layanan selama terhubung rel.
- Biaya perawatan rangkaian cadangan: 40% tarif aktif.

### 3.6 Mitigasi

| Item | Biaya | Efek |
|---|---|---|
| Drainase segmen | Rp0,30 T/km | segmen tidak tergenang pada banjir ringan; banjir besar durasi −50% |
| Penguatan lereng | Rp0,80 T/km | peluang longsor −60%; durasi −40% |
| Sensor rel/LAA | Rp0,25 T per segmen | gangguan terdeteksi lebih awal: durasi −50%, biaya −30% |
| Drainase stasiun | Rp0,50 T per stasiun | banjir di stasiun: durasi −50%, peluang kerusakan −40%, kepuasan −8 → −4 |
| Perkuatan struktural stasiun | Rp0,60 T per stasiun | gempa: peluang kerusakan stasiun −50% |
| Sistem peringatan dini wilayah | Rp2,00 T per wilayah | peluang bencana −15%; dampak kepuasan −50% durasi |
| Jalur alternatif | biaya rel normal | pengalihan otomatis saat segmen tertutup |

### 3.7 Izin Ekspansi Wilayah

Lihat §10.

---

## 4. Biaya Operasional Bulanan (OPEX)

| Pos | Rumus | Nilai dasar |
|---|---|---|
| Perawatan rel | 0,08% × nilai bangunan rel (termasuk wesel) | Rel Rp40 T → Rp32,0 M/bulan |
| Perawatan LAA | 0,08% × nilai bangunan LAA (termasuk gardu) | LAA Rp19,56 T → Rp15,65 M/bulan |
| Perawatan stasiun | 0,10% × nilai bangunan stasiun | Stasiun Rp28 T → Rp28,0 M/bulan |
| Perawatan depo | 0,10% × nilai bangunan depo | Depo Rp5 T (1 depo besar) → Rp5,0 M/bulan |
| Perawatan kereta (aktif) | tarif tetap per rangkaian per bulan | lihat §5.2 |
| Perawatan kereta (cadangan) | 40% tarif aktif | |
| Gaji stasiun | Rp150 jt/bulan per stasiun + Rp50 jt per jalur platform tambahan | 8 stasiun, 4 jalur tambahan → Rp1,40 M/bulan |
| Gaji rangkaian aktif | Rp180 jt/bulan per rangkaian | 15 rangkaian → Rp2,70 M/bulan |
| Gaji kantor pusat | Rp400 jt/bulan | |
| Energi listrik | kWh × Rp2.500 | |
| Energi solar | liter × Rp10.000 | |
| Operasional stasiun | Rp60 jt per jalur platform per bulan | 12 jalur → Rp0,72 M/bulan |
| Administrasi | Rp300 jt + 2% pendapatan kotor bulanan | |
| Penanganan gangguan | biaya per kejadian (§11.2) | |

- Semua pos dihitung pada penutupan bulan, kecuali pendapatan tiket dan biaya kejadian yang dicatat saat terjadi lalu dijumlahkan.
- Gaji dan operasional stasiun dihitung meskipun layanan tidak beroperasi (stasiun tetap dijaga).
- Pengali kesulitan: perawatan ×(0,75/1,00/1,35); gaji ×(0,85/1,00/1,20); penanganan gangguan ×(0,80/1,00/1,25).

---

## 5. Armada

### 5.1 Tabel Statistik Dasar

| Atribut | KRL-BJ (bekas Jepang) | KRL-Lokal (produksi lokal) | KAJJ (jarak jauh, diesel) |
|---|---|---|---|
| Moda | KRL | KRL | KAJJ |
| Propulsi | Listrik (wajib LAA) | Listrik (wajib LAA) | Diesel (tidak butuh LAA) |
| Rangkaian dasar | 8 kereta | 8 kereta | 8 kereta (1 lok + 7) |
| Rentang rangkaian | 4–12 kereta | 4–12 kereta | 6–10 kereta |
| Kapasitas (8 kereta) | 1.000 | 1.050 | 520 |
| Kapasitas per kereta tambahan | +125 | +131 | +65 |
| Kecepatan maksimum | 100 km/jam | 110 km/jam | 120 km/jam |
| Harga (8 kereta) | Rp1,50 T | Rp3,00 T | Rp4,00 T |
| Harga per kereta tambahan (proporsional) | Rp0,1875 T | Rp0,375 T | Rp0,50 T |
| Perawatan aktif/bulan (8 kereta) | Rp1,80 M | Rp2,40 M | Rp3,20 M |
| Konsumsi energi | 16 kWh/km | 14 kWh/km | 12 liter solar/km |
| Reliability | 74% | 88% | 84% |
| Umur | 30 tahun (usia awal 15) | 30 tahun | 28 tahun |
| Kenyamanan | 60 | 76 | 82 |
| Stok (KRL-BJ bekas) | maks 40 rangkaian per game | tak terbatas | tak terbatas |
| Waktu pengiriman | langsung | 3 hari | 3 hari |
| Nilai jual | 40% × 70% × harga beli × (1 − usia/umur) | idem | idem |

### 5.2 Biaya Perawatan per Rangkaian (perbulan, 8 kereta)

| Jenis | Aktif | Cadangan (40%) |
|---|---|---|
| KRL-BJ | Rp1,80 M | Rp0,72 M |
| KRL-Lokal | Rp2,40 M | Rp0,96 M |
| KAJJ | Rp3,20 M | Rp1,28 M |

- Komposisi kereta lebih banyak/lebih sedikit: perawatan, harga, kapasitas, dan energi berskala proporsional terhadap jumlah kereta.
- Kecepatan maksimum turun 5% bila rangkaian > 10 kereta untuk KRL atau > 8 kereta untuk KAJJ [PROPOSED].

### 5.3 Kondisi Teknis, Reliability, dan Umur

| Parameter | Nilai |
|---|---|
| Kondisi teknis awal rangkaian baru | 100 (KRL-BJ awal 70 karena usia 15 tahun) |
| Penurunan kondisi teknis | 0,4 poin per 1.000 km tempuh + 2 poin per tahun permainan |
| Perawatan di depo | +25 poin kondisi teknis per siklus 2 hari (maks 100); tidak ada biaya tambahan — sudah tercakup tarif perawatan bulanan §5.2 |
| Reliability efektif | reliability dasar × (0,5 + 0,5 × kondisi/100) |
| Rangkaian melebihi umur | perawatan +50%; reliability −15 poin; kenyamanan −10 |
| Pengaruh kenyamanan | kepuasan layanan: +0,5 poin per 10 poin kenyamanan di atas 60; −0,5 per 10 di bawah 60 [PROPOSED] |
| Pemicu perawatan disarankan | kondisi teknis < 60 atau 30 hari sejak perawatan terakhir |
| Waktu perawatan | 2 hari permainan (rangkaian tidak aktif) |

Catatan: pada pemakaian acuan (20.160 km/bulan), kondisi teknis turun ±8,2 poin per bulan (0,4 × 20,16 + 2/12). Satu siklus perawatan (+25 poin, 2 hari) sekitar setiap 3 bulan cukup untuk menjaga kondisi di atas 60.

### 5.4 Biaya Energi per Rangkaian (asumsi operasi)

Asumsi: satu rangkaian menempuh 20.160 km/bulan (12 pulang-pergi per hari × 56 km × 30 hari; layanan contoh 28 km).

| Jenis | Perhitungan | Biaya per bulan |
|---|---|---|
| KRL-BJ | 20.160 × 16 kWh = 322.560 kWh × Rp2.500 | Rp0,81 M |
| KRL-Lokal | 20.160 × 14 kWh = 282.240 kWh × Rp2.500 | Rp0,71 M |
| KAJJ | 20.160 × 12 L = 241.920 L × Rp10.000 | Rp2,42 M |

- Biaya energi sebenarnya dihitung dari km tempuh nyata setiap rangkaian, bukan asumsi.
- KAJJ pada jarak tempuh sama lebih mahal energinya daripada KRL; kompensasi: tidak butuh LAA dan tarif lebih tinggi.

---

## 6. Permintaan dan Penumpang

### 6.1 Data Zona (default)

| Atribut | Nilai awal (dari data geografi, dibulatkan) |
|---|---|
| Populasi zona | dari GHS-POP R2023A (CC BY 4.0) yang diagregasi ke zona grid 500 m; dikali faktor gameplay 0,6–1,4 per wilayah (GDD §2.1) |
| Trip rate harian | 2,2 perjalanan per penduduk per hari kerja; akhir pekan 1,5 |
| Pembagian tujuan | kerja 40%, sekolah 20%, belanja/rekreasi 20%, lain 20% |
| Bobot tujuan | perkantoran/industri: 3,0 per lapangan kerja; universitas/sekolah: 2,0 per tempat; pusat perbelanjaan: 2,5 per luas (bobot relatif) |

### 6.2 Profil Jam (hari kerja)

| Rentang | Pangsa perjalanan harian |
|---|---|
| 00:00–05:00 | 3% |
| 05:00–06:00 | 5% |
| 06:00–07:00 | 10% |
| 07:00–08:00 | 13% |
| 08:00–09:00 | 9% |
| 09:00–12:00 | 14% |
| 12:00–16:00 | 17% |
| 16:00–17:00 | 10% |
| 17:00–18:00 | 14% |
| 18:00–19:00 | 8% |
| 19:00–00:00 | 7% |
| **Total** | **100%** |

Akhir pekan: total 70% hari kerja; rentang 00:00–06:00 turun 30%, puncak pagi 06:00–09:00 = 14%, puncak sore 16:00–19:00 = 20%.

### 6.3 Akses, Biaya Umum, dan Elastisitas

| Parameter | Nilai |
|---|---|
| Radius akses KRL | 800 m (jalan kaki) |
| Radius akses KAJJ | 2.500 m (akses pengumpan) |
| Waktu akses KAJJ | jarak/20 km/jam + 10 menit |
| Kecepatan jalan kaki | 5 km/jam |
| Waktu tunggu | ½ headway layanan |
| Penalti pindah | 5 menit per pindah |
| Maksimum pindah | 1 kali (antarlayanan KRL); KAJJ langsung |
| Elastisitas tarif | −0,6 (tarif ×(1+δ) → permintaan ×(1 − 0,6·δ); δ = perubahan relatif pengali tarif) |
| Pengali tarif yang boleh diatur | 0,7–1,3 per moda |
| Pengaruh kepadatan kereta | kepuasan −1 per 10% load factor di atas 100% (perjalanan tersebut) |
| Penalti antrean | penumpang meninggalkan antrean setelah 20 menit permainan; permintaan stasiun −5% selama jam itu |
| Kapasitas antrean peron | 1.000 × jumlah jalur platform (×1,5 bila ada Peron & ruang tunggu) |

### 6.4 Pertumbuhan Permintaan dan Kepuasan

| Parameter | Nilai |
|---|---|
| Pertumbuhan alami permintaan | +0,4% per bulan (Normal), ×1,15 Easy, ×0,85 Hard; majemuk |
| Pertumbuhan wilayah baru | +0,6% per bulan selama 24 bulan pertama setelah dibuka |
| Faktor kualitas layanan | bila kepuasan wilayah < 40: pertumbuhan ×0,5; bila > 75: ×1,15 |
| Penurunan setelah bencana besar | pertumbuhan −20% selama 1 bulan |
| Kepuasan masyarakat | 0–100; ketepatan 30%, kepadatan 25%, kenyamanan 20%, cakupan 15%, keterjangkauan 10% |
| Ambang kepuasan | < 40 → peringatan; < 25 → pertumbuhan negatif 0,2%/bulan |

Komponen kepuasan (masing-masing 0–100):
- **Ketepatan** = 100 × (kereta tepat waktu dalam 5 menit) / (kereta terjadwal).
- **Kepadatan** = 100 − (rata-rata kelebihan load factor di atas 70% × 200), dibatasi 0–100; ditambah penalti kepadatan peron > 100% (−15 per 10% kelebihan).
- **Kenyamanan** = rata-rata (kenyamanan armada × 0,6 + kenyamanan stasiun × 0,4), stasiun dasar 60.
- **Cakupan** = 100 × penduduk dalam radius akses layanan aktif / total penduduk wilayah (dibatasi 100).
- **Keterjangkauan** = 100 × (1 − (tarif rata-rata − 10.000) / 25.000), dibatasi 0–100. Tarif rata-rata = rata-rata tarif per perjalanan penumpang layanan KRL di wilayah itu, tertimbang jumlah penumpang. Layanan KAJJ tidak dimasukkan karena tarif antarkota tidak sebanding. Bila wilayah belum memiliki layanan KRL (hanya KAJJ), komponen keterjangkauan = 60 (netral) [PROPOSED — Q-34].

### 6.5 Ukuran Zona dan Beban

| Wilayah | Zona aktif | Perkiraan waktu bangkitan per menit permainan |
|---|---|---|
| Jakarta Raya | ≤ 1.200 | ≤ 5 ms |
| Wilayah lain | ≤ 600 per wilayah | ≤ 3 ms |
| Total semua wilayah | ≤ 4.000 | ≤ 10 ms pada 8× (diukur pada mesin acuan) |

---

## 7. Ekonomi Acuan dan Contoh Skenario Pembukaan

### 7.1 Tarif dan Subsidi

| Item | Nilai |
|---|---|
| Tarif KRL | Rp6.000 + Rp750/km tempuh |
| Tarif KAJJ | Rp1.500/km, minimum Rp40.000 |
| Subsidi KRL | Rp4.000 per penumpang |
| Subsidi KAJJ | Rp1.000 per penumpang |
| Pengali kinerja subsidi | 0,8 + 0,2 × (ketepatan − 60%)/40% + 0,2 × (kepuasan − 50)/50, dibatasi 0,80–1,20 |
| Iklan | Rp1.500 per penumpang naik (stasiun dengan Ruang Iklan) |
| Sewa fasilitas | Rp2.500 per penumpang naik (stasiun dengan Ritel) |

### 7.2 Kontrak Layanan [PROPOSED]

| Kontrak | Syarat | Nilai | Durasi | Penalti gagal |
|---|---|---|---|---|
| Kontrak Komuter Pemerintah | Koridor ≥ 15 km, ≥ 6 stasiun; ketepatan ≥ 92%; load factor ≥ 60% | Rp1,0–1,5 T/bulan | 12 bulan | Denda 1× nilai bulan gagal; kontrak batal bila gagal 2 bulan berturut-turut |
| Kontrak Layanan Khusus | 3–6 bulan; layanan pada jam tertentu (event/sekolah); ketepatan ≥ 90% | Rp0,5–0,8 T/bulan | 3–6 bulan | Denda 0,5× nilai bulan gagal |

- Kontrak muncul sebagai tawaran (acak ber-seed) setelah layanan memenuhi syarat; pemain menerima atau menolak.
- Maksimum 4 kontrak aktif bersamaan.

### 7.3 Rencana Pembukaan Acuan (Normal, Rp160 T)

Amplop (`GAME_DESIGN_DOCUMENT.md` §6.2): Rel Rp42 T; Stasiun Rp28 T; Armada Rp30 T; LAA Rp25 T; Depo Rp6 T; Operasional Rp17 T; Cadangan Rp12 T.

Contoh belanja awal (bukan kewajiban; dipakai sebagai acuan uji keseimbangan):

| Komponen | Rincian | Biaya |
|---|---|---|
| Rel | 26 km double sebidang datar (26 × 1,25) + 2 km double layang kawasan padat (2 × 1,25 × 3,0 × 1,3) | 32,50 + 9,75 = **Rp42,25 T** |
| LAA | 26 km sebidang (15,60) + 2 km layang (1,56) + 3 gardu (3,60) | **Rp20,76 T** |
| Stasiun | 8 stasiun dasar (24,00) + 4 jalur platform tambahan (4,00) | **Rp28,00 T** |
| Depo | 1 depo besar (18 slot untuk 15 rangkaian) | **Rp5,00 T** |
| Armada | 10 KRL-BJ (15,00) + 5 KRL-Lokal (15,00) | **Rp30,00 T** |
| **Total belanja awal** | | **Rp126,01 T** |
| **Kas tersisa** | 160,00 − 126,01 | **Rp33,99 T** |

Catatan: contoh ini memakai Rp42,25 T rel (Rp0,25 T di atas amplop Rel Rp42 T) untuk menunjukkan bahwa amplop hanya panduan. Pemain dapat memilih 24,2 km sebidang + 2 km layang = 24,2 × 1,25 + 2 × 1,25 × 3,00 × 1,30 = 30,25 + 9,75 = Rp40,00 T agar pas amplop, atau opsi lebih hemat lainnya. Depo: 1 depo besar (Rp5,00 T, 18 slot) memenuhi aturan slot depo untuk 15 rangkaian (GDD §11.1) dan tidak melewati amplop Depo Rp6 T.

**Asumsi operasi acuan:** 15 rangkaian aktif; layanan 28 km, 8 stasiun; 12 pulang-pergi per hari; 18 jam operasi; 24.400 kursi-trip per hari per rangkaian (12 × 2 × ±1.017); 20.160 km per rangkaian per bulan.

### 7.4 Contoh Biaya Bulanan Acuan (Normal, tanpa pengali)

| Pos | Perhitungan | Nilai |
|---|---|---|
| Perawatan rel | 42,25 T × 0,08% | Rp33,80 M |
| Perawatan LAA | 20,76 T × 0,08% | Rp16,61 M |
| Perawatan stasiun | 28,00 T × 0,10% | Rp28,00 M |
| Perawatan depo | 5,00 T × 0,10% | Rp5,00 M |
| Perawatan kereta | 10 × 1,80 + 5 × 2,40 | Rp30,00 M |
| Gaji pegawai | stasiun 8×150 jt + jalur tambahan 4×50 jt + rangkaian 15×180 jt + kantor 400 jt | Rp4,50 M |
| Energi | 10 × Rp0,81 M + 5 × Rp0,71 M | Rp11,59 M |
| Operasional stasiun | 12 jalur × 60 jt | Rp0,72 M |
| Administrasi tetap | | Rp0,30 M |
| **Subtotal biaya tetap** | | **Rp130,52 M** |

Rincian energi: 10 KRL-BJ × 322.560 kWh = 3.225.600 kWh; 5 KRL-Lokal × 282.240 kWh = 1.411.200 kWh; total 4.636.800 kWh × Rp2.500 = Rp11,59 M.

| Pos | Nilai |
|---|---|
| Perawatan rel | Rp33,80 M |
| Perawatan LAA | Rp16,61 M |
| Perawatan stasiun | Rp28,00 M |
| Perawatan depo | Rp5,00 M |
| Perawatan kereta | Rp30,00 M |
| Gaji pegawai | Rp4,50 M |
| Energi | Rp11,59 M |
| Operasional stasiun | Rp0,72 M |
| Administrasi tetap | Rp0,30 M |
| **Subtotal biaya tetap** | **Rp130,52 M/bulan** |
| Administrasi variabel (2% pendapatan) | dihitung per baris di bawah |

**Pendapatan per tingkat beban (load factor)**, kapasitas total 366.000 penumpang/hari (15 × 24.400):

| Beban | Naik/hari | Tiket/bulan | Subsidi/bulan | Pendapatan kotor | Admin 2% | Total biaya | **Laba bersih** |
|---|---|---|---|---|---|---|---|
| 55% | 201.300 | Rp90,59 M | Rp24,16 M | Rp114,75 M | Rp2,29 M | Rp132,81 M | **−Rp18,06 M** |
| 60% | 219.600 | Rp98,82 M | Rp26,35 M | Rp125,17 M | Rp2,50 M | Rp133,02 M | **−Rp7,85 M** |
| 65% | 237.900 | Rp107,06 M | Rp28,55 M | Rp135,61 M | Rp2,71 M | Rp133,23 M | **+Rp2,38 M** |
| 70% | 256.200 | Rp115,29 M | Rp30,74 M | Rp146,03 M | Rp2,92 M | Rp133,44 M | **+Rp12,59 M** |
| 75% | 274.500 | Rp123,53 M | Rp32,94 M | Rp156,47 M | Rp3,13 M | Rp133,65 M | **+Rp22,82 M** |

**Titik impas: sekitar beban 63,8%** (dengan asumsi di atas, tanpa iklan/sewa/kontrak).

Catatan: semua angka di tabel memakai tarif rata-rata Rp15.000 (KRL) dan biaya tetap Rp130,52 M + administrasi variabel 2%.

### 7.5 Pembacaan Hasil untuk Desain

- Biaya dominan adalah perawatan rel/LAA/stasiun (±Rp78 M/bulan) dan perawatan kereta (Rp30 M/bulan). Menambah 1 KRL-BJ menambah pendapatan marginal ±Rp8,35 M per bulan pada beban 60% (tiket Rp6,59 M + subsidi Rp1,76 M) dengan biaya marginal ±Rp2,79 M (perawatan Rp1,80 M + energi Rp0,81 M + gaji Rp0,18 M), sebelum administrasi variabel 2% → laba marginal ±Rp5,4 M per rangkaian per bulan selama permintaan dan kapasitas lintas mencukupi.
- Karena itu, tantangan bukan "menambah kereta" tetapi **memilih koridor dengan permintaan cukup** dan **membangun prasarana dengan biaya wajar**.
- Tarif Rp15.000 rata-rata adalah estimasi gameplay; jika terlalu tinggi secara rasa, turunkan tarif dan naikkan subsidi dengan jumlah total pendapatan sama.

### 7.6 Parameter Balance Lain

| Parameter | Nilai |
|---|---|
| Bunga tahunan utang | Easy 6%, Normal 9%, Hard 13% (bulanan = tahunan/12) |
| Batas utang | 35% / 25% / 15% aset bersih, minimum Rp5 T |
| Kas negatif | auto-pinjam Rp1 T bila batas tersedia; KRISIS bila tidak; BANGKRUT bila masih negatif pada penutupan bulan berikutnya |
| Refund jual aset | 40% nilai buku; nilai buku = 70% harga beli × (1 − usia/umur) |
| Autosave | setiap 2 hari permainan dan penutupan bulan |
| Maksimum rangkaian aktif | 400 rangkaian (batas teknis) |

---

## 8. Gangguan dan Bencana (Parameter)

### 8.1 Laju Kejadian Dasar (Normal)

| Kejadian | Dasar | Satuan |
|---|---|---|
| Banjir Jakarta Raya | 0,35 | per bulan (musim hujan ×2,0; kemarau ×0,4) |
| Banjir wilayah lain (risiko tinggi) | 0,25 | per bulan (musim sama) |
| Banjir wilayah lain (risiko sedang/rendah) | 0,10 | per bulan |
| Longsor | 0,15 | per bulan (musim hujan ×2,5; kemarau ×0,2) |
| Gempa | 0,04 | per bulan (tidak tergantung musim) |
| Gangguan LAA | 0,02 per segmen LAA | per bulan (×1,0–1,5 menurut umur) |
| Kerusakan rel | 0,01 per segmen | per bulan (×2 bila kondisi < 50%) |
| Kereta mogok | (100 − reliability efektif) × 0,005 per 1.000 km tempuh; `lajuBulanan = (100 − reliability efektif) × 0,005 × kmBulanan / 1.000` (contoh KRL-BJ kondisi awal 70: (100 − 62,9) × 0,005 × 20.160/1.000 ≈ 3,7 kejadian/bulan per rangkaian) | per bulan (dihitung dari km tempuh) |
| Gangguan stasiun | 0,02 per stasiun dengan kondisi < 50% | per bulan |
| Lonjakan penumpang | 0,5 per layanan ramai | per bulan |
| Gangguan sistem sinyal (mode degradasi) | 0,01 per area | per bulan |

Rumus undian per tick (6 detik): `pKejadian = lajuBulanan × (6 / (30 × 24 × 3600)) × pengaliKesulitan`. Deterministik dengan RNG ber-seed.

Catatan kalibrasi [PROPOSED]: koefisien mogok 0,005 dan laju gangguan stasiun 0,02 adalah estimasi gameplay. Target kalibrasi Phase 4: 0,5–1,5 mogok per rangkaian per bulan dan ≤ 0,05 gangguan stasiun per bulan per wilayah; diukur dengan uji U-09.

### 8.2 Durasi, Biaya, Dampak

| Kejadian | Durasi | Biaya perbaikan | Kepuasan | Dampak operasi |
|---|---|---|---|---|
| Banjir | 6–48 jam | Rp0,5–3,0 T | −8 poin (wilayah) | Segmen rendah tergenang; stasiun tergenang |
| Longsor | 12–72 jam | Rp1,0–4,0 T | −8 poin | Segmen pegunungan/perbukitan tertutup |
| Gempa | 4–24 jam | Rp1,0–5,0 T | −8 poin | Rel/stasiun di area terdampak rusak berat (kondisi −25) |
| Gangguan LAA | 1–8 jam | Rp0,10–0,50 T | −3 poin (layanan) | KRL berhenti di segmen; KAJJ 40 km/jam |
| Kerusakan rel | 2–12 jam | Rp0,10–1,00 T | −4 poin | Segmen ditutup atau 20 km/jam |
| Kereta mogok | 0,5–4 jam (+ derek) | Rp0,05–0,20 T | −2 poin | Kereta berhenti di blok; antrean di belakang |
| Lonjakan penumpang | 1–3 hari | — | −2 poin bila load factor > 110% | Permintaan ×1,5–2,5 di koridor |
| Sinyal degradasi | 2–12 jam | Rp0,05–0,2 T | −2 poin | Area: maks 40 km/jam, headway manual 10 menit, 1 kereta per area |
| Gangguan stasiun | 2–8 jam | Rp0,05–0,20 T | −2 poin | Sebagian jalur/platform tidak dapat dipakai; dwell +20% |

- Dampak kepuasan dikalikan pengali: mitigasi (misal drainase stasiun → −8 menjadi −4).
- Biaya perbaikan dikali pengali kesulitan penanganan gangguan (0,80/1,00/1,25).
- Dampak keuangan tidak langsung: pendapatan tiket hilang dan subsidi hilang untuk penumpang yang tidak terlayani; gaji dan perawatan tetap berjalan.

### 8.3 Efek Mitigasi (Ringkas)

| Mitigasi | Efek angka |
|---|---|
| Drainase stasiun | durasi banjir stasiun −50%; peluang kerusakan −40%; dampak kepuasan −8 → −4 |
| Drainase segmen | banjir ringan: segmen tidak tergenang; banjir besar: durasi −50% |
| Penguatan lereng | peluang longsor −60%; bila terjadi durasi −40% |
| Sensor rel/LAA | durasi −50%; biaya −30% |
| Peringatan dini wilayah | peluang bencana −15%; dampak kepuasan −50% durasi |
| Perkuatan stasiun | kerusakan gempa −50% |
| Jalur alternatif | pengalihan otomatis; keterlambatan −50–80% |

---

## 9. Pengali Kesulitan (Ringkas — Acuan Resmi)

| Parameter | Easy | Normal | Hard |
|---|---|---|---|
| Modal awal | Rp200 T | Rp160 T | Rp140 T |
| Biaya konstruksi | ×0,75 | ×1,00 | ×1,30 |
| Harga kereta | ×0,90 | ×1,00 | ×1,15 |
| Perawatan aset | ×0,75 | ×1,00 | ×1,35 |
| Gaji pegawai | ×0,85 | ×1,00 | ×1,20 |
| Biaya penanganan gangguan | ×0,80 | ×1,00 | ×1,25 |
| Subsidi | ×1,15 | ×1,00 | ×0,85 |
| Pertumbuhan permintaan | ×1,15 | ×1,00 | ×0,85 |
| Frekuensi gangguan ringan | ×0,60 | ×1,00 | ×1,50 |
| Frekuensi bencana | ×0,50 | ×1,00 | ×1,60 |
| Waktu konstruksi | ×0,85 | ×1,00 | ×1,20 |
| Bunga utang tahunan | 6% | 9% | 13% |
| Batas utang (% aset bersih) | 35% | 25% | 15% |
| Harga izin ekspansi | ×0,85 | ×1,00 | ×1,20 |

Contoh dampak pada belanja awal acuan Rp126,01 T (rel/LAA/stasiun/depo Rp96,01 T + armada Rp30,00 T):
- Easy: 96,01 × 0,75 = 72,01 T; 30,00 × 0,90 = 27,00 T → **±Rp99,01 T**.
- Hard: 96,01 × 1,30 = 124,81 T; 30,00 × 1,15 = 34,50 T → **±Rp159,31 T**.

Total Hard melebihi modal Rp140 T. Karena itu pemain Hard harus memulai dengan jaringan lebih pendek atau lebih sedikit rangkaian.

---

## 10. Wilayah Ekspansi

| ID | Wilayah | Izin (Normal) | Penduduk (juta) | Potensi penumpang | Risiko | Kesulitan konstruksi | Potensi ekonomi |
|---|---|---|---|---|---|---|---|
| R0 | Jakarta Raya | — | 32 | Sangat tinggi | Banjir tinggi | Sedang | Sangat tinggi |
| R1 | Banten | Rp8 T | 12 | Tinggi | Banjir pesisir, gempa | Rendah–sedang | Sedang |
| R2 | Jawa Barat | Rp15 T | 50 | Sangat tinggi | Longsor, banjir | Sedang–tinggi | Tinggi |
| R3 | Jawa Tengah | Rp12 T | 38 | Tinggi | Banjir, longsor | Sedang | Sedang |
| R4 | DI Yogyakarta | Rp5 T | 4 | Sedang–tinggi | Gempa, longsor | Sedang | Sedang |
| R5 | Jawa Timur | Rp14 T | 42 | Sangat tinggi | Banjir, longsor | Sedang | Tinggi |
| R6 | Bali & Nusa Tenggara | Rp9 T | 16 | Sedang | Gempa | Sedang | Sedang |
| R7 | Sumatera Utara | Rp12 T | 15 | Tinggi | Banjir, longsor | Tinggi | Tinggi |
| R8 | Sumatera Barat & Riau | Rp11 T | 12 | Sedang–tinggi | Gempa, longsor, banjir | Tinggi | Sedang |
| R9 | Sumatera Selatan & Lampung | Rp10 T | 18 | Tinggi | Banjir, longsor | Sedang | Sedang–tinggi |
| R10 | Kalimantan Timur | Rp9 T | 4 | Rendah–sedang | Banjir | Sedang | Tinggi |
| R11 | Sulawesi Selatan | Rp10 T | 9 | Sedang–tinggi | Gempa, longsor | Sedang–tinggi | Sedang–tinggi |
| R12 | Maluku & Papua | Rp12 T | 7 | Rendah | Gempa, longsor | Sangat tinggi | Rendah–sedang |

- Penduduk adalah perkiraan gameplay yang dibulatkan; bukan data resmi.
- Pengali harga izin: Easy ×0,85; Hard ×1,20.
- Pengali pertumbuhan permintaan wilayah (untuk data zona): lihat "Potensi penumpang": rendah 0,7×; sedang 0,9×; tinggi 1,1×; sangat tinggi 1,3× (di Jakarta Raya acuan 1,0×).
- **Stasiun warisan**: 0–3 per wilayah (kecuali Jakarta Raya 0); biaya akuisisi 60% biaya bangun baru stasiun setara; tidak memberi rel, LAA, atau depo.

---

## 11. Kalibrasi dan Validasi Keseimbangan (Rencana Uji)

| Uji | Skenario | Kriteria lulus |
|---|---|---|
| U-01 Titik impas | Skenario §7.4 | Laba bersih dalam ±10% dari angka tabel (−18,06 / −7,85 / +2,38 / +12,59 / +22,82 M) |
| U-02 Pertumbuhan 30 tahun | Pemain bot: bangun sesuai permintaan, reinvestasi | Tidak bangkrut di Normal; aset bersih tumbuh 2–4× dalam 30 tahun; Hard lebih menantang |
| U-03 Subsidi vs tiket | Rasio subsidi/pendapatan tiket | 25–35% pada jaringan dewasa |
| U-04 KAJJ | Koridor 150 km, 4 rangkaian | Margin per rangkaian positif (tarif Rp1.500/km); tidak mengalahkan KRL di koridor padat |
| U-05 Biaya LAA | Rasio biaya LAA terhadap belanja infrastruktur koridor (rel + LAA + stasiun + depo) | 18–25% pada koridor KRL baru (contoh §7.3: 20,76/96,01 = 21,6%) |
| U-06 Waktu | 1 bulan permainan pada 1× | 720 menit nyata ±1 detik (diuji dengan jam simulasi) |
| U-07 Performa | 200 rangkaian, 300 segmen, 8 wilayah | Tick rata-rata ≤ 2,5 ms (tick dasar ≤ 2 ms, tick penumpang ≤ 5 ms per menit permainan; TD §10.1), tampilan ≥ 30 fps kelas rendah |
| U-08 Bencana | Simulasi 24 bulan Jakarta Raya + Jawa Barat | Banjir Jakarta 6–10 kejadian/tahun; longsor 2–4 kejadian/tahun |
| U-09 Mogok & gangguan stasiun | 20 rangkaian KRL-BJ, 12 bulan permainan | Mogok 0,5–1,5 per rangkaian per bulan; gangguan stasiun ≤ 0,05 per bulan per wilayah |

---

## 12. Daftar Parameter yang Belum Dikunci

Lihat `OPEN_QUESTIONS.md` untuk daftar lengkap. Ringkasan parameter `[PROPOSED]` yang paling mempengaruhi keseimbangan:
- Q-01: KAJJ diesel vs listrik (prasyarat sebelum Phase 3).
- Q-02: Tarif KRL rata-rata Rp15.000 (bila dianggap terlalu tinggi, tukar dengan subsidi).
- Q-08: Pajak perusahaan (tidak ada di v1.0).
- Q-12: Harga solar dan listrik tetap (tidak berfluktuasi) di v1.0.
