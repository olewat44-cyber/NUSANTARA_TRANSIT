# NUSANTARA TRANSIT — PHASE 0 INDEPENDENT AUDIT

| Item | Nilai |
|---|---|
| Tanggal | 18 Desember 2026 |
| Sifat | READ-ONLY terhadap enam dokumen Phase 0. Audit independen. |
| Berkas diperiksa | `GAME_DESIGN_DOCUMENT.md` (GDD), `TECHNICAL_DESIGN.md` (TD), `GAME_BALANCING.md` (BAL), `DEVELOPMENT_ROADMAP.md` (ROAD), `SYSTEM_DEPENDENCIES.md` (DEP), `OPEN_QUESTIONS.md` (OQ) |
| Metode | Baca langsung isi tiap dokumen; hitung ulang angka kunci; periksa rujukan `§` silang; petakan kebutuhan brief dan FR-01–FR-48; periksa label WAJIB/OPSIONAL/PROPOSED; periksa kelayakan teknis terhadap tumpukan teknologi |
| Hasil | 33 temuan: **1 CRITICAL, 6 HIGH, 16 MEDIUM, 10 LOW** |
| Keputusan akhir | **CONDITIONAL PASS** |
| Perubahan dokumen | Tidak ada. Hanya berkas ini yang dibuat. Phase 1 tidak dimulai. |

---

## 1. Executive Summary

Keenam dokumen Phase 0 sudah luas, saling merujuk, dan memuat sebagian besar kebutuhan brief. Verifikasi ulang membenarkan klaim audit sebelumnya untuk **perhitungan waktu, alokasi modal Rp160 T, contoh biaya bulanan Rp129,52 M/bulan, titik impas 63,4%, contoh pengali Easy/Hard, dan total energi Rp11,59 M**. Tabel kesulitan (14 parameter) dan tabel armada (3 jenis) identik di GDD dan BAL.

Namun audit independen menemukan **masalah yang tidak tertangkap audit sebelumnya**:

1. **Satu penghambat Phase 1 (CRITICAL):** sumber data populasi dan elevasi/medan belum ditetapkan dan lisensinya (GHS/DEM) tidak tercatat. Fitur Phase 1 "data wilayah: zona, medan, batas administrasi" (ROAD 1.11) belum bisa dibangun dengan benar.
2. **Enam temuan HIGH:** definisi aspek sinyal kuning bertentangan dengan reservasi blok; biaya perawatan depo bertentangan dengan tarif perawatan bulanan; kapasitas depo pada contoh pembukaan tidak cukup untuk 15 rangkaian; rumus kapasitas lintas stasiun salah faktor 60; perilaku kereta saat LAA padam berbeda di tiga tempat; kontrak layanan (wajib menurut brief dan FR-12) dilabeli OPSIONAL.
3. **Enam belas MEDIUM:** model permintaan penumpang belum lengkap secara kuantitatif; penugasan rangkaian ke trip dan perilaku persilangan single track belum cukup spesifik; beberapa opsi Sandbox/Settings hilang; rujukan silang salah; tiga kesalahan angka kecil; dan lain-lain.
4. **Sepuluh LOW:** sisa kalimat draf di dokumen final, inkonsistensi jumlah/label, perbedaan kecil lokasi pengaturan dan pemilik checksum.

Phase 1 (peta, kamera, waktu, Worker, save dasar) **tidak bergantung** pada sebagian besar temuan HIGH/MEDIUM yang menyangkut sinyal, ekonomi, dan penumpang. Phase 1 layak dimulai **setelah** temuan CRITICAL, temuan yang menyentuh lingkup Phase 1, dan keputusan terbuka yang menjadi penghambat diselesaikan. Karena itu keputusan adalah **CONDITIONAL PASS**, bukan PASS atau FAIL.

---

## 2. Hasil Audit Setiap Dokumen

### 2.1 GAME_DESIGN_DOCUMENT.md
- **Status:** perlu perbaikan sebelum fase terkait (bukan gagal).
- **Terverifikasi:** struktur §1–§21 + Lampiran A/B lengkap; 48 FR punya bagian, fase, dan cara verifikasi; semua 14 layar/panel ada; mekanisme tunggal/ganda, LAA hybrid, stasiun, sinyal blok, armada, penumpang agregat, bencana, ekspansi, penyimpanan, dan UI terdefinisi.
- **Temuan:** F-02, F-04, F-05, F-06, F-07, F-11, F-12, F-13, F-14, F-15, F-16, F-17, F-18, F-19, F-24, F-25, F-26, F-28, F-30, F-31.

### 2.2 TECHNICAL_DESIGN.md
- **Status:** perlu perbaikan sebelum fase terkait.
- **Terverifikasi:** pemisahan engine murni/Worker/UI konsisten dengan GDD §17.4; protokol Command/snapshot cukup rinci; urutan tick 12 langkah sejalan dengan kepemilikan data DEP; skema IndexedDB, alur simpan/muat/validasi/pemulihan, target performa, ADR, dan risiko T-01–T-10 ada.
- **Temuan:** F-01, F-02, F-06, F-09, F-10, F-11, F-20, F-22, F-23, F-27, F-29.

### 2.3 GAME_BALANCING.md
- **Status:** perlu perbaikan sebelum fase 4–5.
- **Terverifikasi ulang (benar):** waktu (1 tahun = 144 jam nyata; 8×: 30 hari = 90 menit nyata); biaya rel 26 km + 2 km layang = 42,25 T; LAA 20,76 T; total belanja 125,01 T; subtotal biaya tetap 129,52 M; energi 11,59 M; laba per beban 55/60/65/70/75% = −17,06 / −6,85 / +3,38 / +13,59 / +23,82 M; titik impas 63,4%; Easy 98,26 T; Hard 158,01 T; rasio subsidi/tiket 26,7% (dalam target U-03).
- **Temuan:** F-01, F-03, F-04, F-08, F-13, F-15, F-16, F-17, F-21, F-25, F-26, F-31.

### 2.4 DEVELOPMENT_ROADMAP.md
- **Status:** perlu perbaikan ringan.
- **Terverifikasi:** Phase 0–7 lengkap dengan tujuan, fitur, ketergantungan, kriteria selesai, rencana uji, risiko; Definition of Done mencegah "selesai karena UI tampil"; urutan fase cocok dengan GDD §19.
- **Temuan:** F-04, F-07, F-10, F-26, F-32.

### 2.5 SYSTEM_DEPENDENCIES.md
- **Status:** perlu perbaikan ringan.
- **Terverifikasi:** 14 sistem; matriks dependensi lengkap; INV-01–INV-17 sesuai rujukan TD §9.3; daftar event, kontrak data, dan kepemilikan data ada.
- **Temuan:** F-01, F-22, F-29, F-32.

### 2.6 OPEN_QUESTIONS.md
- **Status:** perlu penambahan.
- **Terverifikasi:** Q-01–Q-28 ada; semua ID yang dirujuk GDD, TD, BAL ada di sini; setiap item punya kondisi, opsi, rekomendasi, dampak.
- **Temuan:** F-33 (topik baru dari audit belum tercatat; klasifikasi penghambat Phase 1 terlalu lebar).

---

## 3. Daftar Kontradiksi

| ID | Kontradiksi | Lokasi | Temuan |
|---|---|---|---|
| K-01 | Langkah reservasi rute menyatakan "sinyal keluar sebelumnya menjadi kuning (because blok berikutnya terpesan)", padahal blok yang dipesan rute lain tidak boleh dimasuki dan invarian menyatakan satu blok satu rute. Sinyal yang melindungi blok itu harus **merah**. Definisi aspek di TD juga terbalik/ambigu. | GDD §10.3 langkah 3; TD §7.4 | F-02 |
| K-02 | Perilaku kereta listrik saat LAA padam: "berhenti di stasiun aman terdekat" vs "berhenti terkendali di segmen lalu melanjutkan setelah pulih / berhenti di stasiun berikutnya" vs "kereta berhenti di blok/stasiun sebelumnya". | GDD §8.4(3), §8.6; TD §7.2 | F-06 |
| K-03 | Perawatan depo dikenai Rp0,10 T per siklus 2 hari (KRL-BJ Rp0,06 T), sedangkan tarif perawatan bulanan hanya Rp1,8 M (KRL-BJ) / Rp2,4 M. Tidak jelas keduanya ditagih atau salah satunya. | BAL §5.3 vs §5.2; GDD §6.3 | F-03 |
| K-04 | Contoh pembukaan: 15 rangkaian + 2 depo kecil (kapasitas 12 slot) + 0 jalur simpan. Aturan mengembalikan kereta ke depo/siding di luar jam operasi; slot cadangan menempati depo. Contoh melanggar kapasitas atau aturan slot tidak berlaku. | BAL §7.3 vs §3.5; GDD §11.4–11.5 | F-04 |
| K-05 | Kontrak layanan adalah salah satu dari lima sumber pendapatan (brief, GDD §6.4, FR-12) tetapi dilabeli OPSIONAL/P1. | GDD §20.1; ROAD §7.1(5.8); GDD §6.4 | F-07 |
| K-06 | Sumber data populasi: GDD menyebut OSM; BAL menyebut "OSM/GHS". Elevasi/medan: TD "data elevasi sederhana (atau aturan garis pantai/bukit)". Lisensi/atribusi GHS dan DEM tidak tercatat. | GDD §2.1, §13.2; BAL §6.1; TD §12.1; DEP §9 | F-01 |
| K-07 | Antrean penumpang "maks 8 kelompok tujuan per stasiun" vs struktur antrean per `destStationId` (bisa puluhan). | GDD §13.1; TD §7.3, §7.7 | F-11 |
| K-08 | Sensor LAA: Rp0,15 T per 5 km (paket 5 km) vs Rp0,25 T per segmen (rel/LAA). Dua harga dan satuan untuk objek yang sama. | GDD §8.3, §14.4; BAL §3.3, §3.6 | F-17 |
| K-09 | Lokasi pengaturan UI: `localStorage` "hanya pengaturan UI kecil" vs object store `settings` di IndexedDB; `localStorage` hanya `sessionActive`/fallback. | GDD §16.1; TD §9.1 | F-27 |
| K-10 | Pemilik checksum save: TD §7.11 menyatakan dihitung main thread; TD §5.2 dan §9.2 menyatakan Worker mengirim `saveData { ..., checksum }`. | TD §5.2, §7.11, §9.2 | F-27 |
| K-11 | KRL lintas wilayah: P1 opsional vs ROAD Phase 7 WAJIB vs `[PROPOSED]` di GDD §15.2. | GDD §15.2, §20.1; ROAD §9.1(7.6) | F-26 |
| K-12 | Jumlah: "12 panel" vs 14 layar; "10 faktor permintaan" vs 9 baris; "6 jenis mitigasi" vs 7 baris (BAL §3.6 hanya 5 + 2 fasilitas stasiun). | GDD §17.1, §18.2, §21 (FR-36, FR-40), §13.3, §14.4; BAL §3.6 | F-26 |
| K-13 | Pemilik blok: SYS-03 "pembentukan blok mentah (diteruskan ke SYS-06)" dan field `blocksFwd/blocksBwd` di Segment, sedangkan DEP §8 menetapkan SYS-06 pemilik blok; TD §7.4 menyebut SYS-06 membentuk blok. | DEP §3, §8; TD §4.1, §7.4 | F-29 |
| K-14 | Rumus kapasitas lintas stasiun memakai angka 60 dengan dwell dalam detik. | GDD §9.4 | F-05 |
| K-15 | Tiga rujukan silang salah: GDD §5.2 → BAL §6.6 (seharusnya §6.4); GDD §6.4 → BAL §8.2 (seharusnya §7.1); BAL §4 → "§11.2" (seharusnya §8.2). | GDD, BAL | F-13 |
| K-16 | Kondisi teknis awal KRL-BJ 70 hanya ada di BAL; GDD menampilkan Reliability 74% tanpa menjelaskan reliability efektif awal 62,9%. | GDD §11.2–11.3; BAL §5.3 | F-28 |

---

## 4. Daftar Kesalahan Perhitungan

| ID | Lokasi | Tertulis | Hasil hitung ulang | Temuan |
|---|---|---|---|---|
| E-01 | GDD §9.4 kapasitas lintas stasiun | `jalur × 60 / (dwell + waktu keluar-masuk)`; 2 jalur, dwell 30 dtk → 2,4 kereta/jam | Harus 3600 (detik/jam): 2 × 3600 / (30 + 20) = 144 kereta/jam. Selisih 60×. | F-05 |
| E-02 | BAL §7.5 pendapatan marginal per rangkaian pada beban 60% | ±Rp9,6 M (tiket Rp7,56 M + subsidi Rp2,02 M) | 60% × 24.400 = 14.640 naik/hari → tiket Rp6,59 M + subsidi Rp1,76 M = **Rp8,35 M**. Angka Rp9,6 M setara beban ±69%. | F-25 |
| E-03 | BAL §7.5 biaya marginal per rangkaian | ±Rp2,6 M (perawatan 1,8 + energi 0,81 + gaji 0,18) | 1,80 + 0,81 + 0,18 = **Rp2,79 M**. | F-25 |
| E-04 | BAL §7.3 catatan opsi hemat | "25 km sebidang + 2 km layang agar pas Rp40 T" | 25 × 1,25 + 9,75 = 31,25 + 9,75 = **Rp41,00 T**. Pas Rp40 T bila 24,2 km sebidang. | F-25 |
| E-05 | GDD §6.2 porsi amplop | 26,25 + 17,50 + 18,75 + 15,63 + 3,75 + 10,63 + 7,50 | **100,01%** (pembulatan); nominal benar Rp160,0 T. | F-25 |
| E-06 | BAL §11 U-05 rasio LAA | Target 15–20% "dari total capex koridor" | Contoh acuan: 20,76/125,01 = 16,6% (termasuk armada) atau 20,76/95,01 = **21,9%** (infrastruktur saja). Definisi "capex koridor" tidak ditetapkan; hasil uji bisa lulus atau gagal. | F-25 |
| E-07 | BAL §5.3 biaya siklus perawatan | Rp0,10 T per siklus (KRL-BJ Rp0,06 T) vs tarif bulanan Rp1,8 M / Rp2,4 M | Rp0,10 T = Rp100 M = 55,6× tarif bulanan KRL-BJ; Rp0,06 T = 25× tarif KRL-Lokal. Kontradiksi besaran. | F-03 |
| E-08 | BAL §8.1 laju mogok | (100 − reliability efektif) × 0,005 per 1.000 km; satuan "per bulan" | KRL-BJ awal: relEff = 74 × (0,5 + 0,35) = 62,9% → 0,1855/1.000 km × 20,16 = **3,74 mogok/rangkaian/bulan**. Angka ini perlu dikonfirmasi/diselaraskan. | F-21 |
| E-09 | TD §10.1 anggaran performa | Tick ≤ 2 ms rata-rata **dan** tick penumpang ≤ 10 ms per 10 tick | Rata-rata tertimbang = 0,9 × 2 + 0,1 × 10 = **2,8 ms** > target 2 ms. Anggaran tidak saling menutup. | F-23 |

**Perhitungan yang diverifikasi BENAR:** konversi waktu (GDD §3.1, BAL §2); 1 tick = 6 detik; 10/80 tick per detik; 432.000 tick per bulan; alokasi 42+28+30+25+6+17+12 = 160 T; belanja acuan 42,25+20,76+28+4+30 = 125,01 T; kas sisa 34,99 T; biaya tetap 33,80+16,61+28+4+30+4,50+11,59+0,72+0,30 = 129,52 M; tabel laba 5 tingkat beban; titik impas 63,4%; Easy 95,01 × 0,75 + 30 × 0,90 = 98,26 T; Hard 95,01 × 1,30 + 30 × 1,15 = 158,01 T; energi per rangkaian 0,81 / 0,71 / 2,42 M; rasio subsidi/tiket 26,7%.

---

## 5. Daftar Risiko Teknis

| ID | Risiko | Penilaian audit | Mitigasi yang disarankan | Terkait |
|---|---|---|---|---|
| R-01 | Sinkronisasi kamera MapLibre–Three.js dan picking 3D | Belum terbukti; spesifikasi TD §8.3 tidak memakai pola resmi matriks custom layer | Spike terbukti di awal Phase 1/4; tulis rumus matriks yang benar; fallback 2D | F-20 |
| R-02 | Model sinyal blok + reservasi rute | Kontradiksi aspek kuning dapat menghasilkan perilaku tidak aman atau uji invarian gagal | Tetapkan aturan aspek 2-blok (merah/kuning/hijau); uji properti | F-02, F-10 |
| R-03 | Persilangan single track dan deadlock | Belum ada algoritma; hanya kebijakan | Tambahkan algoritma titik silang & token blok tunggal di TD | F-10 |
| R-04 | Kinerja 8× (80 tick/dtk) dengan 200–400 rangkaian dan 4.000 zona | Target belum saling menutup; belum diukur | Selaraskan anggaran; benchmark mulai Phase 4; batas 400 rangkaian | F-23, F-08 |
| R-05 | Simulasi penumpang (bangkitan, rute, antrean) | Model belum lengkap; kompleksitas O(zona × K) | Tetapkan model dan konstanta; batas top-K; cache rute | F-08, F-11 |
| R-06 | Data peta & data pendukung terlalu besar / lisensi | Data OSM wajar; data GHS/DEM belum jelas sumber & lisensi | Tetapkan sumber, lisensi, atribusi, dan batas ukuran; PMTiles per wilayah | F-01 |
| R-07 | Ekonomi armada (biaya perawatan, slot depo) | Dua kontradiksi besaran membuat biaya dan kapasitas tidak dapat dihitung | Kunci aturan biaya dan slot depo; kalibrasi ulang contoh acuan | F-03, F-04 |
| R-08 | Kompleksitas penugasan rangkaian/jadwal | Aturan trip↔rangkaian, layover, perawatan pengganti belum dijelaskan | Definisikan di TD §7.5; uji skenario | F-09 |
| R-09 | Determinisme (iterasi Map, PRNG, waktu) | Desain sudah baik; perlu disiplin | Larangan Math.random/Date.now; uji replay; urutkan iterasi | — |
| R-10 | Save/migrasi lintas fase | Desain kuat; pemilik checksum ambigu | Tetapkan satu pemilik checksum; uji migrasi tiap fase | F-27 |
| R-11 | Jadwal roadmap | 27–34 minggu belum memasukkan pipeline data peta, kalibrasi bot 30 tahun, dan uji statistik bencana | Tambahkan buffer; pisahkan pekerjaan data dari engine; E2E dijadikan wajib | F-32 |
| R-12 | Penafsiran dokumen oleh AI programmer | Gaya draf dan tipe data belum lengkap | Bersihkan kalimat draf; lengkapi tipe data TD §4 | F-22, F-24 |

---

## 6. Daftar Fitur yang Belum Memiliki Spesifikasi Memadai

| Fitur | Yang belum ditetapkan | Fase | Temuan |
|---|---|---|---|
| Data zona & medan | Sumber data populasi/elevasi, lisensi, aturan pembentukan kelas medan | 1–2 | F-01 |
| Kalender & penutupan bulan | Tick tepat penutupan bulan; pemetaan hari akhir pekan pada bulan 30 hari; batas musim lintas tahun | 1 | F-14, F-30 |
| Kapasitas lintas stasiun & jalur tembus | Rumus benar (3600), waktu keluar-masuk, biaya & status jalur tembus ≥ 4 jalur | 2 | F-05, F-22 |
| Kecepatan izin & gradien | Cara menurunkan `speedLimitKmh` dari radius/kelas jalur; sumber elevasi untuk validasi 3% | 2 | F-18, F-01 |
| Durasi konstruksi | Faktor waktu menurut jenis konstruksi | 2 | F-15 |
| Mitigasi/sensor | Satu harga & satuan sensor; daftar mitra resmi (5/6/7) | 2–6 | F-17, F-26 |
| Persinyalan single track | Algoritma persilangan, titik silang, antrean rute, definisi area mode degradasi | 3 | F-10 |
| Aspek sinyal | Aturan 2-blok yang benar untuk kuning/hijau/merah | 3 | F-02 |
| Perilaku saat LAA padam | Satu aturan berhenti/lanjut | 3–4 | F-06 |
| Depo & slot | Tipe data Depot, aturan occupancy slot, perilaku bila penuh, koneksi jaringan depo | 2–4 | F-04, F-22 |
| Penugasan rangkaian & jadwal | Siapa menjalankan trip mana, layover, pergantian rangkaian saat perawatan, jam malam | 4 | F-09 |
| Model permintaan penumpang | Konstanta gravitasi G, fungsi jarak, pilihan moda kereta vs tidak berjalan, pengaruh kuantitatif kepadatan & kualitas layanan | 6 | F-08 |
| Antrean & transfer penumpang | Pengelompokan 8 tujuan vs per stasiun; alur penumpang pindah; hitungan "naik" untuk iklan/sewa | 6 | F-11, F-12 |
| Kepuasan: keterjangkauan | Definisi tarif rata-rata per wilayah lintas moda | 6 | F-16 |
| Kejadian "rob" dan "gangguan stasiun" | Belum ada baris kejadian/aturan dampaknya | 6 | F-31 |
| Opsi Sandbox/Settings | Ekspansi gratis/berbayar; "lanjut otomatis"; lokasi penyimpanan pengaturan | 1–5 | F-19, F-27 |
| Tipe data engine | `Depot`, `Route`, `Contract`, `Mitigation`, `Project`, `StationQueue` belum didefinisikan bentuknya | 2–6 | F-22 |

---

## 7. Daftar Temuan Berdasarkan Prioritas

### 7.1 CRITICAL (1)

| ID | Dokumen | Bagian | Deskripsi masalah | Dampak | Rekomendasi perbaikan |
|---|---|---|---|---|---|
| F-01 | GDD, BAL, TD, DEP, OQ | GDD §2.1, §13.2; BAL §6.1; TD §12.1; DEP §9; OQ Q-05 | Sumber data **populasi** (GDD: OSM; BAL: "OSM/GHS") dan **elevasi/medan** (TD: "data elevasi sederhana (atau aturan garis pantai/bukit)") belum ditetapkan. Lisensi/atribusi GHS dan DEM tidak disebut. | Pipeline data Phase 1 (ROAD 1.11: zona, medan, batas) tidak dapat dibangun/dilisensikan dengan benar; klaim "data geografis nyata" tanpa sumber resmi untuk populasi. | Tetapkan sumber: GHS-POP (JRC) untuk populasi dengan atribusi, DEM (mis. Copernicus/SRTM) atau aturan turunan untuk medan/gradien; catat lisensi di GDD §2.1, TD §12.1, DEP §9, ROAD 1.11; tambah OQ (Q-29). |

### 7.2 HIGH (6)

| ID | Dokumen | Bagian | Deskripsi masalah | Dampak | Rekomendasi perbaikan |
|---|---|---|---|---|---|
| F-02 | GDD, TD | GDD §10.3 (alur 1–5, invarian 1–4); TD §7.4 (butir "Sinyal") | Alur reservasi menyatakan "sinyal keluar sebelumnya menjadi kuning (because blok berikutnya terpesan)". Karena blok itu dimiliki rute lain, sinyal yang melindunginya harus **merah**. Definisi TD ("blok berikutnya terpesan rute ini tetapi terisi → kuning") tidak sesuai kaidah 3 aspek (kuning = blok di depan bebas, blok setelahnya tidak). | Implementasi aspek salah; risiko kereta masuk blok terpesan atau uji invarian/properti bertentangan; kebingungan saat Phase 3. | Definisikan tegas: untuk sinyal yang melindungi blok B1 dari sudut pandang rute: **merah** bila B1 terisi atau dimiliki rute lain; **kuning** bila B1 tersedia tetapi B2 (blok sesudahnya) tidak tersedia; **hijau** bila B1 dan B2 tersedia. Hapus contoh "kuning karena blok berikutnya terpesan" di GDD §10.3; perbaiki TD §7.4; tambah uji unit aspek. |
| F-03 | BAL, TD, GDD | BAL §5.3 vs §5.2; GDD §6.3; TD §7.6 | Siklus perawatan di depo dikenai Rp0,10 T (KRL-BJ Rp0,06 T), sedangkan tarif perawatan bulanan Rp1,8/2,4/3,2 M. Tidak jelas keduanya ditagih. Besaran berbeda 25–55×. | Biaya armada salah 1–2 orde; keputusan perawatan rusak; contoh acuan BAL §7.4 tidak cocok bila biaya siklus ditambahkan. | Tetapkan satu mekanisme: rekomendasi — siklus perawatan tercakup dalam tarif bulanan (tanpa biaya tambahan); atau bila ingin biaya tambahan, tetapkan dalam juta (mis. Rp30–60 jt) dan perbarui BAL §5.2–5.3, GDD §11.3, TD §7.6. Nyatakan penurunan kondisi (8,06 poin/bulan) dan kebutuhan ±1 siklus per 3 bulan. |
| F-04 | BAL, GDD, ROAD | BAL §7.3 vs §3.5; GDD §11.4, §11.5; ROAD 4.1 | Contoh acuan: 15 rangkaian aktif, 2 depo kecil (12 slot), tanpa jalur simpan. Aturan: di luar jam operasi kereta kembali ke depo atau siding; rangkaian cadangan menempati slot. Aturan apakah rangkaian aktif menempati slot depo tidak ada. | Contoh pembukaan (acuan uji ekonomi dan Phase 4) tidak dapat dijalankan sesuai aturan; validasi layanan/depo buntu; ekonomi berubah bila depot ditambah. | Definisikan aturan slot: semua rangkaian yang bermalam di depo (aktif di luar jam operasi, cadangan, perawatan) memakai slot; alternatif: rangkaian aktif boleh di siding stasiun. Perbaiki contoh (mis. 3 depo kecil = 6 T = 18 slot; konsekuensi: belanja +2 T, perawatan depo +2 M/bulan, subtotal 131,5 M, titik impas ~64,1% — hitung ulang §7.4) atau nyatakan aturan lain secara eksplisit. Tambah tipe `Depot` dan `DepotSlot` di TD §4. |
| F-05 | GDD, TD | GDD §9.4 butir 3; TD §7.3 | Rumus "Kapasitas lintas stasiun (kereta/jam) = jalur platform × 60 / (dwell rata-rata + waktu keluar-masuk jalur)" mencampur menit dan detik; hasil 2,4 kereta/jam untuk 2 jalur. | Validasi kapasitas stasiun dan uji T2.5 salah 60×; keputusan jumlah jalur/platform dan headway tidak dapat dihitung. | Ganti 60 → 3600; definisikan waktu keluar-masuk jalur (mis. 60–120 detik) di BAL §3.4; tambah contoh (2 jalur, dwell 45 dtk, keluar-masuk 60 dtk → 68,6 kereta/jam). |
| F-06 | GDD, TD | GDD §8.4(3), §8.6; TD §7.2 | Tiga perilaku berbeda saat LAA padam: (a) berhenti di stasiun aman terdekat; (b) berhenti terkendali di segmen lalu lanjut saat pulih, atau berhenti di stasiun berikutnya; (c) tidak ada reservasi rute melewati segmen `powerOut`, kereta berhenti di blok/stasiun sebelumnya. | Perilaku kereta tidak deterministik bagi implementer; uji T3.x/T4.x tidak punya acuan; risiko kereta terhenti di dalam segmen tanpa LAA. | Pilih satu aturan (rekomendasi): KRL yang **belum masuk** segmen `powerOut` berhenti di blok/stasiun sebelumnya; KRL yang **sudah di dalam** segmen berhenti di ujung aman berikutnya (stasiun/platform terdekat yang tercapai tanpa daya) lalu menunggu; setelah pulih, lanjut sesuai jadwal baru. Tulis di GDD §8.6 dan TD §7.2; hapus rumusan lain. |
| F-07 | GDD, ROAD | GDD §6.4, §20.1; ROAD §7.1 (5.8); FR-12 | Kontrak layanan termasuk lima sumber pendapatan (brief §6, GDD §6.4, FR-12) tetapi dilabeli OPSIONAL (P1/ROAD 5.8). | Fitur wajib brief bisa dianggap tidak wajib; kriteria rilis v1.0 dan uji tidak konsisten. | Jadikan Kontrak layanan **WAJIB** di Phase 5 (paling tidak Kontrak Komuter Pemerintah; Layanan Khusus boleh opsional bila waktu mepet) dan pindahkan dari daftar P1 di GDD §20.1; perbarui ROAD 5.8. |

### 7.3 MEDIUM (16)

| ID | Dokumen | Bagian | Deskripsi masalah | Dampak | Rekomendasi perbaikan |
|---|---|---|---|---|---|
| F-08 | GDD, BAL, TD | GDD §13.3–13.4; BAL §6.1–6.4; TD §7.7 | Model permintaan belum lengkap: G hanya konstanta tanpa nilai; fungsi jarak f belum ditetapkan; tidak ada pilihan moda (kereta vs tidak berjalan); "kepadatan" dan "kualitas pelayanan" hanya masuk kepuasan/pertumbuhan, bukan fungsi kuantitatif permintaan; zona non-radius tidak dilayani sama sekali. | Phase 6 tidak dapat diimplementasikan/kalibrasi; 9 faktor brief tidak benar-benar memengaruhi permintaan; uji T6.1/T6.7 tanpa nilai acuan. | Tetapkan di BAL §6: nilai G per wilayah/potensi, fungsi jarak (mis. eksponensial β), utilitas kereta = fungsi (tarif, waktu akses, headway, waktu di kereta, kepadatan, kenyamanan, kondisi stasiun), alternatif moda jalan dengan konstanta, dan kalibrasi baseline (mis. pangsa kereta awal 15–25% perjalanan di radius). Tambah uji unit dengan angka acuan. |
| F-09 | GDD, TD | GDD §11.4; TD §7.5 | Penugasan rangkaian ke trip (`trainIndex` vs TrainSet), layover/turnaround, penggantian rangkaian saat perawatan, dan urutan kembali ke depo tidak dispesifikasikan. | Phase 4 "jadwal otomatis" ambigu; kereta bisa tidak bertugas/dua kali; uji T4.2–T4.3 tidak jelas. | Tambahkan di TD §7.5: pemetaan `trainIndex` → TrainSet (rotasi tetap), aturan rute kosong ke/hari depo, toleransi keterlambatan, larangan ganti rangkaian di tengah trip, aturan bila rangkaian dijadwalkan merawat. |
| F-10 | GDD, TD | GDD §7.2, §10.3, §10.5; TD §7.4 | Persinyalan single track belum punya algoritma: pemilihan titik persilangan, siapa yang menunggu, reservasi blok bersama dua arah, definisi "area" untuk mode degradasi, turunan kapasitas 4–6 kereta/jam. | Phase 3 tidak dapat diselesaikan konsisten; risiko deadlock tinggi; T3.4 hanya menguji dua kereta. | Tetapkan di TD §7.4: blok tunggal sebagai token arah; stasiun persilangan = stasiun ≥ 2 jalur platform atau siding; aturan pilih titik tunggu (simpangan jadwal, arah diutamakan, prioritas); batas antrean; definisi area degradasi = komponen blok antar-stasiun; contoh perhitungan kapasitas. |
| F-11 | GDD, TD | GDD §13.1; TD §7.3, §7.7 | "Maks 8 kelompok tujuan per stasiun" bertentangan dengan peta antrean per `destStationId` (bisa 20–40). | Implementasi antrean/memori tidak konsisten; statistik OD per layanan tidak jelas. | Tetapkan: antrean dikelompokkan ke top-8 destinasi (berdasarkan permintaan) + agregat "lainnya" dengan bobot rute campuran; atau naikkan batas di GDD (mis. 16) dan perbarui TD. Selaraskan uji konservasi penumpang. |
| F-12 | GDD, TD | GDD §13.4 langkah 4; TD §7.7 | Penumpang pindah (maks 1) tidak dijelaskan: apakah masuk antrean stasiun perpindahan dengan tujuan akhir, memakai kapasitas peron, waktu tunggu ½ headway layanan kedua, dihitung sebagai boarding untuk iklan/sewa. | Alur naik-turun, kepadatan peron, dan pendapatan iklan/sewa salah hitung pada rute transit. | Tambahkan aturan transfer: turun → masuk antrean `queue[stasiun][destAkhir]` untuk layanan kedua; kena kapasitas peron; tunggu ½ headway; boarding kedua dihitung 1× untuk iklan/sewa (tetapi tidak menambah tiket, tarif dihitung sekali di awal); tambahkan uji unit. |
| F-13 | GDD, BAL | GDD §5.2, §6.4; BAL §4 | Tiga rujukan salah: GDD §5.2 → BAL §6.6 (seharusnya §6.4); GDD §6.4 → BAL §8.2 (seharusnya §7.1); BAL §4 → §11.2 (seharusnya §8.2). | Pembaca diarahkan ke tabel yang salah (bencana, bukan subsidi; kalibrasi, bukan biaya kejadian). | Perbaiki ketiga rujukan; jalankan pemeriksaan otomatis rujukan `§` pada setiap PR dokumen. |
| F-14 | GDD, BAL, TD, ROAD | GDD §3.4; BAL §2; TD §6 langkah 10; ROAD 7.3 | Kalimat "tick pertama Hari 30 → Hari 1 bulan berikutnya (00:00 hari baru)" ambigu: apakah penutupan pada awal Hari 30 (kehilangan 1 hari) atau setelah Hari 30 selesai. Tidak ada rumus tick. | Implementasi penutupan bulan bisa meleset 14.400 tick; uji T5.1/F-06 (FR-06) tidak dapat diverifikasi. | Tetapkan: satu bulan = 30 × 14.400 = 432.000 tick; penutupan bulan saat `totalTick % 432.000 == 0` (setelah Hari 30 selesai, 00:00 Hari 1 bulan berikutnya). Tulis di GDD §3.4, BAL §2, TD §7.8, ROAD T5.1. |
| F-15 | GDD, BAL | GDD §7.3; BAL §3.1, §3.3 | Waktu konstruksi = panjang/4 × faktorMedan × faktorKesulitan; jenis konstruksi (jembatan 2,2×, layang 3,0×, terowongan 4,5×) tidak memengaruhi waktu. LAA juga tanpa faktor jenis. | Jembatan/terowongan selesai sama cepat dengan rel sebidang; pilihan strategi miring; nilai "waktu proyek" di estimasi tidak meyakinkan. | Tambahkan faktor waktu jenis konstruksi (mis. sebidang 1,0; timbunan 1,1; jembatan 1,6; layang 1,8; terowongan 2,2) di BAL §3.1, GDD §7.3, TD §7.1, atau nyatakan eksplisit bahwa faktor itu sengaja tidak dipakai. |
| F-16 | BAL, GDD | BAL §6.4; GDD §13.6 | "Keterjangkauan = 100 × (1 − (tarif rata-rata − 10.000)/25.000)": untuk KAJJ (rata-rata Rp225.000) hasilnya di bawah 0 (dibatasi 0); tidak jelas tarif rata-rata dihitung per wilayah, per penumpang, atau per moda. | Wilayah dengan KAJJ otomatis kehilangan 10% kepuasan; subsidi dan pertumbuhan turun tanpa alasan gameplay. | Definisikan tarif rata-rata tertimbang per penumpang layanan (atau rasio tarif terhadap acuan wilayah), pisahkan atau batasi pengaruh KAJJ; rumus contoh: `100 × (1 − (tarifRata2Tertimbang − 10.000)/25.000)` dengan tarif KAJJ dibagi 5 sebelum dimasukkan, atau komponen keterjangkauan hanya dihitung dari penumpang KRL. |
| F-17 | GDD, BAL | GDD §8.3 vs §14.4; BAL §3.3 vs §3.6 | Sensor LAA punya dua harga/satuan: Rp0,15 T per 5 km (paket 5 km) dan Rp0,25 T per segmen (rel/LAA). | Biaya mitigasi ganda; validasi pembelian bisa salah; uji T6.6 ambigu. | Tetapkan satu objek: Sensor per segmen LAA/rel Rp0,25 T (menurunkan durasi 50%, biaya 30%), atau Sensor LAA per 5 km Rp0,15 T saja; hapus yang lain dari GDD/BAL; perbarui TD §4 (`Sensor`). |
| F-18 | GDD, TD | GDD §7.6 aturan 1–2; TD §7.1 | Validasi radius lengkung memakai 300 m (100 km/jam), 500 m (120 km/jam), 150 m (jalur buntu), tetapi tidak ada aturan yang menetapkan `speedLimitKmh` segmen dari radius/kelas jalur. Validasi gradien 3% memerlukan elevasi, yang sumbernya belum ada (F-01). | Batas kecepatan segmen bisa diisi bebas; uji layanan tidak jelas; validasi gradien tidak dapat dihitung tanpa data elevasi. | Tetapkan di TD §7.1: `speedLimitKmh` = min(kelas jalur default 100/110/120, batas radius, batas layanan); data elevasi dari F-01; tambah aturan validasi bila layanan butuh kecepatan > izin segmen. |
| F-19 | GDD | GDD §4.1 vs §4.2; §3.3 vs §18.2 | Sandbox menjanjikan "ekspansi boleh gratis atau berbayar (opsi)" tetapi tabel opsi §4.2 tidak punya opsinya. Opsi "lanjut otomatis" yang disebut §3.3 tidak ada di §4.2/§18.2/§4 Settings; Q-13 hanya auto-pause. | Perilaku yang dijanjikan tidak dapat dicapai lewat UI; spesifikasi Settings/Sandbox tidak lengkap. | Tambah opsi Sandbox "Ekspansi gratis ON/OFF" (atau pengali harga izin 0–2×); tambah opsi "Lanjut otomatis setelah tab aktif" atau hapus kalimatnya; perbarui ROAD Phase 1 (1.12) dan Q-13. |
| F-20 | TD | TD §8.3, §8.4; ADR-03 | Cara sinkronisasi kamera ditulis tanpa pola resmi: `matrix` MapLibre adalah proyeksi × model-view; pola yang dikenal: `camera.projectionMatrix = matrix × rotasiX(−π/2) × skala(1,1,−1)` dengan model di koordinat Mercator. Picking "raycast dari kamera MapLibre" tidak mungkin; harus unproject memakai matriks yang sama. | Implementer bisa menghabiskan waktu berhari-hari; risiko T-01 nyata; picking salah. | Tulis pola resmi MapLibre custom layer + Three.js di TD §8.3 (termasuk contoh potongan kode di spike Phase 1 setelah Phase 0 ditutup), definisikan picking dengan unproject matriks yang sama dan uji posisi model di 3 zoom/tilt; pertahankan fallback 2D. |
| F-21 | BAL | BAL §8.1 | Laju mogok ditulis "(100 − reliability efektif) × 0,005 per 1.000 km tempuh" dengan satuan "per bulan". Perlu konversi memakai km tempuh bulanan; dengan angka saat ini, KRL-BJ (relEff 62,9%) ≈ 3,74 mogok/bulan/rangkaian. | Implementasi bisa memakai angka per 1.000 km sebagai per bulan; frekuensi mogok sangat tinggi mengganggu permainan dan uji statistik. | Tetapkan rumus: `lajuBulanan = (100 − relEff) × 0,005 × kmBulanan/1000`; pisahkan kolom satuan di tabel BAL §8.1 dan TD §7.6; kalibrasi koefisien (mis. 0,002) memakai uji 30 tahun; tetapkan apakah KRL-BJ baru (kondisi 70) memakai relEff 62,9%. |
| F-22 | TD, DEP | TD §4.1–4.2 vs §7; DEP §3, §6, §7 | Tipe data yang dipakai di §7.4–7.10 tetapi belum didefinisikan bentuknya: `Depot`, `DepotSlot`, `Route`, `RouteRequest`, `Contract`, `Mitigation`, `Project`, `Service`, `StationQueue`, `ActiveEvent`, `Gardu` (sebagian ada di §4.1). | AI programmer harus mengarang bentuk data, berisiko tidak cocok dengan save/loader dan DEP INV. | Lengkapi §4.1 TD dengan semua tipe yang dirujuk (atau tabel field per tipe); kaitkan dengan save `schemaVersion`; perbarui DEP §7. |
| F-23 | TD | TD §10.1 | Anggaran: "Tick engine ≤ 2 ms rata-rata" dan "Tick penumpang ≤ 10 ms per menit permainan". Rata-rata tertimbang menjadi 2,8 ms (2 ms × 0,9 + 10 ms × 0,1). | Target gagal oleh definisinya sendiri; gerbang performa Phase 4/6 bisa dianggap gagal walau sudah memenuhi target. | Tetapkan: tick rata-rata (termasuk tick penumpang) ≤ 2,5 ms; atau tick penumpang ≤ 5 ms; atau tick dasar ≤ 1,5 ms. Perbarui TD §10.1 dan ROAD U-07. |

### 7.4 LOW (10)

| ID | Dokumen | Bagian | Deskripsi masalah | Dampak | Rekomendasi perbaikan |
|---|---|---|---|---|---|
| F-24 | GDD | §7.6, §9.1, §10.2, §14.1, §18.1 | Sisa kalimat draf berbentuk tanya-jawab: "(stasiun tetap dapat disambung sebagai jalur tembus tanpa platform? **tidak** — lihat aturan di bawah)"; "KAJJ boleh berhenti di stasiun KRL ...? **tidak** di v1.0"; "Sinyal dua-aspek? tidak"; "rob, kekeringan/kebakaran? (tidak dipakai di v1.0)"; "Angka biaya selalu menampilkan label 'estimasi' ...? tidak perlu". | Dokumen FINAL tampak belum matang; aturan "jalur tembus tanpa platform" menggantung tanpa aturan di bawahnya. | Ganti menjadi pernyataan tegas dan lengkapi aturan yang menggantung (hubungkan ke §9.2 jalur tembus). |
| F-25 | BAL, GDD | BAL §7.3, §7.5, §11 (U-05); GDD §6.2 | Kesalahan/ambiguitas angka: pendapatan marginal 9,6 M (lihat E-02/E-03); "25 km + 2 km layang = Rp40 T" (E-04); porsi 100,01% (E-05); definisi "capex koridor" U-05 (E-06). | Contoh acuan bisa dikutip salah; uji kalibrasi tidak jelas lulus/gagal. | Perbaiki angka; beri definisi U-05 ("LAA / (rel + LAA + stasiun + depo)") dan sesuaikan target (mis. 18–25%) atau ubah contoh; tambahkan catatan pembulatan persen. |
| F-26 | GDD, ROAD, BAL | GDD §15.2, §17.1, §18.2, §20.1, §21 (FR-36, FR-40), §13.3, §14.4; ROAD 7.6 | Inkonsistensi label/jumlah: KRL lintas wilayah (P1 opsional vs ROAD WAJIB vs PROPOSED); "12 panel" vs 14; FR-36 "10 faktor" vs 9 baris; FR-40 "6 mitigasi" vs 7 baris; BAL §3.6 hanya 5 mitra. | Traceability tidak akurat; prioritas pengerjaan membingungkan. | Samakan: KRL lintas wilayah = OPSIONAL (tetap PROPOSED) dan turunkan ROAD 7.6 jadi opsional; FR-36 = 9 faktor; FR-40 = 7 mitigasi; §17.1 = 14 layar; satukan daftar mitigasi di BAL §3.6 (rujuk §3.4 untuk dua fasilitas stasiun). |
| F-27 | GDD, TD | GDD §16.1; TD §5.2, §7.11, §9.1, §9.2 | Lokasi pengaturan (`localStorage` vs IndexedDB `settings`) dan pemilik perhitungan checksum (Worker vs main thread) tidak konsisten. | Implementasi penyimpanan ganda; checksum tidak cocok saat verifikasi muat. | Tetapkan: semua preferensi di IndexedDB `settings`, `localStorage` hanya `sessionActive`; checksum dihitung main thread dari JSON yang diterima Worker (`saveData { json, schemaVersion }` tanpa checksum) — perbarui TD §5.2, §9.2, GDD §16.1. |
| F-28 | GDD | GDD §11.2–11.3; BAL §5.3 | Kondisi teknis awal KRL-BJ (70) hanya di BAL; GDD menampilkan Reliability 74% tanpa menjelaskan reliability efektif awal 62,9%. | Implementer bisa memakai 74% untuk KRL-BJ baru; laju mogok dan uji tidak cocok. | Tambahkan kolom "Kondisi awal" (KRL-BJ 70; lainnya 100) dan catatan "reliability efektif = 74% × 0,85 = 62,9% saat awal" di GDD §11.2–11.3. |
| F-29 | DEP, TD | DEP §3 (SYS-03), §4 (baris SYS-02), §8; TD §4.1, §7.4 | Kepemilikan blok ganda (SYS-03 "blok mentah" vs SYS-06); catatan kaki matriks SYS-02 menyebut sinyal dari SYS-14 tetapi kolom `D*` ada di SYS-12. | Kebingungan batas modul; lint batas modul bisa salah. | Tetapkan SYS-06 satu-satunya pembentuk/pemilik blok (terpicu event `projectCompleted`/`networkChanged`); hapus field blok dari Segment atau jadikan cache turunan; perbaiki catatan kaki DEP §4. |
| F-30 | GDD | GDD §3.1; §14.1 | Bulan 30 hari dan "hari ke-6 dan ke-7 akhir pekan" tanpa pemetaan tanggal (apakah Hari 29–30 kerja?); musim "November–Maret (bulan 11–3)" melintasi akhir tahun tanpa aturan eksplisit. | Uji penumpang dan bencana per tanggal bisa berbeda antar implementer. | Tetapkan: akhir pekan = hari dalam bulan dengan `(hari mod 7) ∈ {6, 0}` (atau daftar tetap hari 6–7, 13–14, 20–21, 27–28); musim hujan = `bulan ≥ 11 atau bulan ≤ 3`. Tulis di TD §7.7/§7.9. |
| F-31 | GDD, BAL | GDD §9.5, §14.1; BAL §8.1, §10 (R3) | Profil risiko memuat "rob" (dan wilayah R3 menyebut rob) tetapi jenis kejadian "rob" tidak didefinisikan; "peluang gangguan stasiun 0,02/bulan" (kondisi < 50%) tidak ada baris kejadian/dampaknya. | Aturan yang dirujuk tidak dapat diimplementasikan atau diabaikan tanpa jejak. | Tambahkan baris "Rob" (laju, durasi, biaya, dampak) atau hapus dari profil; tambahkan baris "Gangguan stasiun" (durasi, biaya, kepuasan) di BAL §8.1–8.2. |
| F-32 | ROAD, TD | ROAD §1.3, §5, T7.7; TD ADR-08; DEP §3 (SYS-06) | (a) Estimasi 27–34 minggu belum memasukkan pipeline data OSM/zona/medan, kalibrasi bot 30 tahun, uji statistik bencana, dan perbaikan audit. (b) Verifikasi E2E wajib di FR-45 tetapi Playwright "opsional" di TD/ROAD. (c) Phase 3 (SYS-06) punya dependensi kontrak ke SYS-07/SYS-08 yang baru dibangun Phase 4; belum ada pernyataan resmi "test double". | Jadwal tidak realistis; FR-45 tidak terjamin; Phase 3 bisa terblokir menunggu antarmuka Phase 4. | Tambahkan buffer dan baris pekerjaan data/kalibrasi di ROAD; jadikan E2E alur utama wajib sebelum rilis v1.0; tulis di ROAD Phase 3 bahwa SYS-06 diuji dengan kereta uji (kontrak tiruan) yang memenuhi `TrainView`/`TripRequest` TD §7. |
| F-33 | OQ | OPEN_QUESTIONS §1–§3 | Topik baru dari audit belum tercatat (sumber data GHS/DEM, aturan slot depo, aturan aspek sinyal, biaya siklus perawatan, model permintaan, sensor, tarif KAJJ). Q-01 (KAJJ) ditandai menghambat Phase 1 padahal efeknya baru di Phase 3–4. | Keputusan penting tidak terlacak; Phase 1 bisa tertunda oleh pertanyaan yang tidak menghambatnya. | Tambahkan Q-29–Q-35 untuk temuan F-01, F-02, F-03, F-04, F-08, F-17, F-16; pindahkan Q-01 dari daftar penghambat Phase 1 ke "sebelum Phase 3". |

---

## 8. Rekomendasi Kelayakan Phase 1

### 8.1 Syarat Wajib Sebelum Phase 1 Dimulai (Gerbang)

| # | Tindakan | Menutup temuan |
|---|---|---|
| G-1 | Tetapkan sumber data populasi & elevasi/medan, lisensinya, dan atribusinya; perbarui GDD §2.1, BAL §6.1, TD §12.1, DEP §9, ROAD 1.11. | F-01 |
| G-2 | Putuskan keputusan terbuka penghambat: Q-03 (batas wilayah), Q-05 (lisensi OSM), Q-06 (PMTiles/GeoJSON), Q-15 (browser minimum). Q-01 dipindah ke syarat sebelum Phase 3. | F-33 |
| G-3 | Perbaiki rujukan silang salah; bersihkan kalimat draf di bagian yang disentuh Phase 1 (GDD §18.1, §9.1, §10.2). | F-13, F-24 |
| G-4 | Tegaskan definisi tick penutupan bulan, hari akhir pekan, dan batas musim; masukkan ke TD §6/§7. | F-14, F-30 |
| G-5 | Tambahkan opsi "lanjut otomatis" atau hapus kalimatnya; tambahkan opsi ekspansi gratis/berbayar; tetapkan lokasi pengaturan & pemilik checksum save. | F-19, F-27 |
| G-6 | Tambahkan pernyataan resmi di ROAD Phase 1 bahwa data zona/medan memakai sumber G-1 dan format G-2. | F-01, F-32 |

### 8.2 Perbaikan yang Harus Selesai Sebelum Fase Terkait (Tidak Menghambat Phase 1)

| Sebelum fase | Wajib selesai |
|---|---|
| Phase 2 | F-05, F-15, F-17, F-18, F-22 (tipe Depot/Project), F-25 (E-04, E-05), F-26, F-29 |
| Phase 3 | F-02, F-06, F-10, F-33 (Q-01) |
| Phase 4 | F-03, F-04, F-09, F-20, F-21, F-28, F-22 (tipe Depot/Route/Service) |
| Phase 5 | F-07, F-13, F-23, F-25 (E-06), F-22 (tipe Contract/Mitigation) |
| Phase 6 | F-08, F-11, F-12, F-16, F-25, F-31, F-30 |
| Phase 7 | F-26 (label KRL lintas wilayah), F-32 |

### 8.3 Penilaian Kelayakan

- **Phase 1 layak secara teknis:** MapLibre + Three.js (hanya disiapkan), Worker, akumulator waktu, IndexedDB, dan data statis sudah cukup dirinci untuk dikerjakan. Target performa jelas. Tidak ada temuan yang mematahkan arsitektur.
- **Phase 1 belum layak tanpa G-1 sampai G-6:** fitur 1.11 (data zona & medan) dan 1.8–1.9 (save, Settings) terhubung langsung ke temuan CRITICAL dan temuan mengenai penyimpanan/opsi.
- **Fase 3–6 belum layak dengan spesifikasi saat ini:** temuan HIGH F-02, F-03, F-04, F-05, F-06, F-07 dan MEDIUM F-08 sampai F-23 harus diselesaikan lebih dulu pada fase terkait. Ini konsisten dengan aturan "jangan memulai fase baru sebelum fase sebelumnya selesai, dan jangan menganggap fase selesai hanya karena UI terlihat".
- **Kelayakan roadmap:** 27–34 minggu adalah estimasi optimistis; tambahkan buffer untuk pipeline data, kalibrasi, dan perbaikan temuan audit (F-32).

### 8.4 Keputusan Akhir

**CONDITIONAL PASS** — dokumen layak masuk Phase 1 setelah syarat G-1 sampai G-6 dipenuhi (terutama penutupan F-01 dan keputusan Q-03, Q-05, Q-06, Q-15). Temuan HIGH dan MEDIUM lain tidak menghambat Phase 1, tetapi wajib ditutup sebelum fase yang terkait. Audit ini tidak mengubah dokumen mana pun. **Phase 1 tidak dimulai dalam pekerjaan ini.**
