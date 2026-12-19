# NUSANTARA TRANSIT — DEVELOPMENT ROADMAP (v1.0)

Tahapan pengembangan, ketergantungan, kriteria selesai, rencana uji, dan risiko teknis.

| Item | Nilai |
|---|---|
| Versi | 1.0 (FINAL) — 18 Desember 2026 |
| Status saat ini | **Phase 0 (perencanaan) selesai setelah dokumen disetujui. Phase 1 BELUM dimulai.** |
| Acuan | `GAME_DESIGN_DOCUMENT.md` (GDD), `TECHNICAL_DESIGN.md` (TD), `GAME_BALANCING.md` (BAL), `SYSTEM_DEPENDENCIES.md` (DEP) |
| Label | `[WAJIB]`, `[OPSIONAL]`, `[FUTURE]`, `[PROPOSED]` |
| Estimasi durasi | Indikatif `[PROPOSED]`, bukan komitmen jadwal. Satu "minggu" = 1 minggu kerja satu pengembang penuh waktu. |

---

## 1. Aturan Umum Roadmap

### 1.1 Definisi Selesai (Definition of Done) untuk Setiap Fase

Sebuah fase **tidak selesai** hanya karena UI sudah terlihat. Fase selesai bila semua poin berikut benar:

1. **Fitur berjalan di engine**: aturan simulasi diimplementasikan di `engine`, bukan hanya di tampilan.
2. **Angka dari `balance.ts`**: tidak ada konstanta biaya/rasio yang ditulis di tempat lain; nilai cocok dengan `GAME_BALANCING.md`.
3. **Uji lulus**: uji unit untuk logika baru lulus; bila fase menyentuh sinyal, ekonomi, atau penyimpanan, uji properti/skenario yang ditetapkan di bawah lulus.
4. **Determinisme terjaga**: dua run dengan seed dan perintah sama menghasilkan state sama (hash state akhir sama).
5. **Kriteria selesai khusus fase** (bagian per fase) terpenuhi dan dapat ditunjukkan dengan hasil uji, bukan tangkapan layar.
6. **Save/load**: data baru ikut tersimpan dan dimuat; `schemaVersion` naik bila struktur berubah, dengan fungsi migrasi.
7. **Tidak ada regresi**: uji fase-fase sebelumnya tetap lulus.
8. **Dokumentasi diperbarui**: bila ada keputusan yang berubah, `OPEN_QUESTIONS.md` dan dokumen terkait diperbarui (tidak boleh diam-diam menyimpang).
9. **Kinerja**: benchmark fase tidak melewati ambang TD §10.1.
10. **Kode terpisah sesuai aturan impor** TD §3 (engine tanpa DOM/React/MapLibre/Three).

### 1.2 Gerbang Antar-Fase

- Fase N+1 hanya boleh dimulai bila fase N dinyatakan selesai oleh peninjau (pemilik proyek atau penanggung jawab teknis).
- Fitur `[FUTURE]` tidak boleh dikerjakan sebelum Phase 7 selesai.
- Fitur `[OPSIONAL]` boleh ditunda ke fase berikutnya hanya bila tercatat di daftar risiko atau `OPEN_QUESTIONS.md`; penundaan tidak boleh membuat fitur `[WAJIB]` gagal.

### 1.3 Ringkasan Fase

| Fase | Nama | Estimasi `[PROPOSED]` | Prasyarat |
|---|---|---|---|
| 0 | Game Design & Technical Planning | selesai | — |
| 1 | Map Engine | 3–4 minggu | Fase 0 disetujui |
| 2 | Railway Infrastructure | 4–5 minggu | Fase 1 |
| 3 | Electrification & Signaling | 5–6 minggu | Fase 2 |
| 4 | Train Simulation | 4–5 minggu | Fase 3 |
| 5 | Economy & Management | 3–4 minggu | Fase 4 |
| 6 | Passenger Simulation & Events | 5–6 minggu | Fase 4, 5 |
| 7 | Regional Expansion | 3–4 minggu | Fase 6 |

Total indikatif: 27–34 minggu kerja untuk pekerjaan pengembangan, ditambah buffer 20% (±33–41 minggu) [F-32]. Estimasi ini sudah mencakup pipeline data (Phase 1–2), kalibrasi bot 30 tahun (Phase 5–6), uji statistik bencana (Phase 6), perbaikan audit Phase 0, dan E2E Playwright wajib. Angka ini untuk perencanaan saja.

---

## 2. Phase 0 — Game Design & Technical Planning

**Status:** koreksi pasca-audit selesai dan tercatat di `PHASE0_CORRECTION_REPORT.md`; menunggu re-audit independen. **Tidak ada kode.**

| Item | Isi |
|---|---|
| **Tujuan** | Menetapkan desain final v1.0, arsitektur, angka keseimbangan, dependensi, roadmap, dan daftar pertanyaan terbuka. |
| **Keluaran** | `GAME_DESIGN_DOCUMENT.md`, `TECHNICAL_DESIGN.md`, `GAME_BALANCING.md`, `DEVELOPMENT_ROADMAP.md`, `SYSTEM_DEPENDENCIES.md`, `OPEN_QUESTIONS.md`; laporan audit konsistensi (GDD Lampiran B), `PHASE0_INDEPENDENT_AUDIT.md`, `PHASE0_CORRECTION_REPORT.md`. |
| **Ketergantungan** | Tidak ada. |
| **Kriteria selesai** | 1) Semua kebutuhan wajib GDD §21 (FR-01–FR-48) terdefinisi. 2) Angka BAL konsisten dengan GDD. 3) Audit konsistensi lulus (tidak ada konflik tak tercatat). 4) Daftar pertanyaan terbuka berisi rekomendasi. 5) Tumpukan teknologi dievaluasi (TD §2). 6) Pemilik proyek menyetujui atau memberi keputusan atas `OPEN_QUESTIONS.md`. |
| **Rencana uji** | Tinjauan dokumen silang: periksa setiap rujukan bagian; periksa ulang perhitungan waktu (1 menit = 1 jam; 24 menit = 1 hari; 12 jam = 30 hari); periksa tabel kesulitan sama di GDD §5 dan BAL §9; periksa tabel armada sama di GDD §11.2 dan BAL §5.1; periksa contoh pembukaan (BAL §7.3–7.4). |
| **Risiko teknis** | Tidak ada risiko kode. Risiko proses: keputusan terbuka tidak dijawab → Phase 1 tertunda. Mitigasi: Q-03, Q-05, Q-06, Q-15 sudah diputuskan (18 Des 2026); Q-01 menjadi prasyarat Phase 3; temuan audit ditutup lewat `PHASE0_CORRECTION_REPORT.md`. |

---

## 3. Phase 1 — Map Engine

**Tujuan:** Peta Indonesia datar berjalan di browser, kamera lengkap (2D, zoom, rotate, tilt), loop waktu deterministik di Worker, serta fondasi save/load dan UI kerangka.

### 3.1 Fitur

| # | Fitur | Status | Sistem |
|---|---|---|---|
| 1.1 | Gaya peta datar putih-hijau dari data OSM olahan (PMTiles/GeoJSON statis), atribusi OSM | WAJIB | SYS-02, SYS-14 |
| 1.2 | Wilayah Jakarta Raya dimuat awal; pemuatan wilayah lain disiapkan (belum dipakai) | WAJIB | SYS-02 |
| 1.3 | Kamera: pan, zoom 4–19, rotate, tilt 0–60°, reset, batas Indonesia | WAJIB | SYS-14 |
| 1.4 | Mode 2D default; deteksi pitch 0° | WAJIB | SYS-14 |
| 1.5 | Loop waktu: tick 6 detik permainan, akumulator, kecepatan 0,5×–8×, jeda | WAJIB | SYS-01 |
| 1.6 | Konsistensi waktu: auto-pause tab tidak aktif, batas catch-up 2 detik, tanpa kemajuan offline | WAJIB | SYS-01 |
| 1.7 | Kalender permainan (hari, bulan 30 hari, tahun 360 hari, akhir pekan = Hari 6/7/13/14/20/21/27/28), penutupan bulan sebagai event saat `totalTick % 432.000 == 0` | WAJIB | SYS-01 |
| 1.8 | Kerangka Worker + protokol `Command`/`snapshot`/`events` (TD §5) | WAJIB | SYS-14 |
| 1.9 | Kerangka UI: Main Menu, New Game (mode/kesulitan), HUD dasar, Settings, Save & Load | WAJIB | SYS-14 |
| 1.10 | Save/load dasar IndexedDB: skema, versi, checksum, slot, autosave | WAJIB | SYS-13 |
| 1.11 | Data wilayah statis: zona (populasi GHS-POP R2023A CC BY 4.0), medan & elevasi (Copernicus DEM GLO-30 Public; cadangan SRTM NASA CC0), batas administrasi (OSM ODbL); PMTiles/GeoJSON per wilayah + `sources.json`; atribusi di peta dan menu Kredit (dimuat, belum disimulasikan) | WAJIB | SYS-02 |
| 1.12 | Mode Sandbox/Normal tersimpan di state (efek sistem menyusul) | WAJIB | SYS-01, SYS-14 |

### 3.2 Ketergantungan

- Fase 0 disetujui. Tidak bergantung pada fase lain.
- Keputusan sudah diputuskan (Q-03, Q-05, Q-06, Q-15). Prasyarat data: verifikasi ketersediaan tile Copernicus DEM GLO-30 Public dan GHS-POP untuk wilayah target; lisensi dicatat di `sources.json` per wilayah (TD §12.1).

### 3.3 Kriteria Selesai

1. Peta Jakarta Raya tampil dengan gaya GDD §2.2: daratan putih, vegetasi hijau, jalan abu-abu, perairan muda; atribusi OSM terlihat.
2. Kamera memenuhi GDD §2.3: awal 2D, zoom, rotate 0–360°, tilt 0–60°, reset; `maxBounds` Indonesia.
3. Waktu: pada 1×, 24 menit nyata = 1 hari permainan (±1 tick pada uji jam simulasi); pada 8×, 1 hari = 3 menit nyata; pada jeda, `totalTick` tidak berubah.
4. Uji determinisme: dua run 10.000 tick dengan seed dan perintah sama menghasilkan hash state sama.
5. Tab disembunyikan → simulasi berhenti (auto-pause default) atau catch-up ≤ 2 detik bila opsi dimatikan.
6. Save → tutup → buka kembali memulihkan waktu dan state; save rusak terdeteksi checksum dan menawarkan pemulihan.
7. Muat awal (aplikasi + peta Jakarta) ≤ 5 detik pada koneksi 10 Mbps; peta ≥ 30 fps saat pan/rotate/tilt pada kelas rendah.
8. Tidak ada impor terlarang dari `engine` (TD §3).

### 3.4 Rencana Uji

| Uji | Jenis | Isi | Lulus bila |
|---|---|---|---|
| T1.1 | Unit waktu | Konversi tick → jam/hari/bulan/tahun; akumulator dengan dt bervariasi 16 ms, 100 ms, 250 ms | Hasil sama dengan harapan; tidak ada kehilangan waktu |
| T1.2 | Unit determinisme | Replay 10.000 tick seed 12345 | Hash state sama di dua run |
| T1.3 | Unit save | Serialisasi → deserialisasi state kosong dan state berisi; versi lebih baru; checksum salah | Valid/lulus atau error yang benar |
| T1.4 | Integrasi Worker | Perintah setSpeed/setPaused → snapshot | Perubahan berlaku di batas tick |
| T1.5 | Manual kamera | Semua kontrol di GDD §2.3 | Semua berfungsi; tidak ada drift |
| T1.6 | Kinerja | Pan/rotate/tilt 60 detik di kelas rendah; muat awal | ≥ 30 fps; muat ≤ 5 detik |
| T1.7 | Tab tidak aktif | Sembunyikan tab 60 detik | Waktu tidak melompat > 2 detik setelah kembali |

### 3.5 Risiko Teknis

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Data OSM Indonesia terlalu besar / lambat diproses | Muat awal lambat | PMTiles per wilayah, simplifikasi, hanya zoom 4–19; ukur ukuran berkas saat build (target awal Jakarta ≤ 5 MB) |
| Tile Copernicus DEM GLO-30 atau data GHS-POP tidak tersedia / lisensi tidak sesuai | Fitur zona dan medan tertunda | Verifikasi ketersediaan dan lisensi di awal Phase 1; pakai cadangan SRTM (NASA, CC0); catat di `sources.json` |
| Data populasi JRC diperbarui | Angka zona berubah | `sources.json` mencatat versi; data bersifat tetap untuk v1.0 dan hanya diganti lewat versi baru |
| Gaya peta tidak sesuai (terlalu ramai) | Identitas visual hilang | Style kustom tanpa label jalan ramai; uji visual dengan daftar elemen GDD §2.2 |
| Akumulator salah pada fps rendah/8× | Waktu tidak konsisten | Uji unit dt bervariasi; batas 250 ms; pengaman 64 tick per pemanggilan |
| IndexedDB tidak tersedia | Save gagal | Deteksi saat start; mode fallback: peringatan + ekspor manual (TD §9.3) |

---

## 4. Phase 2 — Railway Infrastructure

**Tujuan:** Pemain dapat membangun jaringan rel (single/double), stasiun, depo, wesel, dan upgrade single→double dengan snapping, validasi, biaya, waktu konstruksi, dan penyimpanan state jaringan.

### 4.1 Fitur

| # | Fitur | Status | Sistem |
|---|---|---|---|
| 2.1 | Graf rel: node, segmen, wesel, percabangan, buffer; validasi konektivitas | WAJIB | SYS-03 |
| 2.2 | Gambar rel bebas di peta: single & double track, 5 jenis konstruksi, faktor medan, biaya & waktu | WAJIB | SYS-03 |
| 2.3 | Snapping (node, segmen, kelurusan, stasiun) dan validasi (radius, gradien, panjang, overlap, ujung bebas) | WAJIB | SYS-03 |
| 2.4 | Panel estimasi biaya + validasi pratinjau; validasi ulang di engine | WAJIB | SYS-03, SYS-14 |
| 2.5 | Proyek konstruksi: antrean, timer, pembatalan 50%, pembongkaran, tampilan "dalam konstruksi" | WAJIB | SYS-03 |
| 2.6 | Stasiun: bangun, atribut, jalur platform 2–6, siding 0–4, fasilitas (§9.3), renovasi, jual/tutup, kebijakan platform | WAJIB | SYS-05 |
| 2.7 | Depo kecil/besar dan koneksi ke stasiun | WAJIB | SYS-05 |
| 2.8 | Upgrade single→double (biaya 0,80×, waktu 70%, kapasitas 60%, opsi tutup jalur) | WAJIB | SYS-03 |
| 2.9 | Panel Construction Menu dan Station Management | WAJIB | SYS-14 |
| 2.10 | Model ekonomi minimum: kas, pengeluaran konstruksi, nilai aset rel/stasiun/depo; pengali kesulitan | WAJIB | SYS-10 |
| 2.11 | Save/load seluruh state jaringan, stasiun, depo, proyek (skema v2) | WAJIB | SYS-13, SYS-03 |
| 2.12 | Layer peta: rel pemain (single/double), ikon stasiun, depo, kondisi, proyek | WAJIB | SYS-14 |

### 4.2 Ketergantungan

- Bergantung pada Phase 1: peta, kamera, waktu/tick, Worker, save, HUD.
- Sistem yang dipakai: SYS-02 (medan/data wilayah), SYS-10 (kas & pengali kesulitan minimal), SYS-13 (save).

### 4.3 Kriteria Selesai

1. Rel dapat digambar bebas dengan snapping dan validasi GDD §7.6; setiap aturan validasi punya uji unit positif dan negatif.
2. Biaya dan waktu mengikuti GDD §7.4 dan BAL §3.1–3.2 (diuji dengan 6 kasus termasuk layang, jembatan, terowongan, perbukitan, kawasan padat, campuran).
3. Wesel terbentuk otomatis di percabangan; graf valid; komponen tidak terhubung ditandai.
4. Stasiun dapat dibangun, di-upgrade (jalur, fasilitas, kapasitas), dan dijual; kapasitas/dwell memakai BAL.
5. Upgrade single→double berjalan: selama pengerjaan segmen berstatus `upgrading` dengan atribut sesuai GDD §7.5.
6. Proyek konstruksi selesai tepat di tick yang dihitung; selama konstruksi segmen belum dapat dipakai.
7. Save/load mempertahankan seluruh graf, stasiun, depo, proyek, dan kas; invariant jaringan valid setelah load.
8. Peta tetap ≥ 30 fps dengan 300 segmen dan 40 stasiun pada kelas rendah.

### 4.4 Rencana Uji

| Uji | Jenis | Isi | Lulus bila |
|---|---|---|---|
| T2.1 | Unit geometri | Snapping node/segmen/kelurusan; 20 kasus | Semua hasil sesuai aturan GDD §7.6 |
| T2.2 | Unit validasi | Radius lengkung, gradien, overlap, ujung bebas, jembatan atas air | Semua ditolak/diterima dengan kode alasan benar |
| T2.3 | Unit biaya | Rumus biaya segmen dan upgrade; tabel kasus | Selisih 0 dengan hitungan manual |
| T2.4 | Unit graf | Sambung, pecah segmen, hapus, komponen terhubung | Graf tetap valid; tidak ada node yatim |
| T2.5 | Unit kapasitas stasiun | Kapasitas peron, antrean, dwell | Sesuai BAL §3.4 dan GDD §9.4 |
| T2.6 | Integrasi | Perintah `buildTrack` gagal validasi di engine | Ditolak, kas tidak berubah |
| T2.7 | Save/load | Simpan setelah 20 proyek campuran, muat ulang | State sama (hash) |
| T2.8 | Kinerja | 300 segmen, 40 stasiun, pan/rotate | ≥ 30 fps; tick ≤ 1 ms |

### 4.5 Risiko Teknis

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Geometri rel kompleks (snap, persilangan, lengkung) | Bug koneksi rusak | Satu modul geometri dipakai UI dan engine; uji properti "setiap segmen tersambung ke node" |
| Interaksi gambar rel di berbagai kamera (tilt) | Sulit dipakai | Gambar dalam koordinat geografis; uji manual pada tilt 0° dan 45° |
| Biaya/tarif sulit ditala | Ekonomi awal tidak realistis | Semua di `balance.ts`; uji kasus sesuai BAL |
| Validasi ganda UI vs engine tidak sinkron | Pratinjau lolos, engine menolak | Fungsi validasi yang sama; UI menampilkan alasan dari engine |

---

## 5. Phase 3 — Electrification & Signaling

**Tujuan:** LAA hybrid terpasang per segmen dengan validasi dan gangguan; sistem blok sinyal otomatis dengan interlocking, reservasi rute, kebijakan operasional, dan diagram PPKA.

### 5.1 Fitur

| # | Fitur | Status | Sistem |
|---|---|---|---|
| 3.1 | Pemasangan LAA per segmen (pilih segmen antartasiun), gardu traksi radius 12 km, estimasi biaya, bertahap | WAJIB | SYS-04 |
| 3.2 | Validasi konektivitas LAA: segmen terjangkau gardu; layanan KRL wajib LAA lengkap | WAJIB | SYS-04 |
| 3.3 | Perawatan LAA, gangguan LAA (durasi/biaya/dampak), sensor rel/LAA (Rp0,25 T per segmen) | WAJIB | SYS-04, SYS-11 |
| 3.4 | Pembentukan blok otomatis (600/800/1.200 m, platform, siding, pendekat wesel) | WAJIB | SYS-06 |
| 3.5 | Aspek sinyal 3 warna turunan dari status blok; wesel terkunci | WAJIB | SYS-06 |
| 3.6 | Reservasi rute, pelepasan per blok, interlocking, invarian keselamatan | WAJIB | SYS-06 |
| 3.7 | Manajer rute otomatis: antrean prioritas, deteksi deadlock, single-track persilangan | WAJIB | SYS-06 |
| 3.8 | Mode degradasi (gangguan sinyal) | OPSIONAL | SYS-06, SYS-11 |
| 3.9 | Kebijakan operasional: prioritas layanan, persilangan, platform (data + UI) | WAJIB | SYS-06 |
| 3.10 | Diagram PPKA: skematik, status sinyal/blok/rute/kereta/konflik/peringatan, detail kereta (tanpa kereta nyata: gunakan kereta uji) | WAJIB | SYS-06, SYS-14 |
| 3.11 | Layer peta LAA (garis putus-putus kuning) dan gardu | WAJIB | SYS-14 |
| 3.12 | Penyimpanan status blok/rute/LAA (skema v3) | WAJIB | SYS-13 |

### 5.2 Ketergantungan

- Bergantung pada Phase 2: graf rel, segmen, stasiun, kas.
- Kontrak SYS-06 dengan SYS-07/SYS-08 diuji memakai kereta uji (test double) yang mengikuti `TrainView`/`TripRequest` TD §7; implementasi nyata ada di Phase 4 [F-32].
- Dipakai oleh Phase 4: kereta bergerak di blok yang sama; PPKA menampilkan kereta nyata.

### 5.3 Kriteria Selesai

1. LAA hanya terpasang pada segmen yang dipilih; validasi menolak segmen tanpa gardu ≤ 12 km; layanan KRL tanpa LAA lengkap ditolak dengan pesan yang benar.
2. Biaya LAA & gardu sesuai BAL §3.3; waktu pengerjaan 6 km/hari/proyek × faktor waktu jenis LAA (sebidang 1,00; layang/jembatan 1,30; terowongan 1,50).
3. Gangguan LAA terjadi sesuai laju (uji statistik 12 bulan permainan), menyebabkan segmen `powerOut`, KRL berhenti, KAJJ lewat 40 km/jam.
4. Blok terbentuk sesuai aturan; sinyal merupakan fungsi murni dari blok/rute dengan aspek sesuai GDD §10.3 (kuning = B1 tersedia untuk rute ini, B2 tidak); semua invarian keselamatan lulus uji properti 50.000 tick acak (tidak ada dua kereta di blok sama; tidak ada dua rute berbagi blok/wesel).
5. Pada skenario simpatik (2 kereta uji, 1 jalur, 2 stasiun), kereta kedua tidak pernah masuk blok yang ditempati kereta pertama; ketahanan diuji dengan 20 kereta uji pada loop.
6. Diagram PPKA menampilkan seluruh elemen GDD §10.5 dan diperbarui pada 10 Hz.
7. Kebijakan prioritas mengubah urutan antrean rute secara terukur (uji A/B dengan konfigurasi berbeda).
8. Save/load mempertahankan status blok, rute, gardu, dan kunci wesel; setelah load invariants tetap benar.

### 5.4 Rencana Uji

| Uji | Jenis | Isi | Lulus bila |
|---|---|---|---|
| T3.1 | Unit LAA | Penempatan segmen, BFS radius gardu, validasi layanan | Sesuai BAL §3.3 |
| T3.2 | Unit blok & sinyal | Pembentukan blok, aspek dari status | Sesuai tabel keputusan aspek |
| T3.3 | Properti interlocking | 50.000 tick acak, 20 kereta uji | Invarian keselamatan selalu benar |
| T3.4 | Skenario single track | Dua kereta berlawanan arah, persilangan di stasiun | Tidak ada deadlock; persilangan benar |
| T3.5 | Skenario deadlock | Empat kereta di persimpangan | Sistem menyelesaikan dengan prioritas; event tercatat |
| T3.6 | Statistik gangguan LAA | 12 bulan permainan, 20 segmen | Jumlah kejadian dalam rentang yang diharapkan (0,02/segmen/bulan ± toleransi 50%) |
| T3.7 | Kinerja | 200 blok, 50 rute aktif | Tick rata-rata ≤ 2,5 ms (tick dasar ≤ 2 ms; TD §10.1) |
| T3.8 | Save/load | Simpan saat rute aktif, muat | Hash state sama |

### 5.5 Risiko Teknis

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Interlocking salah → tabrakan/deadlock | Kepercayaan pemain rusak | Model blok sederhana; invarian diuji properti; reservasi rute terbatas; deteksi siklus |
| Kompleksitas diagram PPKA | UI lambat | Data skematik dihitung di UI dari snapshot, bukan di engine; SVG/Canvas ringan dengan update 10 Hz |
| Standar LAA disederhanakan | Kurang realistis | Satu sistem 25 kV AC untuk semua KRL; pemain memilih segmen; gardu wajib — cukup untuk gameplay (dinyatakan `[PROPOSED]`) |
| Single track terlalu sering deadlock | Pemain frustrasi | Kebijakan persilangan otomatis default; deteksi siklus; PPKA menunjukkan titik tunggu |

---

## 6. Phase 4 — Train Simulation

**Tujuan:** Armada KRL dan KAJJ berjalan nyata: dibeli, ditugaskan ke layanan, dijadwalkan, digerakkan oleh sinyal blok, ditampilkan 2D/3D, dan menjalani perawatan.

### 6.1 Fitur

| # | Fitur | Status | Sistem |
|---|---|---|---|
| 4.1 | Tiga jenis rangkaian (KRL-BJ, KRL-Lokal, KAJJ) dengan statistik BAL §5.1; pasar, stok KRL-BJ 40, pengiriman | WAJIB | SYS-07 |
| 4.2 | Komposisi rangkaian 4–12/6–10 kereta; kapasitas/harga/perawatan/energi proporsional | WAJIB | SYS-07 |
| 4.3 | Status rangkaian (dikirim, cadangan, aktif, perawatan), kondisi teknis, umur, reliability efektif, depresiasi | WAJIB | SYS-07 |
| 4.4 | Perawatan di depo (2 hari, +25 kondisi), penjualan (40% nilai buku), jual hanya di depo | WAJIB | SYS-07 |
| 4.5 | Layanan/Line Manager: daftar stasiun, jam operasi, headway, rangkaian, validasi (LAA, depo, jumlah rangkaian minimum) | WAJIB | SYS-08 |
| 4.6 | Jadwal otomatis + trip + kereta mengikuti rute hasil reservasi sinyal (gerak per tick, kecepatan izin, akselerasi/pengereman) | WAJIB | SYS-08, SYS-06 |
| 4.7 | Dwell naik-turun penumpang (dengan antrean sederhana/beban) | WAJIB (dasar), disempurnakan Phase 6 | SYS-05, SYS-08 |
| 4.8 | KAJJ: jam operasi 05:00–21:00, kapasitas 520, tidak butuh LAA; KRL wajib LAA | WAJIB | SYS-08 |
| 4.9 | Render kereta 2D (rect) dan 3D low-poly (InstancedMesh) saat tilt ≥ 10°; fallback 2D | WAJIB | SYS-14 |
| 4.10 | Fleet Management UI dan Line Manager UI | WAJIB | SYS-14 |
| 4.11 | Kualitas grafis Rendah/Sedang/Tinggi (efek pada kereta 3D) | WAJIB | SYS-14 |
| 4.12 | Simpan/muat state kereta, layanan, jadwal, posisi blok, pengiriman, perawatan (skema v4) | WAJIB | SYS-13 |
| 4.13 | Biaya operasional armada dicatat ke buku besar (perawatan, gaji rangkaian, energi, ops stasiun) | WAJIB | SYS-10 |

### 6.2 Ketergantungan

- Bergantung pada Phase 3 (sinyal, blok, LAA) dan Phase 2 (rel, stasiun, depo).
- Menjadi dasar Phase 5 (ekonomi memakai operasi kereta) dan Phase 6 (penumpang memakai kapasitas, dwell, layanan).

### 6.3 Kriteria Selesai

1. Pembelian, pengiriman, penugasan, perawatan, cadangan, dan penjualan berjalan sesuai GDD §11 dan BAL §5; validasi layanan menolak KRL tanpa LAA.
2. Kereta uji berjalan antarstasiun pada jadwal yang dihasilkan: headway, waktu tempuh, dan dwell dapat diprediksi; tidak ada pelanggaran sinyal (invarian Phase 3 tetap lulus dengan kereta nyata).
3. Pada layanan contoh 28 km, 12 pulang-pergi/hari, kereta berjalan 18 jam, lalu kembali ke depo di luar jam operasi; total rangkaian dimiliki ≤ total slot depo (GDD §11.1).
4. Kereta 3D tampil saat tilt ≥ 10° dan hilang (diganti 2D) saat pitch ≤ 5°; tidak ada drift posisi terhadap peta pada zoom berapa pun.
5. Mode Rendah tidak memakai bayangan dan tetap ≥ 30 fps dengan 200 kereta di viewport (uji: 200 kereta aktual, 1 layar penuh).
6. Perawatan menaikkan kondisi teknis dan menurunkan laju mogok; rangkaian melewati umur terkena penalti BAL §5.3.
7. Save/load: posisi kereta di blok, jadwal, status perawatan dipulihkan; hash state sama.
8. 30 hari permainan berjalan tanpa deadlock pada jaringan uji 3 layanan, 40 kereta.

### 6.4 Rencana Uji

| Uji | Jenis | Isi | Lulus bila |
|---|---|---|---|
| T4.1 | Unit statistik armada | Kapasitas/harga/perawatan/energi per komposisi | Sesuai BAL §5.1–5.4 |
| T4.2 | Unit jadwal | Headway, jumlah rangkaian minimum, jam operasi | Sesuai BAL §7.4 dan GDD §11.4 |
| T4.3 | Simulasi gerak | 2 kereta, 1 layanan; ukur waktu tempuh & dwell | Selisih ≤ 5% dari harapan |
| T4.4 | Regresi sinyal | 50.000 tick dengan kereta nyata | Invarian keselamatan lulus |
| T4.5 | Kinerja 8× | 200 kereta, 300 segmen, 8 jam permainan simulasi (tanpa render) | Tick rata-rata ≤ 2,5 ms (TD §10.1) |
| T4.6 | Render | 200 kereta di viewport, tilt 45°, kualitas Rendah/Sedang | ≥ 30 fps Rendah di kelas rendah |
| T4.7 | Save/load | Simpan di tengah perjalanan, muat | Hash state sama; posisi kereta benar |
| T4.8 | Ketahanan 30 hari | Jaringan uji 40 kereta | Tanpa deadlock, tanpa error runtime |

### 6.5 Risiko Teknis

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Sinkronisasi kamera Three.js (T-01 TD) | Model kereta melayang/geser | Pola custom layer resmi; uji spike di awal Phase 4; fallback 2D |
| Picking kereta 3D | Klik salah objek | Raycast/bbox layar; ikon 2D pengganti bila perlu |
| Jadwal tidak realistis (dwell/headway) | Antrean kereta atau layanan kosong | Rumus jadwal sederhana; uji skenario; kalibrasi di Phase 5 |
| Banyak kereta + 8× | Tick lambat | Batas 400 rangkaian; optimasi alokasi; benchmark setiap PR |

---

## 7. Phase 5 — Economy & Management

**Tujuan:** Seluruh sistem keuangan Normal Mode aktif: pendapatan, pengeluaran bulanan, pinjaman, subsidi, kontrak, laporan, krisis/bangkrutan, serta pengali kesulitan dan opsi Sandbox yang memengaruhi ekonomi.

### 7.1 Fitur

| # | Fitur | Status | Sistem |
|---|---|---|---|
| 5.1 | Kas, buku besar per kategori, transaksi per tick, penutupan bulanan | WAJIB | SYS-10 |
| 5.2 | Tujuh pos pengeluaran bulanan (BAL §4) + biaya kejadian | WAJIB | SYS-10 |
| 5.3 | Pendapatan: tiket KRL/KAJJ, subsidi (pengali kinerja), iklan, sewa ritel, kontrak layanan | WAJIB | SYS-10 |
| 5.4 | Amplop anggaran awal + peringatan saat melewati amplop | WAJIB | SYS-10 |
| 5.5 | Pinjaman, bunga bulanan, batas utang, auto-pinjam, pelunasan | WAJIB | SYS-10 |
| 5.6 | Status KRISIS dan BANGKRUT sesuai GDD §6.6; layar akhir + muat save/baru | WAJIB | SYS-10 |
| 5.7 | Financial Dashboard: ringkasan, laba rugi, arus kas, amplop, grafik 12 bulan, riwayat | WAJIB | SYS-10, SYS-14 |
| 5.8 | Kontrak layanan (2 jenis) + pemenuhan/denda | WAJIB | SYS-10 |
| 5.9 | Kebijakan tarif 0,7–1,3 per moda | OPSIONAL | SYS-09, SYS-10 |
| 5.10 | Pengali kesulitan Easy/Normal/Hard di semua sistem (biaya, perawatan, gaji, subsidi, bunga, batas utang, waktu konstruksi) | WAJIB | SYS-10 |
| 5.11 | Opsi Sandbox yang memengaruhi ekonomi (uang tak terbatas, saldo kustom, subsidi ON/OFF, biaya dihitung) | WAJIB | SYS-10 |
| 5.12 | Nilai buku aset, jual aset 40%, aset bersih | WAJIB | SYS-10 |
| 5.13 | Simpan/muat buku besar, utang, laporan, kontrak, amplop (skema v5) | WAJIB | SYS-13 |

### 7.2 Ketergantungan

- Bergantung pada Phase 4 (KM tempuh, penumpang naik, energi, armada aktif) dan Phase 2–3 (nilai aset).
- Phase 6 memakai ekonomi untuk nilai kejadian, kepuasan → subsidi, dan pendapatan penumpang.

### 7.3 Kriteria Selesai

1. Skenario acuan BAL §7.4 direproduksi oleh engine (bukan hanya dihitung manual): subtotal biaya tetap Rp130,52 M/bulan ±1%, laba per tingkat beban sesuai tabel ±5%, titik impas 63,8% ±0,5 poin.
2. Penutupan bulanan berjalan tepat sekali saat `totalTick % 432.000 == 0` (00:00 Hari 1 bulan berikutnya setelah Hari 30 selesai; GDD §3.4); laporan bulanan lengkap; bulan berjalan diperbarui real-time.
3. Pinjaman menghitung bunga bulanan, batas utang mengikuti aset bersih, dan auto-pinjam mengisi kas negatif.
4. Skenario krisis: kas negatif + batas utang habis → KRISIS; bulan berikutnya tetap negatif → BANGKRUT; pemulihan lewat jual aset berhasil menghentikan krisis.
5. Pengali Easy/Normal/Hard terbukti mengubah hasil skenario acuan sesuai BAL §9 (uji 3 konfigurasi).
6. Sandbox uang tak terbatas: kas "∞", transaksi tetap tercatat; menyalakan uang terbatas kembali memakai saldo kustom.
7. Semua angka di laporan berasal dari `balance.ts`; tidak ada konstanta biaya tersebar.
8. Uji 30 tahun permainan (bot sederhana) selesai tanpa error; bot Normal tidak bangkrut (sesuai BAL §11 U-02).
9. Kontrak layanan (wajib): tawaran, penerimaan, pemenuhan/batal, denda, dan pendapatan tercatat di buku besar (uji T5.9).

### 7.4 Rencana Uji

| Uji | Jenis | Isi | Lulus bila |
|---|---|---|---|
| T5.1 | Unit buku besar | Transaksi per tick, penutupan bulan (`totalTick % 432.000 == 0`), pembulatan | Saldo akhir = awal + pendapatan − pengeluaran; penutupan terjadi sekali per bulan |
| T5.9 | Kontrak layanan | Tawaran → terima → penuhi/batal → denda | Pendapatan/penalti tercatat benar di buku besar |
| T5.2 | Unit tarif & subsidi | Tarif jarak, subsidi, pengali kinerja | Sesuai BAL §7.1 |
| T5.3 | Unit utang | Bunga, batas, auto-pinjam, pelunasan | Sesuai BAL §7.6 |
| T5.4 | Skenario acuan | Mesin dengan state skenario BAL §7.3 | Angka cocok dengan tabel BAL §7.4 |
| T5.5 | Unit kesulitan | 14 parameter × 3 level | Semua pengali diterapkan di titik yang benar |
| T5.6 | Skenario krisis/bangkrut | Kas negatif terus-menerus | Status tepat waktu |
| T5.7 | Simulasi panjang | Bot 30 tahun (tick maksimum dipercepat di uji) | Tidak error; hasil dalam rentang target |
| T5.8 | Save/load | Simpan saat krisis, muat | Status krisis dan angka sama |

### 7.5 Risiko Teknis

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Perhitungan integer rupiah meluap/terpotong | Saldo salah | Pakai integer rupiah di bawah 2^53 (Rp9.000 T); uji batas |
| Ekonomi tidak seimbang pada jaringan besar | Mode Normal terlalu mudah/sulit | Uji bot 30 tahun; parameter di `balance.ts`; kalibrasi sebelum Phase 6 selesai |
| Subsidi/iklan/sewa dobel dihitung | Pendapatan palsu | Satu fungsi `recordRevenue(source, amount)`; uji unit |
| Time sink laporan 120 bulan di save | Save membesar | Agregasi per tahun setelah 120 bulan |

---

## 8. Phase 6 — Passenger Simulation & Events

**Tujuan:** Penumpang agregat mengisi kereta berdasarkan permintaan wilayah; bencana dan gangguan terjadi sesuai profil risiko; mitigasi, kepuasan, dan statistik berjalan.

### 8.1 Fitur

| # | Fitur | Status | Sistem |
|---|---|---|---|
| 6.1 | Data zona per wilayah (populasi, bobot perkantoran/industri/sekolah/ritel, kepadatan) | WAJIB | SYS-09, SYS-02 |
| 6.2 | Bangkitan perjalanan (profil jam kerja/akhir pekan), tujuan, gravitasi | WAJIB | SYS-09 |
| 6.3 | Akses stasiun (800 m KRL, 2.500 m KAJJ), pemilihan rute biaya umum, cache rute, maks 1 pindah | WAJIB | SYS-09 |
| 6.4 | Antrean peron per tujuan, naik/turun saat dwell, kapasitas, penumpang tertinggal | WAJIB | SYS-09, SYS-08 |
| 6.5 | Kepuasan masyarakat per wilayah + pengaruhnya ke subsidi dan pertumbuhan | WAJIB | SYS-09 |
| 6.6 | Statistik penumpang: peta koroplet, grafik, load factor, OD teratas, kepadatan stasiun | WAJIB | SYS-09, SYS-14 |
| 6.7 | Gangguan & bencana per wilayah: banjir, longsor, gempa, LAA, rel, kereta mogok, gangguan stasiun, lonjakan, sinyal | WAJIB | SYS-11 |
| 6.8 | Dampak ke jadwal, pendapatan, kepuasan, biaya (BAL §8.2) | WAJIB | SYS-11 |
| 6.9 | Mitigasi (7 jenis): drainase segmen, drainase stasiun, penguatan lereng, perkuatan struktural stasiun, sensor rel/LAA, peringatan dini, jalur alternatif | WAJIB | SYS-11 |
| 6.10 | Panel Disaster & Events + riwayat + prakiraan risiko | WAJIB | SYS-14 |
| 6.11 | Musim, profil risiko wilayah, kalender kejadian | WAJIB | SYS-11 |
| 6.12 | Sistem penuh dengan 1 wilayah (Jakarta Raya): 30 hari permainan tanpa error | WAJIB | semua |
| 6.13 | Penyesuaian jadwal dinamis saat gangguan (pembatalan trip, pengalihan jalur alternatif) | WAJIB | SYS-08, SYS-11 |
| 6.14 | Save/load antrean, statistik penumpang, kepuasan, kejadian aktif, mitigasi (skema v6) | WAJIB | SYS-13 |

### 8.2 Ketergantungan

- Bergantung pada Phase 4 (kereta, layanan, kapasitas, dwell) dan Phase 5 (ekonomi, pendapatan, subsidi, biaya kejadian).
- Menjadi dasar Phase 7 (permintaan per wilayah, bencana per wilayah).

### 8.3 Kriteria Selesai

1. Simulasi penumpang pada jaringan contoh menghasilkan load factor siang/sibuk yang masuk akal (puncak pagi/sore > 2× lembah siang) dan total penumpang harian konsisten dengan jumlah zona dan kapasitas (diuji dengan skenario tetap; angka acuan dicatat saat implementasi).
2. Naik/turun: penumpang tidak melebihi kapasitas kereta; antrean berkurang saat kereta datang; penumpang tertinggal tercatat.
3. Kepadatan peron > 100% memicu penalti kepuasan dan penurunan permintaan sesuai BAL §6.3–6.4.
4. Rute dengan 1 pindah dihitung benar; cache rute diinvalidasi saat layanan/headway berubah (uji unit).
5. Statistik 10 zona × 10 stasiun pada 8×: waktu simulasi penumpang ≤ 5 ms per menit permainan; tick rata-rata tetap ≤ 2,5 ms (TD §10.1).
6. Kejadian bencana: uji statistik 24 bulan Jakarta Raya + Jawa Barat → banjir Jakarta 6–10/tahun, longsor 2–4/tahun (sesuai BAL §11 U-08), dengan toleransi ±50% pada satu run (ilustrasi; uji utama memakai rata-rata 200 run atau seed tetap yang terdokumentasi).
7. Setiap mitigasi menunjukkan efek terukur (durasi/peluang/biaya) dalam uji A/B konfigurasi.
8. Gangguan menutup segmen/menghentikan kereta dan mengubah laporan pendapatan dan kepuasan; pemulihan otomatis setelah durasi habis.
9. Kepuasan mempengaruhi pengali subsidi bulan berikutnya (uji integrasi).
10. Save/load mempertahankan antrean, kejadian aktif, mitigasi, kepuasan, statistik; hash state sama.
11. Bot 30 tahun dengan penumpang + bencana di Jakarta Raya selesai tanpa error; Normal tidak bangkrut; Hard lebih sulit (sesuai BAL §11 U-02).

### 8.4 Rencana Uji

| Uji | Jenis | Isi | Lulus bila |
|---|---|---|---|
| T6.1 | Unit bangkitan | Profil jam menjumlah 100%; tujuan 100% | Sesuai BAL §6.2 |
| T6.2 | Unit pilihan rute | Rute terpendek biaya umum; 1 pindah; tarif berubah | Sesuai biaya umum minimum |
| T6.3 | Unit antrean & kapasitas | Naik/turun, penuh, antrean batal 20 menit | Konservasi jumlah penumpang |
| T6.4 | Integrasi kepuasan | Komponen dan bobot | Sesuai BAL §6.4 |
| T6.5 | Unit kejadian | Peluang per tick, musim, pengali | Laju statistik sesuai tabel |
| T6.6 | Unit mitigasi | Efek setiap mitigasi | Efek sesuai BAL §8.3 |
| T6.7 | Kinerja | 1.200 zona + 200 kereta + 8× | Penumpang ≤ 5 ms per menit permainan; tick rata-rata ≤ 2,5 ms |
| T6.8 | Simulasi 24 bulan | Statistik bencana Jakarta Raya | Dalam rentang target |
| T6.9 | Save/load | Antrean + kejadian aktif | Hash state sama |

### 8.5 Risiko Teknis

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Ledakan kombinasi zona-tujuan | Simulasi lambat | Top-K tujuan per zona (20); cache rute; batas zona (TD §10); hitung per menit permainan |
| Model penumpang terlalu rumit | Sulit ditala | Model gravitasi sederhana + biaya umum; parameter di `balance.ts`; uji skenario tetap |
| Kejadian menumpuk | Simulasi kacau | Batas kejadian aktif per wilayah (3); antrean kejadian; pengali kesulitan |
| Ketidakcocokan dampak kejadian dengan ekonomi | Laporan salah | Dampak kejadian mencatat transaksi lewat fungsi ekonomi yang sama |
| Statistik bencana acak meleset | Uji tidak stabil | Uji deterministik dengan seed tetap + uji statistik multi-run di CI non-blokir |

---

## 9. Phase 7 — Regional Expansion

**Tujuan:** 12 wilayah ekspansi terkunci dapat dibuka dengan biaya izin; peta, zona, risiko, dan stasiun warisan aktif; jaringan lintas wilayah berfungsi.

### 9.1 Fitur

| # | Fitur | Status | Sistem |
|---|---|---|---|
| 7.1 | Daftar 13 wilayah (R0–R12), status terkunci/terbuka, biaya izin (pengali kesulitan) | WAJIB | SYS-12 |
| 7.2 | Panel Wilayah + tampilan peta wilayah terkunci (ikon kunci) + pemuatan data wilayah sesuai kebutuhan | WAJIB | SYS-12, SYS-14 |
| 7.3 | Membuka wilayah: kurangi kas, muat zona/medan/risiko, aktifkan permintaan dan bencana wilayah | WAJIB | SYS-12 |
| 7.4 | Stasiun warisan: 0–3 per wilayah, akuisisi 60% biaya bangun baru, tanpa rel/LAA/depo gratis | WAJIB | SYS-12 |
| 7.5 | Zona dan profil risiko untuk 12 wilayah (populasi perkiraan, potensi, risiko) | WAJIB | SYS-02, SYS-09, SYS-11 |
| 7.6 | Rel lintas wilayah: KAJJ antarkota (WAJIB); KRL lintas wilayah bila LAA tersambung (OPSIONAL, PROPOSED — Q-16, Q-32) | WAJIB (KAJJ); OPSIONAL (KRL lintas wilayah) | SYS-03, SYS-08 |
| 7.7 | Pertumbuhan ekonomi wilayah baru (+0,6%/bulan selama 24 bulan) | WAJIB | SYS-09 |
| 7.8 | Kontrak layanan pemerintah daerah sebagai tawaran di wilayah baru | WAJIB | SYS-10 |
| 7.9 | Save/load wilayah, stasiun warisan, data wilayah (skema v7) | WAJIB | SYS-13 |
| 7.10 | Ekspor/impor save, quick save (bila belum dikerjakan di fase sebelumnya) | OPSIONAL | SYS-13 |
| 7.11 | Polesan UI, aksesibilitas dasar, pesan kesalahan, dokumentasi pemain singkat | OPSIONAL | SYS-14 |

### 9.2 Ketergantungan

- Bergantung pada semua fase sebelumnya; memakai data wilayah statis (Phase 1), konstruksi (2), LAA/sinyal (3), layanan (4), ekonomi (5), penumpang/bencana (6).

### 9.3 Kriteria Selesai

1. Semua 12 wilayah dapat dibuka sesuai urutan bebas; biaya izin dan pengali kesulitan sesuai BAL §10; kas berkurang tepat; tidak ada data wilayah yang dimuat sebelum dibuka.
2. Setelah dibuka: zona menghasilkan permintaan, bencana mengikuti profil risiko wilayah, kepuasan dan subsidi dihitung per wilayah.
3. Stasiun warisan muncul sebagai calon aset; tanpa akuisisi tidak dapat dipakai; setelah akuisisi berfungsi seperti stasiun biasa (dengan riwayat biaya benar).
4. Layanan KAJJ lintas wilayah (contoh: Jakarta Raya → Jawa Barat) berjalan (WAJIB); KRL lintas wilayah (OPSIONAL, bila diimplementasikan) hanya bila LAA kedua wilayah tersambung.
5. Simulasi 5 wilayah terbuka × 12 bulan berjalan tanpa error; memori tab ≤ 500 MB dan tick rata-rata ≤ 2,5 ms pada mesin acuan (TD §10.1).
6. Save/load dengan beberapa wilayah terbuka memulihkan semuanya; hash state sama.
7. Semua kriteria frasa "fitur wajib" di GDD §21 (FR-01–FR-48) terverifikasi melalui uji atau pemeriksaan yang tercatat.
8. Uji E2E alur utama lulus dengan Playwright (wajib): New Game → bangun rel → stasiun → LAA → beli kereta → layanan → kontrak → simpan → muat → buka wilayah.

### 9.4 Rencana Uji

| Uji | Jenis | Isi | Lulus bila |
|---|---|---|---|
| T7.1 | Unit ekspansi | Harga izin per wilayah × kesulitan; saldo; status buka | Sesuai BAL §10 |
| T7.2 | Unit stasiun warisan | Akuisisi, harga, status aset | Sesuai GDD §15.1 |
| T7.3 | Integrasi multi-wilayah | 5 wilayah, 12 bulan permainan | Tanpa error; tick & memori dalam ambang |
| T7.4 | Layanan lintas wilayah | KAJJ 150 km; KRL dengan/tanpa LAA | Validasi benar |
| T7.5 | Kinerja & memori | 5 wilayah terbuka, 400 kereta, 300 segmen | Memori ≤ 500 MB; tick rata-rata ≤ 2,5 ms |
| T7.6 | Save/load | Multi-wilayah | Hash state sama |
| T7.7 | E2E alur utama | Playwright (wajib, ADR-08) | Semua langkah lulus |

### 9.5 Risiko Teknis

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Data 12 wilayah membengkak | Unduhan besar, memori naik | PMTiles per wilayah ≤ 2–5 MB; muat hanya saat dibuka; lepas wilayah yang tidak terlihat dari memori GPU bila perlu |
| Zona semua wilayah berat | Tick melambat | Batas zona per wilayah; bangkitan hanya untuk wilayah terbuka; wilayah tanpa layanan aktif memakai mode agregat kasar |
| Layanan lintas wilayah menambah kompleksitas jadwal | Bug jadwal | Jadwal tetap per layanan; perjalanan panjang sebagai satu trip |
| Keseimbangan wilayah baru | Wilayah tidak menarik atau terlalu menguntungkan | Nilai BAL §10 diuji dengan bot; dapat ditala lewat `balance.ts` |

---

## 10. Setelah v1.0 [FUTURE]

Tidak dikerjakan dalam roadmap ini; hanya catatan arah:
- Moda MRT, LRT, bus pengumpan, kereta barang, kereta cepat (GDD §12.3).
- Cloud save, papan skor, pencapaian.
- PWA/offline penuh, dukungan ponsel/tablet.
- Editor skenario dan mod.
- Bahasa Inggris.

---

## 11. Ringkasan Ketergantungan Fase (Graf)

```
Phase 0 ─► Phase 1 ─► Phase 2 ─► Phase 3 ─► Phase 4 ─► Phase 5 ─► Phase 6 ─► Phase 7
                                                 │                      ▲
                                                 └──────────────────────┘
                                          (Phase 6 butuh Phase 4 & 5)
```

| Fase | Butuh hasil fase | Sistem yang diuji utama |
|---|---|---|
| 1 | 0 | SYS-01, SYS-02, SYS-13, SYS-14 |
| 2 | 1 | SYS-03, SYS-05, SYS-10 (min), SYS-13 |
| 3 | 2 | SYS-04, SYS-06, SYS-11 (LAA), SYS-14 |
| 4 | 3 | SYS-07, SYS-08, SYS-14 |
| 5 | 4 | SYS-10, SYS-09 (tarif), SYS-13 |
| 6 | 4, 5 | SYS-09, SYS-11 |
| 7 | 6 | SYS-12, SYS-02, SYS-09, SYS-11 |

Detail antarsistem ada di `SYSTEM_DEPENDENCIES.md`.
