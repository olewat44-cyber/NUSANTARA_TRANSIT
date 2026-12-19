# NUSANTARA TRANSIT — PHASE 0 FINAL CORRECTION REPORT

| Item | Nilai |
|---|---|
| Tanggal | 19 Desember 2026 |
| Dasar | `PHASE0_FINAL_INDEPENDENT_AUDIT.md` (15 temuan baru: 0 CRITICAL, 1 HIGH, 5 MEDIUM, 9 LOW) |
| Temuan yang ditangani | N-01 sampai N-06 (wajib) |
| Dokumen diubah | `GAME_DESIGN_DOCUMENT.md`, `TECHNICAL_DESIGN.md`, `GAME_BALANCING.md`, `SYSTEM_DEPENDENCIES.md` |
| Tidak diubah | `DEVELOPMENT_ROADMAP.md`, `OPEN_QUESTIONS.md`, `PHASE0_INDEPENDENT_AUDIT.md`, `PHASE0_CORRECTION_REPORT.md`, `PHASE0_FINAL_INDEPENDENT_AUDIT.md`, fitur yang sudah disepakati |
| Tidak dibuat | source code, prototype, build, benchmark, instalasi dependency, commit/push |
| Status akhir | **READY FOR FINAL RE-AUDIT** |

---

## 1. Status N-01 sampai N-06

| ID | Keparahan | Status | Ringkasan koreksi |
|---|---|---|---|
| N-01 | HIGH | **DITUTUP** | GDD §8.5: baris "Gangguan LAA" diganti sesuai aturan F-06 di §8.4(3), §8.6, dan TD §7.2. Tidak ada asumsi lokasi berhenti baru. |
| N-02 | MEDIUM | **DITUTUP** | TD §10.1: baris tick penumpang menjadi target ≤ 5 ms, ambang gagal > 10 ms; ditambah definisi pengukuran. Rata-rata tertimbang 0,9 × 2 + 0,1 × 5 = 2,3 ms ≤ 2,5 ms; p95 ≤ 8 ms. |
| N-03 | MEDIUM | **DITUTUP** | BAL §2: baris penutupan bulan memakai `totalTick % 432.000 == 0` dan `totalTick > 0`, sama dengan GDD §3.4 dan TD §7.8. |
| N-04 | MEDIUM | **DITUTUP** | BAL §4 dan tabel kedua §7.4: perawatan depo menjadi Rp5,00 M (Depo Rp5 T). Total biaya tetap Rp130,52 M sekarang benar. |
| N-05 | MEDIUM | **DITUTUP** | GDD Lampiran B: belanja Rp127,01 T → Rp126,01 T (catatan koreksi dan B.2 #3). Kas tersisa Rp33,99 T ditambahkan. |
| N-06 | MEDIUM | **DITUTUP** | Batas penyimpanan disamakan di GDD §16.1, TD §2.2, TD §9.1, DEP §9. |

---

## 2. Bagian Dokumen yang Diubah

| Temuan | File | Bagian | Perubahan |
|---|---|---|---|
| N-01 | GDD | §8.5 tabel "Dampak terhadap Operasi", baris "Gangguan LAA" | Kalimat lama "kereta listrik berhenti di stasiun/platform aman terdekat" diganti aturan §8.6. |
| N-02 | TD | §10.1 tabel target, baris "Tick penumpang" | Target ≤ 10 ms → ≤ 5 ms; ambang gagal > 25 ms → > 10 ms; definisi pengukuran ditambahkan di bawah tabel. |
| N-03 | BAL | §2 tabel konstanta waktu, baris "Penutupan bulan" | Rumusan lama diganti rumus tick dan keterangan kolom. |
| N-04 | BAL | §4 tabel OPEX baris "Perawatan depo"; §7.4 tabel ringkas kedua baris "Perawatan depo" | Rp4 T/Rp4,00 M → Rp5 T/Rp5,00 M. |
| N-05 | GDD | Lampiran B catatan koreksi; B.2 baris #3 | 127,01 T → 126,01 T (2 tempat); kas tersisa 33,99 T ditambahkan. |
| N-06 | GDD | §16.1 paragraf pertama | Kebijakan `localStorage` vs IndexedDB dilengkapi. |
| N-06 | TD | §2.2 baris "Apakah IndexedDB cukup?"; §9.1 aturan batas penyimpanan; §9.1 tabel `settings` | Tiga kategori penyimpanan ditulis jelas; `auto-resume` ditambahkan ke daftar preferensi `settings`. |
| N-06 | DEP | §9 baris "IndexedDB (`idb`)" | Catatan `localStorage` disamakan. |

---

## 3. Nilai Sebelum dan Sesudah

### N-01 — GDD §8.5

- **Sebelum:** "Gangguan LAA | Segmen terdampak tidak dapat dilewati KRL; kereta listrik berhenti di stasiun/platform aman terdekat, KAJJ tetap lewat dengan hati-hati"
- **Sesudah:** "Gangguan LAA | Segmen terdampak tidak dapat dilewati KRL. KRL yang belum memasuki segmen berhenti di blok/stasiun sebelumnya; KRL yang sudah berada di dalam segmen berhenti di tempat sampai daya pulih (blok tetap dimiliki rutenya). KAJJ tetap lewat dengan batas kecepatan 40 km/jam (lihat §8.6)"
- **Kesesuaian:** sama dengan GDD §8.4(3), GDD §8.6, TD §7.2. Tidak ada asumsi baru.

### N-02 — TD §10.1

| Baris | Sebelum | Sesudah |
|---|---|---|
| Tick penumpang | "≤ 10 ms \| > 25 ms" | "Tick penumpang (1 dari 10 tick; 1 menit permainan) \| ≤ 5 ms \| > 10 ms" |
| Definisi pengukuran | Tidak ada | "9 tick dasar (≤ 2 ms) + 1 tick penumpang (≤ 5 ms); rata-rata tertimbang 0,9 × 2 + 0,1 × 5 = 2,3 ms ≤ 2,5 ms; p95 ≤ 8 ms; skenario acuan 200 rangkaian, 300 segmen, 1.200 zona" |

- Baris utama tetap: rata-rata ≤ 2,5 ms, tick dasar ≤ 2 ms, tick penumpang ≤ 5 ms per menit permainan, p95 ≤ 8 ms.
- Tidak ada baris lain di §10.1 yang memakai ≤ 10 ms untuk tick penumpang. "≤ 10 ms" yang tersisa hanya untuk serialisasi snapshot (bukan tick).

### N-03 — BAL §2

- **Sebelum:** "Penutupan bulan | Tick pertama Hari 30 → Hari 1 bulan berikutnya"
- **Sesudah:** "Penutupan bulan | Tepat sekali saat `totalTick % 432.000 == 0` dan `totalTick > 0` (00:00 Hari 1 bulan berikutnya setelah Hari 30 selesai); 1 bulan = 30 × 14.400 = 432.000 tick | Sama dengan GDD §3.4 dan TD §7.8"

### N-04 — BAL §4 dan §7.4

| Lokasi | Sebelum | Sesudah |
|---|---|---|
| BAL §4 baris Perawatan depo | "Depo Rp4 T → Rp4,0 M/bulan" | "Depo Rp5 T (1 depo besar) → Rp5,0 M/bulan" |
| BAL §7.4 tabel ringkas kedua | "Perawatan depo Rp4,00 M" | "Perawatan depo Rp5,00 M" |

- Angka Rp5 T/Rp5,0 M adalah angka yang sudah diverifikasi di BAL §7.3 dan §7.4 tabel utama (1 depo besar Rp5,00 T × 0,10% = Rp5,00 M). Tidak ada angka desain lain yang diubah.

### N-05 — GDD Lampiran B

| Lokasi | Sebelum | Sesudah |
|---|---|---|
| Catatan koreksi Lampiran B | "belanja Rp127,01 T; biaya tetap Rp130,52 M; titik impas 63,8%" | "belanja Rp126,01 T; kas tersisa Rp33,99 T; biaya tetap Rp130,52 M; titik impas 63,8%" |
| B.2 #3 | "contoh belanja 42,25+20,76+28+5+30 = 127,01 T" | "contoh belanja 42,25+20,76+28+5+30 = 126,01 T; kas tersisa 160,00 − 126,01 = 33,99 T" |

### N-06 — Kebijakan penyimpanan

| Lokasi | Sebelum | Sesudah |
|---|---|---|
| GDD §16.1 | "`localStorage` hanya untuk penanda sesi `sessionActive`" | "`localStorage` hanya untuk penanda sesi `sessionActive` dan, bila IndexedDB tidak tersedia atau gagal, salinan cadangan ringan preferensi UI non-kritis (≤ 4 KB, tanpa state atau save). State simulasi dan save game tidak pernah disimpan di `localStorage`." |
| TD §2.2 | "`localStorage` hanya untuk preferensi kecil" | Save di IndexedDB (`saves`, `settings`, `meta`); `localStorage` hanya `sessionActive` + fallback preferensi UI ringan ≤ 4 KB; state dan save tidak di `localStorage`. |
| TD §9.1 | "`localStorage` hanya dipakai untuk penanda `sessionActive` ... dan preferensi ringan bila IndexedDB gagal" | Tiga aturan: IndexedDB wajib untuk state/save/settings/meta; `localStorage` boleh untuk `sessionActive` + fallback preferensi UI non-kritis kunci `nt.uiPrefsFallback` ≤ 4 KB; dilarang untuk state, save, antrean/statistik, data peta, data > 4 KB, data sensitif/kredensial. v1.0 tidak menyimpan data sensitif. |
| TD §9.1 tabel `settings` | daftar tanpa `auto-resume` | daftar memuat `auto-resume` agar sama dengan GDD §4.2/§18.2 |
| DEP §9 | "`localStorage` hanya untuk penanda & preferensi" | Save game, preferensi UI (`settings`), metadata di IndexedDB; `localStorage` hanya `sessionActive` + fallback preferensi UI ringan ≤ 4 KB (`nt.uiPrefsFallback`); state, save, dan data besar tidak di `localStorage`. |

Tidak ada pemakaian `localStorage` untuk state simulasi atau save game. `localStorage` tidak dihapus karena tetap dipakai untuk penanda sesi dan fallback preferensi kecil.

---

## 4. Perhitungan Ulang Angka Ekonomi

Dihitung ulang dengan Node setelah koreksi.

| Angka | Perhitungan | Hasil | Status |
|---|---|---|---|
| Belanja acuan | 42,25 + 20,76 + 28 + 5 + 30 | **126,01 T** | Cocok BAL §7.3, ROAD 7.3, GDD Lampiran B |
| Kas tersisa | 160,00 − 126,01 | **33,99 T** | Cocok BAL §7.3, GDD Lampiran B |
| Biaya tetap | 33,80 + 16,61 + 28 + 5 + 30 + 4,50 + 11,59 + 0,72 + 0,30 | **130,52 M** | Cocok; BAL §4 dan §7.4 tabel kedua kini Rp5,00 M |
| Laba 55% | 114,75 − 2,30 − 130,52 | −18,07 M (tabel −18,06 karena admin 2,295 dibulatkan 2,29) | Cocok dalam pembulatan |
| Laba 60% | 125,17 − 2,50 − 130,52 | **−7,85 M** | Cocok |
| Laba 65% | 135,61 − 2,71 − 130,52 | **+2,38 M** | Cocok |
| Laba 70% | 146,03 − 2,92 − 130,52 | **+12,59 M** | Cocok |
| Laba 75% | 156,47 − 3,13 − 130,52 | **+22,82 M** | Cocok |
| Titik impas | interpolasi 60% + 5 × 7,85/10,23 | **63,84% → 63,8%** | Cocok; tidak berubah |
| Easy / Hard | 96,01 × 0,75 + 30 × 0,90; 96,01 × 1,30 + 30 × 1,15 | **99,01 T / 159,31 T** | Cocok; tidak berubah |
| Rata-rata tick | 0,9 × 2 + 0,1 × 5 | **2,3 ms ≤ 2,5 ms** | Cocok |
| p95 | 90% tick ≤ 2 ms, 10% tick ≤ 5 ms | **p95 ≤ 5 ms ≤ 8 ms** | Konsisten |

Tidak ada total lain yang terdampak N-04 karena satu-satunya baris yang salah adalah perawatan depo (Rp4,00 M → Rp5,00 M), dan subtotal serta tabel laba sudah memakai Rp5,00 M/Rp130,52 M.

---

## 5. Pemeriksaan Konsistensi Silang

1. **Rujukan `§` (skrip Node):** semua rujukan berawalan `GDD/TD/BAL/ROAD/DEP/OQ §x.y` diperiksa terhadap heading nyata. Hasil: **0 rujukan salah**.
2. **Pencarian teks/angka lama** pada enam dokumen desain (tanpa berkas audit/laporan): `127,01`, `Rp4,00 M`, `Depo Rp4 T`, `aman terdekat`, `Tick pertama Hari 30`, `> 25 ms`, `penanda & preferensi`, `preferensi kecil`, `preferensi ringan` → **0 kecocokan**.
3. **Teks lama hanya ada di berkas audit/laporan sebelumnya** (`PHASE0_INDEPENDENT_AUDIT.md`, `PHASE0_CORRECTION_REPORT.md`, `PHASE0_FINAL_INDEPENDENT_AUDIT.md`). Berkas itu tidak diubah.
4. **Penyimpanan:** semua penyebutan `localStorage` di enam dokumen desain sekarang satu kebijakan: GDD §16.1, TD §2.2, TD §9.1, DEP §9. TD §9.2 (checksum main thread) tidak berubah dan tetap konsisten.
5. **Kalender:** BAL §2, GDD §3.4, TD §7.8, ROAD 1.7 memakai aturan yang sama (`totalTick % 432.000 == 0` dan `totalTick > 0`).
6. **LAA padam:** GDD §8.4(3), §8.5, §8.6, TD §7.2 memakai perilaku yang sama.
7. **Performa:** TD §10.1, T-02, BAL U-07, ROAD T3.7/T4.5/T6.7/T7.5/7.3/8.3(5)/9.3(5) memakai ≤ 2,5 ms rata-rata, ≤ 2 ms dasar, ≤ 5 ms penumpang, p95 ≤ 8 ms.
8. **Ekonomi:** BAL §3.5, §7.3, §7.4, §9, ROAD 7.3, GDD Lampiran B memakai Rp5 T depo, Rp126,01 T belanja, Rp130,52 M biaya tetap, 63,8% titik impas.
9. **Dokumen tidak berubah:** ROAD, OQ, dan dua laporan audit sebelumnya tidak disentuh.

---

## 6. Temuan yang Masih Terbuka

Temuan wajib N-01 sampai N-06 sudah ditutup. Yang masih terbuka adalah temuan LOW dari `PHASE0_FINAL_INDEPENDENT_AUDIT.md` (tidak termasuk lingkup koreksi ini) dan risiko yang memang belum dapat ditutup di Phase 0:

| Item | Status | Catatan |
|---|---|---|
| N-07 (LOW, ROAD 6.5 picking "Raycast/bbox layar") | Terbuka | Sebelum Phase 4. |
| N-08 (LOW, DEP SYS-06 Input "blocks (SYS-03)") | Terbuka | Sebelum Phase 3. |
| N-09 (LOW, Q-16/Q-32 duplikat) | Terbuka | Sebelum Phase 7. |
| N-10 (LOW, GDD §11.4/TD §7.5 siding di luar jam operasi) | Terbuka | Sebelum Phase 2/4. |
| N-11 (LOW, BAL §3.1 rumus baris tanpa faktor waktu jenis) | Terbuka | Sebelum Phase 2. |
| N-12 (LOW, OQ Q-29–Q-34 tanpa rincian §2) | Terbuka | Sebelum Phase 3–6. |
| N-13 (LOW, target U-09 gangguan stasiun per wilayah vs per stasiun) | Terbuka | Sebelum Phase 4. |
| N-14 (LOW, GDD §14.1/BAL §8.2 "KRL berhenti di segmen") | Terbuka | Sebelum Phase 3. |
| N-15 (LOW, label laba marginal "sebelum admin" di BAL §7.5) | Terbuka | Bukan angka desain; perbaikan teks. |
| Ketersediaan tile Copernicus DEM GLO-30 Public dan GHS-POP untuk Jabodetabek | Belum diuji | Wajib diverifikasi di build data Phase 1 (ROAD 3.2, 3.5). Data belum boleh disebut siap pakai. |
| Q-01 (Phase 3), Q-29/Q-33 (Phase 4), Q-30/Q-34 (Phase 6), Q-16/Q-32 (Phase 7) | Terbuka | Sesuai fase masing-masing di OQ. |

---

## 7. Konfirmasi Tidak Ada Kode atau Build

- Tidak ada source code, prototype, dependency, build, atau benchmark yang dibuat atau dijalankan.
- Tidak ada commit atau push GitHub.
- Hanya dokumen Markdown yang diubah dan laporan ini yang dibuat.
- Phase 1 tidak dimulai.

---

## 8. Status Akhir

**READY FOR FINAL RE-AUDIT**
