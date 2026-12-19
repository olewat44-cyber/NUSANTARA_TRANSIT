# NUSANTARA TRANSIT — PHASE 0 CORRECTION REPORT

| Item | Nilai |
|---|---|
| Tanggal | 18 Desember 2026 |
| Dasar | `PHASE0_INDEPENDENT_AUDIT.md` (33 temuan: 1 CRITICAL, 6 HIGH, 16 MEDIUM, 10 LOW) |
| Dokumen yang dikoreksi | `GAME_DESIGN_DOCUMENT.md`, `TECHNICAL_DESIGN.md`, `GAME_BALANCING.md`, `DEVELOPMENT_ROADMAP.md`, `SYSTEM_DEPENDENCIES.md`, `OPEN_QUESTIONS.md` |
| File baru | `PHASE0_CORRECTION_REPORT.md` (laporan ini) |
| Tidak dibuat | source code, prototype, build, benchmark, instalasi dependency, commit/push |
| Status akhir | **READY FOR INDEPENDENT RE-AUDIT** |

---

## 1. Ringkasan Perubahan

Semua 33 temuan audit sudah ditangani. Hasil: **28 temuan DITUTUP**, **2 temuan DITUTUP dengan parameter [PROPOSED] + OPEN QUESTION** (F-16, F-21), dan **3 temuan DIJADWALKAN sebagai OPEN QUESTION sebelum fase terkait** (F-08, F-09, F-10; ketiganya MEDIUM untuk sistem Phase 3/4/6, bukan penghambat Phase 1).

Perubahan utama:

1. **Keputusan pemilik diterapkan.** Q-03 (wilayah awal Jabodetabek), Q-05 (OSM dengan atribusi dan kepatuhan lisensi; lisensi tiap sumber tambahan dicatat terpisah), Q-06 (format data terstruktur, modular, dapat diperbarui), Q-15 (Chrome dan Edge modern, fallback 2D untuk perangkat lemah) ditandai DISETUJUI di `OPEN_QUESTIONS.md` dan dipindahkan ke GDD, TD, ROAD, DEP. Q-01 (propulsi KAJJ) dipindah dari penghambat Phase 1 menjadi **prasyarat sebelum Phase 3**.
2. **F-01 (CRITICAL) ditutup dengan sumber dan lisensi yang diverifikasi.** Populasi memakai **GHS-POP R2023A (European Commission JRC, CC BY 4.0)**; elevasi memakai **Copernicus DEM GLO-30 Public** dengan notis wajib © DLR/Airbus, cadangan **SRTM 1 arc-second/NASADEM (NASA, CC0)**. Lisensi, cakupan, format, atribusi, dan batas penggunaan dicatat per sumber di GDD §2.1, TD §12.1, DEP §9, ROAD 1.11, BAL §6.1.
3. **Enam temuan HIGH ditutup.** F-02 (aturan tiga aspek sinyal), F-03 (biaya perawatan depo tunggal), F-04 (aturan slot depo + contoh acuan memakai 1 depo besar), F-05 (rumus kapasitas lintas stasiun ×3600 + contoh), F-06 (satu perilaku KRL saat LAA padam di tiga dokumen), F-07 (kontrak layanan menjadi WAJIB).
4. **Angka ekonomi dihitung ulang.** Perubahan F-04 (depo kecil ×2 → depo besar ×1) mengubah belanja acuan Rp125,01 T → **Rp126,01 T**, biaya tetap Rp129,52 M → **Rp130,52 M**, laba per beban, titik impas 63,4% → **63,8%**, dan contoh Easy/Hard menjadi **Rp99,01 T / Rp159,31 T**. Semua angka turunan diselaraskan (rincian §4).
5. **Rujukan salah, kalimat draf, tick penutupan bulan, akhir pekan, batas musim, opsi Sandbox/Settings, lokasi preferensi, dan pemilik checksum** ditetapkan (F-13, F-14, F-19, F-24, F-27, F-30).
6. **OPEN_QUESTIONS diperluas** dengan Q-29–Q-34 untuk keputusan desain yang tidak boleh dikarang (penugasan trip, model permintaan, persilangan single track, KRL lintas wilayah, kalibrasi mogok, keterjangkauan KAJJ).

---

## 2. Status Seluruh Temuan F-01 sampai F-33

| ID | Kategori | Status | Ringkasan koreksi |
|---|---|---|---|
| F-01 | CRITICAL | **DITUTUP** | Sumber populasi (GHS-POP R2023A, CC BY 4.0) dan elevasi (Copernicus DEM GLO-30 Public; cadangan SRTM NASA CC0) ditetapkan dengan cakupan, format, lisensi, atribusi, batas pakai, dan `sources.json`. Ketersediaan tile dicek saat build Phase 1. |
| F-02 | HIGH | **DITUTUP** | Aturan aspek sinyal 3 warna (B1/B2) ditetapkan di GDD §10.3 dan TD §7.4. Klausul "sinyal keluar menjadi kuning karena blok berikutnya terpesan" dihapus. |
| F-03 | HIGH | **DITUTUP** | Perawatan depo tidak lagi berbiaya per siklus; biaya tercakup tarif perawatan bulanan (BAL §5.3, TD §7.6). |
| F-04 | HIGH | **DITUTUP** | Aturan slot depo ditetapkan (semua rangkaian memiliki 1 slot; pembelian ditolak bila slot kurang) di GDD §11.1, BAL §3.5, TD §7.6. Contoh acuan memakai 1 depo besar (18 slot, Rp5,00 T). |
| F-05 | HIGH | **DITUTUP** | Rumus menjadi `jalur × 3600 / (dwell + waktu keluar-masuk)` dengan satuan detik, waktu keluar-masuk 60–120 detik (default 90), contoh 68,6 kereta/jam (GDD §9.4, TD §7.3, BAL §3.4). |
| F-06 | HIGH | **DITUTUP** | Satu perilaku di GDD §8.4, §8.6, dan TD §7.2: KRL belum masuk tidak diberi rute; KRL di dalam segmen berhenti di tempat sampai daya pulih; blok tetap dimiliki rutenya. |
| F-07 | HIGH | **DITUTUP** | Kontrak layanan menjadi WAJIB di GDD §20.1 (P0), ROAD 5.8, ROAD 7.8, ROAD 7.3 kriteria 9, T5.9; OQ Q-17 diperbarui. |
| F-08 | MEDIUM | **DIJADWALKAN** | OPEN QUESTION **Q-30** (sebelum Phase 6): bobot tujuan, fungsi jarak, kalibrasi total perjalanan. Jumlah faktor permintaan diselaraskan menjadi 9 (F-26). |
| F-09 | MEDIUM | **DIJADWALKAN** | OPEN QUESTION **Q-29** (sebelum Phase 4): penugasan rangkaian ke trip, layover minimum 10 menit, kembali ke depo. |
| F-10 | MEDIUM | **DIJADWALKAN** | OPEN QUESTION **Q-31** (sebelum Phase 3): token blok single track, persilangan di stasiun/jalur simpan, prioritas layanan. |
| F-11 | MEDIUM | **DITUTUP** | Antrean disatukan: per stasiun per stasiun tujuan (GDD §13.1, TD §7.7). Batas "8 kelompok" dihapus. |
| F-12 | MEDIUM | **DITUTUP** | Aturan penumpang pindah ditambahkan di GDD §13.4 dan TD §7.7 (antrean stasiun pindah, kapasitas peron, ½ headway, tiket sekali, boarding dihitung untuk iklan/sewa). |
| F-13 | MEDIUM | **DITUTUP** | Tiga rujukan salah diperbaiki: GDD §5.2 → BAL §6.4; GDD §6.4 → BAL §7.1; BAL §4 → §8.2. |
| F-14 | MEDIUM | **DITUTUP** | Penutupan bulan: tepat sekali saat `totalTick % 432.000 == 0` dan `totalTick > 0` (00:00 Hari 1 setelah Hari 30). Ditulis di GDD §3.4, TD §7.8, ROAD 1.7/7.3/T5.1. |
| F-15 | MEDIUM | **DITUTUP** | Faktor waktu jenis konstruksi (sebidang 1,00; timbunan 1,10; jembatan 1,60; layang 1,80; terowongan 2,20) dan faktor waktu LAA (1,00/1,30/1,50) masuk GDD §7.3–7.4, §8.2, BAL §3.1, §3.3, TD §7.1. |
| F-16 | MEDIUM | **DITUTUP + Q-34** | Keterjangkauan memakai tarif rata-rata tertimbang penumpang KRL; KAJJ dikecualikan; wilayah tanpa KRL memakai nilai netral 60 [PROPOSED — Q-34] (BAL §6.4). |
| F-17 | MEDIUM | **DITUTUP** | Sensor disatukan menjadi "Sensor (rel/LAA) Rp0,25 T per segmen" (GDD §8.3, §8.6; BAL §3.3, §3.6). Harga Rp0,15 T per 5 km dihapus. |
| F-18 | MEDIUM | **DITUTUP** | Pemetaan radius → `speedLimitKmh` ditetapkan (R ≥ 500 m → 120; 300–500 → 100; 150–300 → 60 km/jam) di GDD §7.6 dan TD §7.1; data elevasi kini tersedia untuk validasi gradien (F-01). |
| F-19 | MEDIUM | **DITUTUP** | Tambah opsi Sandbox "Ekspansi wilayah gratis" dan opsi Settings "Lanjut otomatis setelah tab aktif" (default OFF) di GDD §4.2 dan §18.2; OQ Q-13 diperbarui. |
| F-20 | MEDIUM | **DITUTUP** | TD §8.3 memakai pola resmi MapLibre (`m = matrix`, `l = rotasiX(-π/2)·skala(1,1,-1)`, `camera.projectionMatrix = m·l`, `MercatorCoordinate.fromLngLat`, `meterInMercatorCoordinateUnits`). Picking di §8.4 memakai `map.project(lat,lon)` + radius 12 px; T-09 dan ADR-03 disesuaikan. |
| F-21 | MEDIUM | **DITUTUP + Q-33** | Rumus `lajuBulanan = (100 − relEff) × 0,005 × kmBulanan / 1.000` dengan satuan terpisah dan contoh 3,7/bulan; target kalibrasi dan uji U-09 ditambahkan (BAL §8.1, §11); koefisien dikalibrasi di Phase 4 (Q-33). |
| F-22 | MEDIUM | **DITUTUP** | TD §4.3 baru mendefinisikan Depot, Route, RouteRequest, StopTime, Trip, Service, Contract, Mitigation, ConstructionProject, Gardu, StationQueue, SpatialSensor, ActiveEvent, Ledger. |
| F-23 | MEDIUM | **DITUTUP** | Anggaran performa: tick rata-rata ≤ 2,5 ms (tick dasar ≤ 2 ms; tick penumpang ≤ 5 ms per menit permainan), p95 ≤ 8 ms. Diselaraskan di TD §10.1, T-02, BAL U-07, ROAD T3.7/T4.5/T6.7/T7.5/7.3/8.3/9.3. |
| F-24 | LOW | **DITUTUP** | Semua kalimat tanya-jawab di GDD §7.6, §9.1, §10.2, §14.1, §18.1 diganti pernyataan; aturan jalur tembus dihubungkan ke §9.2 (tanpa biaya tambahan, jalur blok tersendiri, tidak dihitung di kapasitas peron). |
| F-25 | LOW | **DITUTUP** | Angka marginal Rp8,35 M / biaya Rp2,79 M; contoh rel pas amplop 24,2 km + 2 km layang = Rp40,00 T; porsi GDD §6.2 diberi catatan pembulatan; U-05 memakai definisi rasio terhadap belanja infrastruktur koridor 18–25%. |
| F-26 | LOW | **DITUTUP** | KRL lintas wilayah ditandai OPSIONAL/PROPOSED (ROAD 7.6, 9.3; Q-16, Q-32); "12 panel" → 14 layar/panel; FR-36 9 faktor; FR-40 7 jenis; BAL §3.6 melengkapi 7 mitigasi (drainase stasiun Rp0,50 T, perkuatan struktural stasiun Rp0,60 T). |
| F-27 | LOW | **DITUTUP** | Preferensi UI di IndexedDB `settings`; `localStorage` hanya `sessionActive`. Checksum dihitung main thread dari JSON tak terkompresi (TD §5.2, §9.2; GDD §16.1). |
| F-28 | LOW | **DITUTUP** | GDD §11.2 menambah baris "Kondisi teknis awal" (70/100/100) dan §11.3 menulis reliability efektif awal KRL-BJ 62,9%. |
| F-29 | LOW | **DITUTUP** | SYS-06 satu-satunya pembentuk/pemilik blok; SYS-03 tidak membentuk blok; `blocksFwd/blocksBwd` ditandai cache turunan SYS-06; catatan kaki matriks SYS-02 diperbaiki menjadi permintaan muat dari SYS-12. |
| F-30 | LOW | **DITUTUP** | Akhir pekan = Hari 6, 7, 13, 14, 20, 21, 27, 28 (`hari mod 7 ∈ {6,0}`), Hari 29–30 hari kerja; musim hujan = bulan ≥ 11 atau ≤ 3. Ditulis di GDD §3.1, §14.1, TD §7.7. |
| F-31 | LOW | **DITUTUP** | "Rob" dihapus dari GDD §14.1 dan BAL §10 (R3); gangguan stasiun mendapat baris di BAL §8.1 (0,02/stasiun kondisi < 50%) dan §8.2 (2–8 jam, Rp0,05–0,20 T, −2 poin, dwell +20%), GDD §14.1, ROAD 6.7. |
| F-32 | LOW | **DITUTUP** | ROAD §1.3 menambah buffer 20% dan cakupan pekerjaan; Playwright wajib (TD §2.1, §11, ADR-08, ROAD T7.7, 9.3, 9.4); ROAD 5.2 mencatat kereta uji (test double) untuk kontrak Phase 3. |
| F-33 | LOW | **DITUTUP** | OPEN_QUESTIONS: Q-03/05/06/15 DISETUJUI, Q-01 prasyarat Phase 3, Q-13/Q-17 diperbarui, Q-29–Q-34 ditambahkan, ringkasan dan catatan konsistensi diperbarui. |

Ringkasan jumlah: DITUTUP 28 (F-01–F-07, F-11–F-15, F-17–F-20, F-22–F-32), DITUTUP + Q 2 (F-16, F-21), DIJADWALKAN 3 (F-08, F-09, F-10).

---

## 3. File dan Bagian yang Diubah untuk Setiap Temuan

| Temuan | File | Bagian (bukti perubahan) |
|---|---|---|
| F-01 | GDD | §2.1 tabel 4 sumber + aturan penggunaan data; §13.2 catatan sumber; header Platform; §2.2 tabel lisensi |
| F-01 | TD | §2.1 baris "Data peta"; §3.1 komentar `workers-build`; §8.1 kalimat sumber; §12.1 tabel sumber + langkah build 1–7 + atribusi + `sources.json`; §15 catatan verifikasi; T-10 |
| F-01 | BAL | §6.1 baris "Populasi zona" |
| F-01 | ROAD | 1.11 (sumber dan format data), 3.2 (prasyarat data), 3.5 (2 risiko data baru) |
| F-01 | DEP | §9 tiga baris sumber data + `sources.json`; SYS-02 input |
| F-01 | OQ | Q-05 (status DISETUJUI + catatan kepatuhan + sumber tambahan) |
| F-02 | GDD | §10.2 baris Signal aspect; §10.3 invarian 4, alur langkah 3, blok baru "Aturan aspek sinyal" |
| F-02 | TD | §7.4 butir "Sinyal" |
| F-02 | ROAD | 5.3 kriteria 4 |
| F-03 | BAL | §5.3 baris "Perawatan di depo" + catatan siklus ±3 bulan |
| F-03 | TD | §7.6 butir `techCondition` |
| F-04 | GDD | §11.1 butir "Slot depo"; §11.2 baris "Kondisi teknis awal" |
| F-04 | BAL | §3.5 butir slot depo; §7.3 baris Depo, Total, Kas, catatan; §7.4 tabel |
| F-04 | TD | §7.6 validasi `totalTrainsets ≤ totalDepotSlots`; §4.3 `Depot` |
| F-04 | ROAD | 6.3 kriteria 3 |
| F-05 | GDD | §9.4 butir kapasitas lintas + contoh |
| F-05 | TD | §7.3 butir Dwell |
| F-05 | BAL | §3.4 baris waktu keluar-masuk jalur |
| F-06 | GDD | §8.4(3), §8.6 butir 2 |
| F-06 | TD | §7.2 butir Gangguan |
| F-07 | GDD | §20.1 P0 (tambah kontrak layanan), P1 (hapus kontrak layanan) |
| F-07 | ROAD | 5.8 WAJIB, 7.3 kriteria 9, T5.9, 7.8 WAJIB |
| F-07 | OQ | Q-17 |
| F-08 | OQ | Q-30 (baru); GDD §21 FR-36 (9 faktor) |
| F-09 | OQ | Q-29 (baru) |
| F-10 | OQ | Q-31 (baru) |
| F-11 | GDD | §13.1 butir data penumpang |
| F-11 | TD | §7.7 butir Antrean |
| F-12 | GDD | §13.4 langkah 4 |
| F-12 | TD | §7.7 butir Antrean |
| F-13 | GDD | §5.2 dan §6.4 |
| F-13 | BAL | §4 rujukan ke §8.2 |
| F-14 | GDD | §3.4 butir Bulan permainan |
| F-14 | TD | §7.8 butir Penutupan bulan |
| F-14 | ROAD | 1.7, 7.3 kriteria 2, T5.1 |
| F-15 | GDD | §7.3 butir 6; §7.4 aturan tambahan; §8.2 butir 4 |
| F-15 | BAL | §3.1 tabel faktor waktu + rumus; §3.3 baris kecepatan LAA |
| F-15 | TD | §7.1 butir Biaya |
| F-16 | BAL | §6.4 butir Keterjangkauan |
| F-16 | OQ | Q-34 (baru) |
| F-17 | GDD | §8.3 baris Sensor; §8.6 butir 3 |
| F-17 | BAL | §3.3 baris Sensor; §3.6 baris Sensor |
| F-17 | ROAD | 3.3 |
| F-18 | GDD | §7.6 aturan 1 |
| F-18 | TD | §7.1 butir Batas kecepatan |
| F-19 | GDD | §4.2 dua baris opsi baru; §18.2 baris Settings |
| F-19 | OQ | Q-13 |
| F-20 | TD | §8.3 `render(gl, matrix)`, §8.4 butir klik, T-09, ADR-03 (tidak berubah rumusan, alasan tetap) |
| F-21 | BAL | §8.1 baris Kereta mogok, catatan kalibrasi, U-09 |
| F-21 | OQ | Q-33 (baru) |
| F-22 | TD | §4.3 Tipe Pendukung (baru) |
| F-23 | TD | §10.1 baris tick, T-02 |
| F-23 | BAL | U-07 |
| F-23 | ROAD | T3.7, T4.5, T6.7, 7.3, 8.3(5), 9.3(5), T7.5 |
| F-24 | GDD | §7.6 Snap, §9.1 Jenis, §10.2 Signal aspect, §14.1 profil risiko, §18.1 butir label estimasi; §7.5 kalimat "tidak ada penutupan total" diselaraskan |
| F-25 | BAL | §7.3 catatan rel; §7.5 butir marginal |
| F-25 | GDD | §6.2 catatan pembulatan |
| F-25 | BAL | U-05 definisi rasio |
| F-26 | GDD | §20.1 P1; §21 FR-36, FR-40; §17 baris React; §9.2 jalur tembus |
| F-26 | ROAD | 7.6, 9.3(4), 6.9, 6.7 |
| F-26 | BAL | §3.6 dua baris mitigasi baru |
| F-26 | OQ | Q-32 (baru) |
| F-27 | GDD | §16.1 |
| F-27 | TD | §5.2 baris `saveData`, §9.2 langkah 2 |
| F-27 | DEP | §9 baris IndexedDB (diperiksa; tidak perlu ubah karena sudah konsisten) |
| F-28 | GDD | §11.2 tabel, §11.3 butir reliability |
| F-29 | DEP | SYS-03 tanggung jawab, catatan kaki matriks |
| F-29 | TD | §4.1 komentar `blocksFwd/blocksBwd` |
| F-30 | GDD | §3.1 kalender, §14.1 musim |
| F-30 | TD | §7.7 butir Kalender |
| F-31 | GDD | §14.1 profil risiko, tabel kejadian (baris Gangguan stasiun), §15.1 tabel R3 |
| F-31 | BAL | §8.1 baris Gangguan stasiun, §8.2 baris Gangguan stasiun, §10 R3 |
| F-31 | ROAD | 6.7 |
| F-32 | ROAD | §1.3 total + buffer; 2.1 tabel risiko; 5.2 test double; 7.3(8); 9.3(8); T7.7; 3.5 dua risiko data |
| F-32 | TD | §2.1 baris Tes; §11 baris E2E; ADR-08; §12.2 |
| F-32 | OQ | (tidak berubah untuk F-32; lihat F-33) |
| F-33 | OQ | header, tabel ringkasan (Q-01, Q-03, Q-05, Q-06, Q-13, Q-15, Q-17, Q-29–Q-34), bagian Q-01/Q-02/Q-03/Q-05/Q-06/Q-13/Q-15/Q-17, §3, §4 |
| F-33 | GDD, TD, ROAD, BAL, DEP | semua adopsi keputusan di atas (Q-03/05/06/15, Q-01 prasyarat Phase 3) |

---

## 4. Perhitungan Ulang Angka Terdampak

Semua angka diverifikasi ulang dengan skrip hitung Node (bukan hanya manual).

### 4.1 Contoh belanja dan biaya tetap (dipicu F-04)

Alasan: aturan slot depo baru (setiap rangkaian memiliki 1 slot) membuat 2 depo kecil (12 slot) tidak cukup untuk 15 rangkaian. Contoh diganti ke **1 depo besar (18 slot, Rp5,00 T)**, masih dalam amplop Depo Rp6 T.

| Pos | Sebelum | Sesudah |
|---|---|---|
| Depo | 2 depo kecil Rp4,00 T | 1 depo besar Rp5,00 T |
| Total belanja awal | Rp125,01 T | **Rp126,01 T** (42,25 + 20,76 + 28 + 5 + 30) |
| Kas tersisa | Rp34,99 T | **Rp33,99 T** |
| Perawatan depo | Rp4,00 M | **Rp5,00 M** (5,00 T × 0,10%) |
| Subtotal biaya tetap | Rp129,52 M/bln | **Rp130,52 M/bln** (33,80 + 16,61 + 28 + 5 + 30 + 4,50 + 11,59 + 0,72 + 0,30) |

### 4.2 Tabel laba per tingkat beban (BAL §7.4)

| Beban | Pendapatan kotor | Admin 2% | Total biaya (tetap 130,52 + admin) | Laba bersih |
|---|---|---|---|---|
| 55% | Rp114,75 M | Rp2,29 M | Rp132,81 M | **−Rp18,06 M** (dulu −17,06) |
| 60% | Rp125,17 M | Rp2,50 M | Rp133,02 M | **−Rp7,85 M** (dulu −6,85) |
| 65% | Rp135,61 M | Rp2,71 M | Rp133,23 M | **+Rp2,38 M** (dulu +3,38) |
| 70% | Rp146,03 M | Rp2,92 M | Rp133,44 M | **+Rp12,59 M** (dulu +13,59) |
| 75% | Rp156,47 M | Rp3,13 M | Rp133,65 M | **+Rp22,82 M** (dulu +23,82) |

Titik impas: 60% + 5 × (7,85 / 10,23) = 60 + 3,84 = **63,84% → 63,8%** (dulu 63,4%). GDD §5.3 menyebut "sekitar 64%" sehingga tetap valid. U-01 diperbarui ke angka baru.

### 4.3 Contoh kesulitan Easy/Hard (BAL §9, dipicu F-04)

- Easy: 96,01 × 0,75 = 72,01 T; 30,00 × 0,90 = 27,00 T → **±Rp99,01 T** (dulu 98,26 T).
- Hard: 96,01 × 1,30 = 124,81 T; 30,00 × 1,15 = 34,50 T → **±Rp159,31 T** (dulu 158,01 T). Tetap melebihi modal Hard Rp140 T, sehingga catatan "Hard harus memulai lebih kecil" tetap berlaku.

### 4.4 Angka lain (independen dari F-04)

| Angka | Perhitungan | Hasil |
|---|---|---|
| Pendapatan marginal 1 KRL-BJ (beban 60%) | 24.400 × 0,6 × 30 = 439.200 pnp/bln; tiket 439.200 × 15.000 = Rp6,59 M; subsidi 439.200 × 4.000 = Rp1,76 M | **Rp8,35 M** (dulu tertulis 9,6 M karena 8 × beban) |
| Biaya marginal | 1,80 + 0,81 + 0,18 | **Rp2,79 M** (dulu 2,6 M) |
| Laba marginal sebelum admin | 8,35 − 2,79 | ±Rp5,4 M/rangkaian/bulan |
| Contoh rel pas amplop Rel | 24,2 × 1,25 + 2 × 1,25 × 3,00 × 1,30 = 30,25 + 9,75 | **Rp40,00 T** (dulu "25 km + 2 km layang") |
| Rasio LAA U-05 | 20,76 / 96,01 | **21,6%** (kriteria 18–25%) |
| Kapasitas lintas stasiun | 2 × 3600 / (45 + 60) | **68,6 kereta/jam** |
| Mogok KRL-BJ kondisi awal 70 | (100 − 62,9) × 0,005 × 20.160/1.000 | **3,7 kejadian/bulan/rangkaian** |
| Penurunan kondisi teknis | 0,4 × 20,16 + 2/12 | ±8,2 poin/bulan → siklus perawatan ±3 bulan |
| Contoh LAA BAL §3.3 | 24 × 0,60 + 2 × 0,78 + 3 × 1,20 | Rp19,56 T (tetap, tidak berubah) |
| Anggaran performa | 0,9 × 2 ms + 0,1 × 5 ms | 2,3 ms ≤ target 2,5 ms |

Catatan: contoh acuan tidak lagi memakai 15 rangkaian aktif dengan 2 depo kecil; GDD Lampiran B diberi catatan koreksi dan baris B.2 diperbarui.

---

## 5. Daftar Keputusan yang Masih Terbuka

Sudah disetujui (18 Des 2026) dan tidak lagi menghambat: Q-03, Q-05, Q-06, Q-15.

| ID | Topik | Status | Wajib diputuskan sebelum |
|---|---|---|---|
| Q-01 | Propulsi KAJJ (diesel/listrik) | PROPOSED (diesel) | **Phase 3** (prasyarat; bukan lagi Phase 1) |
| Q-02 | Tarif KRL Rp15.000 dan subsidi Rp4.000 | PROPOSED | Phase 5 (kalibrasi bot) |
| Q-16 | KRL lintas wilayah | PROPOSED (opsional) | Phase 7 |
| Q-21 | Stasiun warisan wajib/opsional | PROPOSED (wajib Phase 7) | Phase 7 |
| Q-24 | Jam operasi KAJJ dan layanan malam | PROPOSED | Phase 4 |
| Q-25 | Hari libur nasional dan lonjakan musiman | PROPOSED | Phase 6 |
| Q-29 | Aturan penugasan rangkaian ke trip dan layover (F-09) | Baru | Phase 4 |
| Q-30 | Detail kuantitatif model permintaan (F-08) | Baru | Phase 6 |
| Q-31 | Algoritma persilangan single track (F-10) | Baru | Phase 3 |
| Q-32 | KRL lintas wilayah opsional/wajib (F-26) | Baru | Phase 7 |
| Q-33 | Kalibrasi koefisien mogok dan gangguan stasiun (F-21, F-31) | Baru | Phase 4 |
| Q-34 | Keterjangkauan untuk wilayah yang hanya dilayani KAJJ (F-16) | Baru | Phase 6 |
| Q-13 | Auto-pause / lanjut otomatis | PROPOSED | — (sudah lengkap di GDD) |
| Q-17 | Kontrak layanan | Diperbarui: WAJIB | — |

Parameter [PROPOSED] lain yang tetap ada (bukan penghambat Phase 1): faktor waktu jenis konstruksi, pemetaan radius → kecepatan, ambang kelas medan (ditetapkan Phase 1, TD §12.1), waktu keluar-masuk jalur 60–120 detik.

---

## 6. Daftar Risiko yang Masih Menghalangi Phase 1

**Tidak ada temuan atau gate audit yang masih menghalangi Phase 1.** Gate G-1 sampai G-6 dari `PHASE0_INDEPENDENT_AUDIT.md` sudah tertutup:

| Gate | Status | Bukti |
|---|---|---|
| G-1 (sumber populasi/elevasi, lisensi, atribusi) | TERTUTUP | GDD §2.1, BAL §6.1, TD §12.1, DEP §9, ROAD 1.11 |
| G-2 (Q-03, Q-05, Q-06, Q-15; Q-01 ke Phase 3) | TERTUTUP | OQ header + bagian per item; GDD/TD/ROAD/DEP |
| G-3 (rujukan salah, kalimat draf) | TERTUTUP | F-13, F-24; cek rujukan otomatis 0 salah |
| G-4 (tick penutupan bulan, akhir pekan, musim) | TERTUTUP | GDD §3.1, §3.4, §14.1; TD §7.7, §7.8; ROAD 1.7, 7.3 |
| G-5 (opsi Sandbox/Settings, lokasi preferensi, checksum) | TERTUTUP | GDD §4.2, §16.1, §18.2; TD §5.2, §9.2 |
| G-6 (sumber data di ROAD Phase 1) | TERTUTUP | ROAD 1.11, 3.2, 3.5 |

Risiko residual yang harus dipantau (bukan penghalang, sudah tercatat di ROAD 3.5 dan TD §15):

1. **Ketersediaan tile Copernicus DEM GLO-30 Public dan data GHS-POP untuk wilayah target belum diuji.** Phase 0 tidak menjalankan build atau unduhan data. Mitigasi: dicek di langkah pertama build Phase 1; cadangan SRTM/NASADEM (NASA, CC0).
2. **Kepatuhan distribusi data ODbL.** Data OSM turunan tetap ODbL; tim harus menyertakan atribusi dan catatan lisensi saat distribusi. Tercatat di GDD §2.1, OQ Q-05, T-10.
3. **Keputusan pascakoreksi (Q-29–Q-34) wajib dijawab sebelum fase terkait**, terutama Q-31 (Phase 3), Q-29 dan Q-33 (Phase 4), Q-30 dan Q-34 (Phase 6).
4. **Re-audit independen belum dilakukan.** Status dokumen adalah siap untuk re-audit, bukan lulus audit.

---

## 7. Hasil Pemeriksaan Konsistensi Silang Keenam Dokumen

Pemeriksaan yang dijalankan setelah semua edit:

1. **Rujukan silang antardokumen (skrip Node):** semua rujukan berpola `GDD/TD/BAL/ROAD/DEP/OQ §x.y` dicek terhadap heading nyata. Hasil: **0 rujukan salah**, **0 rujukan tanpa subbagian persis**.
2. **Pencarian angka/teks lama (grep):** `125,01`, `129,52`, `34,99`, `63,4%`, `98,26`, `158,01`, `95,01`, `25 km sebidang`, `Rp0,15 T per 5 km`, `maks 8 kelompok`, `10 faktor permintaan`, `Mitigasi (6 jenis)`, `Playwright opsional`, `Chromium/Firefox`, `Safari 16`, `Rp0,10 T per siklus`, `Rp9,6 M`, `Rp7,56`, `Rp2,6 M`, `× 60 /` tidak ditemukan lagi, kecuali:
   - GDD Lampiran B (catatan sejarah audit internal, mis. A-02) yang diberi catatan koreksi dan diselaraskan di B.2;
   - nama wilayah R3 di BAL yang memang berisiko banjir/longsor (sudah tanpa "rob");
   - frasa "sudah diputuskan" yang disengaja di OQ, ROAD, GDD.
3. **Angka baru konsisten:** Rp126,01 T dan Rp130,52 M ada di BAL §7.3–7.4, ROAD 7.3, GDD Lampiran B; 63,8% ada di BAL §7.4, OQ Q-02, ROAD 7.3; anggaran tick 2,5 ms / 2 ms / 5 ms sama di TD §10.1, T-02, BAL U-07, ROAD T3.7/T4.5/T6.7/T7.5/7.3/8.3/9.3.
4. **Keputusan konsisten di enam dokumen:** Q-03 (Jabodetabek), Q-05 (OSM + lisensi per sumber), Q-06 (format modular), Q-15 (Chrome/Edge + fallback 2D), Q-01 (prasyarat Phase 3) disebut seragam di GDD §2.1/header, TD §2.1/§12.1/§12.2/§15, ROAD 1.11/3.2, DEP §9, OQ.
5. **Sumber data konsisten:** OpenStreetMap (ODbL), GHS-POP R2023A (CC BY 4.0, DOI 10.2905/2FF68A52-5B5B-4A22-8F40-C41DA8332CFE), Copernicus DEM GLO-30 Public (notis © DLR/Airbus), cadangan SRTM/NASADEM (NASA CC0) ditulis sama di GDD §2.1, TD §12.1, DEP §9, ROAD 1.11, BAL §6.1.
6. **Hitungan ulang (skrip Node):** capex 126,01; biaya tetap 130,52; laba −18,06 / −7,85 / +2,38 / +12,59 / +22,82; titik impas 63,84; Easy 99,01; Hard 159,31; marginal 6.588 + 1.756,8 = 8,34 ≈ 8,35 (pembulatan); biaya marginal 2,79; rasio LAA 21,6%; kapasitas lintas 68,6; mogok 3,74 ≈ 3,7; penurunan kondisi 8,23 ≈ 8,2. Semua cocok dengan angka yang ditulis.

Yang belum bisa diverifikasi: perilaku implementasi (tidak ada kode dan build sesuai aturan), ketersediaan aktual tile/data geografis (dicek di Phase 1), dan penilaian akhir atas kecukupan koreksi (menunggu re-audit independen).

---

## 8. Status Akhir

Semua syarat yang diminta sudah dikerjakan. Enam dokumen Phase 0 sudah dikoreksi, laporan ini sudah dibuat, tidak ada kode yang ditulis, dan Phase 1 tidak dimulai.

**READY FOR INDEPENDENT RE-AUDIT**
