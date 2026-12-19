# NUSANTARA TRANSIT — SYSTEM DEPENDENCIES (v1.0)

Hubungan dan ketergantungan antarsistem internal game. Dokumen ini dipakai bersama `GAME_DESIGN_DOCUMENT.md` (GDD), `TECHNICAL_DESIGN.md` (TD), `GAME_BALANCING.md` (BAL), dan `DEVELOPMENT_ROADMAP.md` (ROAD).

| Item | Nilai |
|---|---|
| Versi | 1.0 (FINAL) — 18 Desember 2026 |
| Status | Tahap perencanaan. Tidak ada kode. |
| Label | `[WAJIB]`, `[OPSIONAL]`, `[FUTURE]`, `[PROPOSED]` |

---

## 1. Cara Membaca Dokumen Ini

- Setiap sistem punya ID `SYS-xx`, **tanggung jawab**, **masukan (input)**, **keluaran (output)**, **bergantung pada**, dan **dipakai oleh**.
- "Bergantung pada" berarti sistem membutuhkan data atau hasil sistem lain untuk bekerja. Ketergantungan harus searah (tidak ada siklus langsung). Bila ada hubungan dua arah, itu dijelaskan sebagai **kontrak** (misal SYS-06 dan SYS-08 saling bertukar permintaan/jadwal) dan dipisah ke event.
- Urutan pembangunan sistem mengikuti fase di `DEVELOPMENT_ROADMAP.md`; sistem yang lebih awal tidak boleh mengimpor sistem yang lebih akhir (kecuali tipe data bersama di `types.ts`).
- Semua sistem berjalan **di dalam engine (Web Worker)**. SYS-14 adalah satu-satunya sistem tampilan (main thread). SYS-01 adalah pengatur urutan semua sistem.

## 2. Daftar Sistem

| ID | Nama | Modul | Fase pertama |
|---|---|---|---|
| SYS-01 | Waktu dan Loop Simulasi | `engine/time` | 1 |
| SYS-02 | Peta dan Geodata | `engine/world` + `data` + `render/map` | 1 |
| SYS-03 | Jaringan Rel dan Konstruksi | `engine/network` | 2 |
| SYS-04 | Elektrifikasi LAA | `engine/electrification` | 3 |
| SYS-05 | Stasiun dan Depo | `engine/stations` | 2 |
| SYS-06 | Persinyalan dan Interlocking | `engine/signaling` | 3 |
| SYS-07 | Armada dan Perawatan | `engine/fleet` | 4 |
| SYS-08 | Layanan dan Jadwal | `engine/services` | 4 |
| SYS-09 | Penumpang dan Kepuasan | `engine/passengers` | 6 |
| SYS-10 | Ekonomi dan Keuangan | `engine/economy` | 2 (min), 5 (penuh) |
| SYS-11 | Bencana, Gangguan, Mitigasi | `engine/events` | 3 (LAA), 6 (penuh) |
| SYS-12 | Ekspansi Wilayah | `engine/regions` | 7 |
| SYS-13 | Simpan, Muat, Validasi | `engine/save` + IndexedDB | 1 |
| SYS-14 | UI dan Rendering | `ui`, `render`, `store` | 1 |

## 3. Kartu Sistem

### SYS-01 — Waktu dan Loop Simulasi
- **Tanggung jawab:** tick tetap 6 detik permainan, akumulator, kecepatan (0,5×–8×), jeda, kalender 24 jam/30 hari/12 bulan, hari kerja/akhir pekan, musim, penutupan bulan, RNG ber-seed, urutan pemanggilan subsistem per tick (TD §6).
- **Input:** `dtNyata` dari main thread; perintah `setSpeed`, `setPaused`, `loadState`.
- **Output:** `totalTick`, `timeOfDay`, `date`, `isMonthClose`, `isNewDay`, `season`; urutan tick ke semua sistem; state PRNG.
- **Bergantung pada:** tidak ada (sistem paling dasar).
- **Dipakai oleh:** semua sistem lain (SYS-02 sampai SYS-13) dan SYS-14 (via snapshot).

### SYS-02 — Peta dan Geodata
- **Tanggung jawab:** data statis wilayah (batas, medan, garis pantai, elevasi, jalan, rel referensi), zona penumpang (populasi, bobot perkotaan), profil risiko wilayah, stasiun warisan, serta layer peta statis di sisi tampilan.
- **Input:** berkas data hasil build (PMTiles/GeoJSON + `sources.json`) per wilayah; `unlockRegion` dari SYS-12 (memicu pemuatan data).
- **Output:** `RegionData` (zona, medan per poligon, titik zona, daftar stasiun warisan) untuk engine; data layer peta untuk SYS-14; fungsi jarak/koordinat.
- **Bergantung pada:** tidak ada (data baca-saja).
- **Dipakai oleh:** SYS-03 (faktor medan, biaya), SYS-09 (zona & akses), SYS-11 (profil risiko, elevasi banjir), SYS-12 (daftar wilayah & izin), SYS-14 (peta).

### SYS-03 — Jaringan Rel dan Konstruksi
- **Tanggung jawab:** graf rel, segmen, node, wesel, validasi topologi & geometri, snapping (bersama modul geometri), biaya dan waktu konstruksi, proyek konstruksi, upgrade single→double, pembongkaran, versi jaringan (`networkVersion`). Blok sinyal dibentuk oleh SYS-06 dari segmen selesai (F-29); SYS-03 tidak membentuk blok.
- **Input:** perintah `buildTrack`, `upgradeTrack`, `demolishTrack` (dari SYS-14); faktor medan dari SYS-02; pengali kesulitan dari SYS-10; waktu dari SYS-01; kas (via SYS-10).
- **Output:** `network` (nodes, segments, switches), `networkVersion`, `projects`, event `segmentBuilt`, `projectCompleted`, `networkChanged`; daftar segmen per koridor untuk SYS-06.
- **Bergantung pada:** SYS-01 (waktu), SYS-02 (medan), SYS-10 (harga, kas, pengali).
- **Dipakai oleh:** SYS-04 (segmen untuk LAA), SYS-05 (koneksi stasiun/depo), SYS-06 (topologi blok), SYS-08 (validasi layanan), SYS-09 (waktu tempuh), SYS-11 (segmen terdampak), SYS-14 (gambar rel).

### SYS-04 — Elektrifikasi LAA
- **Tanggung jawab:** pemasangan LAA per segmen, gardu traksi (radius 12 km), validasi konektivitas LAA, perawatan LAA, gangguan LAA, sensor LAA, status `powerOut` per segmen, `validateServiceElectrification`.
- **Input:** `network` dari SYS-03; perintah `buildLaa`, `buildGardu` dari SYS-14; pengali kesulitan dari SYS-10; waktu dari SYS-01.
- **Output:** `electrification` (segLaa, gardu, sensor, powerOut), daftar segmen KRL yang valid/tidak, biaya perawatan LAA ke SYS-10; event `laaBuilt`, `laaPowerOut`, `laaRestored`.
- **Bergantung pada:** SYS-01, SYS-02 (lokasi), SYS-03 (segmen), SYS-10 (biaya).
- **Dipakai oleh:** SYS-08 (validasi layanan KRL), SYS-06 (blok tidak dapat dilalui KRL saat `powerOut`), SYS-11 (gangguan LAA), SYS-14 (layer LAA, panel konstruksi).

### SYS-05 — Stasiun dan Depo
- **Tanggung jawab:** stasiun (nama, lokasi, moda, jalur platform, siding, fasilitas, kapasitas, kondisi, kepadatan, antrean), upgrade, renovasi, jual, depo (kapasitas, slot), koneksi stasiun–depo, kebijakan platform, waktu dwell dasar.
- **Input:** perintah `buildStation`, `upgradeStation`, `buildDepot`, `sellStation` (SYS-14); `network` (SYS-03); antrean penumpang dari SYS-09; kas (SYS-10); waktu (SYS-01); bencana (SYS-11).
- **Output:** `stations`, `depots`, `platformCapacity`, `queueCapacity`, `dwellSec` untuk SYS-08; biaya perawatan & gaji ke SYS-10; data kepadatan untuk SYS-14 & SYS-09; event `stationBuilt`, `stationUpgraded`.
- **Bergantung pada:** SYS-01, SYS-03 (koneksi & posisi), SYS-10 (biaya), dan sebagian SYS-09 (antrean — kontrak data, bukan pemanggilan).
- **Dipakai oleh:** SYS-06 (jalur platform & blok stasiun), SYS-07 (depo untuk parkir/perawatan), SYS-08 (stasiun dalam layanan), SYS-09 (akses & antrean), SYS-11 (dampak banjir/gempa), SYS-14.

### SYS-06 — Persinyalan dan Interlocking
- **Tanggung jawab:** pembentukan blok, status occupancy, aspek sinyal, reservasi/pelepasan rute, penguncian wesel (interlocking), manajer rute otomatis, prioritas, persilangan single track, mode degradasi, perhitungan kecepatan izin & pengereman.
- **Input:** `network` + `blocks` (SYS-03); `powerOut` (SYS-04); posisi kereta, panjang rangkaian, kecepatan (SYS-07), permintaan rute dari SYS-08 (trip/jadwal); kebijakan operasional (SYS-14 → state); waktu (SYS-01).
- **Output:** posisi kereta per tick (offset, blok) ke SYS-07/08/14; status blok, sinyal, rute, konflik, peringatan ke SYS-14 (PPKA); event `routeReserved`, `routeReleased`, `routeConflictResolved`, `signalPassedAtDanger`, `degradedMode`.
- **Bergantung pada:** SYS-01, SYS-03 (topologi), SYS-04 (listrik), data kereta dari SYS-07 & permintaan dari SYS-08 (kontrak per tick).
- **Dipakai oleh:** SYS-07 (gerak), SYS-08 (ketepatan jadwal), SYS-11 (gangguan sinyal), SYS-14 (PPKA & posisi kereta).

### SYS-07 — Armada dan Perawatan
- **Tanggung jawab:** pasar armada, pembelian/penjualan, komposisi, status rangkaian, pengiriman, kondisi teknis, reliability efektif, umur, perawatan, cadangan, penugasan ke layanan (bersama SYS-08), energi (km × konsumsi × tarif).
- **Input:** perintah `buyTrainSet`, `sellTrainSet`, `setComposition`, `sendMaintenance`, `assignService`; tick & waktu (SYS-01); posisi/gerak dari SYS-06; depo (SYS-05); kas & pajak/biaya (SYS-10); kejadian mogok (SYS-11).
- **Output:** daftar rangkaian & statistik (kapasitas, kenyamanan, kecepatan, status) untuk SYS-08/SYS-09/SYS-06; biaya perawatan, gaji rangkaian, energi, nilai aset ke SYS-10; data kereta ke SYS-14; event `trainDelivered`, `trainFailed`, `maintenanceDone`, `trainSold`.
- **Bergantung pada:** SYS-01, SYS-05 (depo), SYS-10 (biaya/pengali), SYS-08 (layanan), SYS-06 (gerak).
- **Dipakai oleh:** SYS-06, SYS-08, SYS-09 (kapasitas & kenyamanan), SYS-10 (aset & biaya), SYS-11 (mogok), SYS-14.

### SYS-08 — Layanan dan Jadwal
- **Tanggung jawab:** definisi layanan (moda, stasiun, jam operasi, headway, rangkaian, tarif), validasi layanan, jadwal/trip, status perjalanan, simpangan jadwal, ketepatan, pengalihan rute saat gangguan.
- **Input:** perintah `createService`, `updateService`, `deleteService`, `setPolicy`; `network` & validasi LAA (SYS-03/04); stasiun & dwell (SYS-05); rangkaian aktif (SYS-07); reservasi rute (SYS-06); gangguan (SYS-11); waktu (SYS-01).
- **Output:** `services`, `trips`, permintaan rute ke SYS-06, kecepatan izin permintaan ke SYS-07; jadwal & simpangan ke SYS-09/SYS-10 (ketepatan) dan SYS-14; event `tripStarted`, `tripDelayed`, `tripCancelled`, `tripCompleted`.
- **Bergantung pada:** SYS-01, SYS-03, SYS-04, SYS-05, SYS-06, SYS-07, SYS-11 (kontrak data).
- **Dipakai oleh:** SYS-06, SYS-07, SYS-09, SYS-10 (pendapatan & ketepatan subsidi), SYS-14.

### SYS-09 — Penumpang dan Kepuasan
- **Tanggung jawab:** bangkitan perjalanan per zona, akses stasiun, pilihan rute & cache, antrean peron per tujuan, naik/turun, kapasitas, load factor, kepuasan masyarakat per wilayah, statistik penumpang.
- **Input:** zona & medan (SYS-02); layanan, jadwal, headway, tarif (SYS-08, SYS-10); kapasitas kereta & kenyamanan (SYS-07); kapasitas peron & fasilitas (SYS-05); kepadatan dari SYS-05; lonjakan & gangguan (SYS-11); waktu (SYS-01).
- **Output:** jumlah naik/turun per stasiun/layanan, penumpang-km, load factor, antrean (ke SYS-05), ketepatan input (dari SYS-08) → kepuasan (ke SYS-10 untuk subsidi & pertumbuhan), statistik ke SYS-14; event `demandSurge`, `queueOverflow`, `satisfactionChanged`.
- **Bergantung pada:** SYS-01, SYS-02, SYS-05, SYS-07, SYS-08, SYS-10 (tarif), SYS-11.
- **Dipakai oleh:** SYS-05 (antrean & kepadatan), SYS-10 (tiket, subsidi, iklan, sewa, pertumbuhan), SYS-11 (lonjakan), SYS-14.

### SYS-10 — Ekonomi dan Keuangan
- **Tanggung jawab:** kas, buku besar per kategori, penutupan bulanan, pengeluaran & pendapatan, amplop anggaran, pinjaman/bunga/batas utang, auto-pinjam, krisis/bangkrut, subsidi, kontrak, kebijakan tarif, pengali kesulitan, opsi Sandbox ekonomi, nilai buku & jual aset, laporan bulanan.
- **Input:** transaksi dari semua sistem (konstruksi, armada, LAA, stasiun, penumpang, bencana, kontrak); perintah `takeLoan`, `repayLoan`, `acceptContract`, `setPolicy` tarif; waktu (SYS-01).
- **Output:** kas & pengali kesulitan ke semua sistem; status krisis/bangkrut; laporan bulanan & ringkasan keuangan; tarif & subsidi ke SYS-09; `gameOver` event ke SYS-14.
- **Bergantung pada:** SYS-01, data penumpang/ketepatan (SYS-09, SYS-08), data aset (SYS-03/04/05/07), kejadian (SYS-11).
- **Dipakai oleh:** semua sistem yang butuh uang/pengali; SYS-14 (Financial Dashboard).

### SYS-11 — Bencana, Gangguan, Mitigasi
- **Tanggung jawab:** musim & profil risiko wilayah, undian kejadian per tick, kejadian aktif (banjir, longsor, gempa, LAA, rel, mogok, lonjakan, sinyal), dampak jadwal/pendapatan/kepuasan/biaya, mitigasi dan efeknya, riwayat & prakiraan.
- **Input:** profil risiko & elevasi (SYS-02); segmen, stasiun, LAA (SYS-03/04/05); armada & reliability (SYS-07); waktu & musim (SYS-01); kas/pengali (SYS-10); perintah `buildMitigation`.
- **Output:** status segmen (closed/speedLimit/powerOut), stasiun tergenang, kereta mogok, lonjakan permintaan; biaya kejadian ke SYS-10; dampak kepuasan ke SYS-09; peringatan & riwayat ke SYS-14; event `disasterStarted`, `disasterEnded`, `disruptionStarted`, `surgeStarted`.
- **Bergantung pada:** SYS-01, SYS-02, SYS-03, SYS-04, SYS-05, SYS-07, SYS-10.
- **Dipakai oleh:** SYS-06 (degradasi/penutupan blok), SYS-08 (pembatalan/pengalihan), SYS-09 (lonjakan & kepuasan), SYS-10 (biaya), SYS-14 (panel).

### SYS-12 — Ekspansi Wilayah
- **Tanggung jawab:** daftar wilayah, status terkunci/terbuka, harga izin (pengali kesulitan), pembukaan wilayah (memicu muat data SYS-02), stasiun warisan & akuisisi, tawaran kontrak pemerintah daerah (opsional).
- **Input:** perintah `unlockRegion`, `acquireInheritance`; kas & pengali (SYS-10); daftar wilayah & data (SYS-02); waktu (SYS-01).
- **Output:** `regions.unlocked`, stasiun warisan diakuisisi (ke SYS-05), event `regionUnlocked` (ke SYS-02/14), `inheritanceAcquired`; sinyal `regionDataLoaded` ke SYS-09/SYS-11.
- **Bergantung pada:** SYS-01, SYS-02, SYS-10.
- **Dipakai oleh:** SYS-02 (pemuatan wilayah), SYS-09/SYS-11 (wilayah aktif), SYS-14 (Region Panel).

### SYS-13 — Simpan, Muat, Validasi
- **Tanggung jawab:** serialisasi state, skema & versi, migrasi, checksum, invariant validasi, autosave, slot manual, quick save, ekspor/impor, pemulihan setelah crash.
- **Input:** permintaan `requestSave(slot)`, `requestLoad(slot)` dari SYS-14; state dari semua sistem saat batas tick.
- **Output:** data save (gzip JSON) ke IndexedDB; `loadState` ke semua sistem; error/migrasi ke SYS-14.
- **Bergantung pada:** semua sistem (membaca state); **tidak ada sistem yang bergantung pada SYS-13 untuk logika simulasi** (hanya data).
- **Dipakai oleh:** SYS-14 (Save & Load, Main Menu).

### SYS-14 — UI dan Rendering
- **Tanggung jawab:** 14 layar/panel, HUD, kamera, layer peta, 3D kereta, picking, notifikasi, format angka, pengaturan, input pemain, mengirim `Command` ke Worker, menerima snapshot/event.
- **Input:** snapshot/event dari Worker; data peta statis dari SYS-02; input keyboard/mouse.
- **Output:** perintah ke engine (semua perintah di TD §5.1); state UI lokal (panel terbuka, pilihan).
- **Bergantung pada:** semua sistem secara tidak langsung (hanya lewat snapshot/perintah; tidak memanggil fungsi engine).

## 4. Matriks Dependensi

Baris = sistem yang **bergantung pada**; kolom = sistem yang **dipakai**. `D` = dependensi langsung (data/fungsi), `K` = kontrak (data timbal balik lewat tick/event), `—` = tidak ada.

| ↓ bergantung / dipakai → | 01 | 02 | 03 | 04 | 05 | 06 | 07 | 08 | 09 | 10 | 11 | 12 | 13 | 14 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| SYS-01 Waktu | — | | | | | | | | | | | | | |
| SYS-02 Peta | | — | | | | | | | | | | D* | | |
| SYS-03 Jaringan | D | D | — | | | | | | | D | | | | |
| SYS-04 LAA | D | D | D | — | | | | | | D | | | | |
| SYS-05 Stasiun | D | | D | | — | | | | K | D | | | | |
| SYS-06 Sinyal | D | | D | D | | — | K | K | | | | | | |
| SYS-07 Armada | D | | | | D | K | — | K | | D | | | | |
| SYS-08 Layanan | D | | D | D | D | K | K | — | | | D | | | |
| SYS-09 Penumpang | D | D | | | K | | D | D | — | D | D | | | |
| SYS-10 Ekonomi | D | | D | D | D | | D | D | D | — | D | | | |
| SYS-11 Bencana | D | D | D | D | D | | D | | K | D | — | | | |
| SYS-12 Ekspansi | D | D | | | | | | | | D | | — | | |
| SYS-13 Simpan | semua (baca state) | | | | | | | | | | | | — | |
| SYS-14 UI | semua (via snapshot/perintah) | | | | | | | | | | | | D | — |

\* SYS-02 menerima permintaan muat wilayah dari SYS-12 (dipicu perintah pemain di SYS-14 melalui SYS-12): `regionUnlocked` → SYS-02 memuat data → `regionDataLoaded`. Itu bukan ketergantungan logika.

**Urutan topologis pembangunan (tidak boleh dilanggar):**
`SYS-01 → SYS-02 → SYS-10(min) → SYS-03 → SYS-05 → SYS-04 → SYS-06 → SYS-07 → SYS-08 → SYS-09 → SYS-11 → SYS-12 → SYS-13 (dibangun bertahap sejak Fase 1) → SYS-14 (dibangun bertahap sejak Fase 1)`.

Catatan: SYS-13 dan SYS-14 adalah sistem "lintas fase"; keduanya ada sejak Fase 1 dan diperluas di setiap fase.

## 5. Invarian Sistem dan Validasi State

Dipakai oleh `deserialize` SYS-13, uji unit, dan pengecekan runtime (mode debug). Daftar ini juga dirujuk TD §9.3.

| ID | Invarian |
|---|---|
| INV-01 | `totalTick` bilangan bulat ≥ 0; `totalTick` naik tepat 1 per tick. |
| INV-02 | Setiap segmen merujuk ke dua node yang ada; setiap ujung segmen terhubung ke node; tidak ada segmen menggantung kecuali bertipe buffer di ujung jalur. |
| INV-03 | Setiap stasiun berada di dalam wilayah terbuka; nama stasiun tidak kosong. |
| INV-04 | Setiap segmen LAA aktif merujuk segmen rel aktif yang ada dan memiliki gardu aktif dalam jarak rel ≤ 12 km. |
| INV-05 | Setiap layanan merujuk stasiun yang ada dan moda yang sama; KRL hanya pada layanan dengan LAA lengkap. |
| INV-06 | Setiap rangkaian aktif merujuk layanan yang ada; jumlah rangkaian per layanan ≥ minimum jadwal. |
| INV-07 | Setiap blok dimiliki paling banyak satu rute; setiap rute merujuk blok dan kereta yang ada; tidak ada dua rute aktif yang berbagi blok atau wesel. |
| INV-08 | Tidak ada dua kereta menempati blok yang sama pada waktu yang sama. |
| INV-09 | Setiap wesel terkunci oleh paling banyak satu rute; posisi wesel saat dikunci sama dengan posisi yang diminta rute. |
| INV-10 | Antrean penumpang tidak negatif; jumlah penumpang di kereta ≤ kapasitas kereta; total penumpang perjalanan tidak melebihi bangkitan. |
| INV-11 | Kas, utang, dan nilai aset adalah angka hingga (bilangan bulat rupiah, |x| < 2^53). |
| INV-12 | Utang ≥ 0; batas utang = persentase × aset bersih (min Rp5 T) kecuali saat krisis karena aset negatif. |
| INV-13 | Semua ID referensi (stasiun, layanan, rangkaian, segmen, gardu, blok, kejadian) ada; tidak ada ID ganda. |
| INV-14 | State PRNG ada dan valid (dua word 32-bit); seed tersimpan. |
| INV-15 | `schemaVersion` sama dengan versi yang dikenal; bila lebih lama, migrasi sudah dijalankan sebelum validasi. |
| INV-16 | Kejadian aktif merujuk wilayah terbuka; durasi tersisa ≥ 0. |
| INV-17 | Ringkasan bulanan di `history` maksimum 120 entri; total pendapatan/pengeluaran bulan lalu sama dengan penjumlahan buku besar bulan itu (selisih pembulatan ≤ 1 rupiah per pos). |

## 6. Event Domain Internal

Event dikirim ke UI lewat snapshot (`events`) dan dicatat di log internal (untuk riwayat/notifikasi). Event internal engine memakai pola pengamat sederhana (callback) atau antrean event di state; tidak ada EventEmitter global.

| Event | Sumber | Penerima utama | Isi penting |
|---|---|---|---|
| `projectCompleted` | SYS-03/04/05 | SYS-06, SYS-10, SYS-14 | jenis proyek, id, tick |
| `networkChanged` | SYS-03 | SYS-06, SYS-08, SYS-09 | `networkVersion` |
| `laaPowerOut` / `laaRestored` | SYS-04 | SYS-06, SYS-08, SYS-14 | segmen, durasi |
| `routeConflictResolved` | SYS-06 | SYS-08, SYS-14 | kereta, blok, prioritas |
| `degradedMode` | SYS-06/11 | SYS-08, SYS-14 | area, durasi |
| `trainDelivered` / `trainFailed` / `maintenanceDone` | SYS-07 | SYS-08, SYS-10, SYS-14 | rangkaian, jenis |
| `tripStarted` / `tripDelayed` / `tripCancelled` / `tripCompleted` | SYS-08 | SYS-10, SYS-14 | trip, simpangan |
| `queueOverflow` | SYS-09 | SYS-14 | stasiun, kepadatan |
| `satisfactionChanged` | SYS-09 | SYS-10 | wilayah, nilai |
| `disasterStarted` / `disasterEnded` / `disruptionStarted` / `disruptionEnded` / `surgeStarted` | SYS-11 | SYS-06, SYS-08, SYS-09, SYS-10, SYS-14 | jenis, lokasi, durasi |
| `monthClosed` | SYS-10 | SYS-14, SYS-13 (autosave) | laporan bulanan |
| `crisis` / `bankrupt` | SYS-10 | SYS-14 | status |
| `regionUnlocked` / `inheritanceAcquired` | SYS-12 | SYS-02, SYS-05, SYS-14 | wilayah, biaya |
| `autosaveRequested` | SYS-01/10 | SYS-13 | alasan (harian/bulanan) |

## 7. Kontrak Data Kunci (Struktur Ringkas)

| Kontrak | Dari → ke | Isi minimum |
|---|---|---|
| `NetworkView` | SYS-03 → SYS-04/05/06/08/09 | segmen (id, a, b, panjang, jalur, kecepatan izin, status, kondisi), node, versi |
| `ElectrificationView` | SYS-04 → SYS-06/08 | segmen ber-LAA, segmen `powerOut`, gardu |
| `StationView` | SYS-05 → SYS-06/08/09 | jalur platform, kebijakan platform, dwell, kapasitas, kepadatan |
| `TrainView` | SYS-07 → SYS-06/08/09 | id, jenis, panjang, kapasitas, kecepatan maks, kenyamanan, status, reliability |
| `TripRequest` | SYS-08 → SYS-06 | kereta, blok tujuan, stasiun berikutnya, prioritas, jadwal |
| `SignalStatus` | SYS-06 → SYS-08/14 | status blok, rute, sinyal turunan, posisi kereta |
| `DemandInput` | SYS-02/08/10 → SYS-09 | zona, layanan, headway, tarif |
| `PassengerResult` | SYS-09 → SYS-05/10/14 | naik/turun, antrean, penumpang-km, kepuasan |
| `Transaction` | semua → SYS-10 | `{ source, category, amount, tick }` (pendapatan/pengeluaran) |
| `AssetValue` | SYS-03/04/05/07 → SYS-10 | nilai buku per aset |
| `Command` | SYS-14 → engine | lihat TD §5.1 |
| `Snapshot` | engine → SYS-14 | lihat TD §5.2 |

## 8. Aturan Kepemilikan Data (Single Source of Truth)

| Data | Pemilik (penulis) | Pembaca |
|---|---|---|
| Waktu, kalender, PRNG | SYS-01 | semua |
| Data statis wilayah & zona | SYS-02 | SYS-03, SYS-09, SYS-11, SYS-12 |
| Graf rel, segmen, proyek | SYS-03 | SYS-04, 05, 06, 08, 09, 11, 14 |
| LAA, gardu, powerOut | SYS-04 | SYS-06, 08, 11, 14 |
| Stasiun, depo | SYS-05 | SYS-06, 07, 08, 09, 11, 14 |
| Blok, rute, sinyal, kunci wesel | SYS-06 | SYS-08, 14 |
| Rangkaian, kondisi, perawatan | SYS-07 | SYS-06, 08, 09, 10, 11, 14 |
| Layanan, trip, jadwal | SYS-08 | SYS-06, 07, 09, 10, 14 |
| Antrean, kepuasan, statistik penumpang | SYS-09 | SYS-05, 10, 14 |
| Kas, buku besar, utang, laporan | SYS-10 | semua (alkas & pengali), 14 |
| Kejadian aktif, mitigasi, riwayat | SYS-11 | SYS-06, 08, 09, 10, 14 |
| Wilayah terbuka, stasiun warisan | SYS-12 | SYS-02, 05, 09, 11, 14 |
| Save & metadata | SYS-13 | SYS-14 |
| Kamera, panel, pilihan UI | SYS-14 | SYS-14 saja |

Aturan: sistem lain **tidak** menulis langsung ke data milik sistem lain; mereka memanggil fungsi domain pemilik atau mengirim event. Pengecualian yang diizinkan (terdokumentasi): SYS-08 memanggil `boardAlight` di SYS-05/SYS-09 saat dwell; SYS-09 menulis antrean ke SYS-05 lewat fungsi `pushQueue`; SYS-10 hanya mencatat transaksi lewat `recordTransaction`.

## 9. Dependensi Non-Sistem

| Dependensi | Dipakai oleh | Catatan |
|---|---|---|
| Data OpenStreetMap (Geofabrik) → PMTiles/GeoJSON | SYS-02, SYS-14 | Statis, diolah saat build; atribusi ODbL wajib; lisensi dicatat di `sources.json` |
| Data populasi GHS-POP R2023A (EC JRC) → GeoJSON zona | SYS-02, SYS-09 | CC BY 4.0; sitasi Schiavina dkk. (2023), DOI 10.2905/2FF68A52-5B5B-4A22-8F40-C41DA8332CFE; sebutkan perubahan |
| Data elevasi Copernicus DEM GLO-30 Public → GeoJSON titik sampel | SYS-02, SYS-03 | Lisensi Copernicus DEM GLO-30 Public; teks atribusi © DLR/Airbus wajib; cadangan SRTM (NASA, CC0) |
| `balance.ts` | semua sistem engine | Satu sumber angka; tidak diimpor oleh `ui` kecuali untuk label |
| `types.ts` | engine, worker, render (tipe), ui | Tipe domain bersama; tidak berisi logika |
| Web Worker, `structuredClone`, Transferable | SYS-01, SYS-14 | Browser modern |
| `CompressionStream` | SYS-13 | Fallback tanpa kompresi |
| `crypto.subtle` | SYS-13 | Fallback FNV-1a |
| IndexedDB (`idb`) | SYS-13 | Save game, preferensi UI (`settings`), dan metadata. `localStorage` hanya untuk penanda `sessionActive` dan fallback preferensi UI ringan ≤ 4 KB (kunci `nt.uiPrefsFallback`); state simulasi, save, dan data besar tidak disimpan di `localStorage` |
| MapLibre GL JS | SYS-14 | Peta, kamera, layer |
| Three.js | SYS-14 | Custom layer 3D; fallback 2D |
| React, Zustand, Vite | SYS-14, build | Hanya UI & tooling |

## 10. Risiko Ketergantungan dan Mitigasi

| Risiko | Uraian | Mitigasi |
|---|---|---|
| Siklus ketergantungan | SYS-06 ↔ SYS-08, SYS-09 ↔ SYS-05, SYS-11 ↔ SYS-09 | Kontrak data lewat fungsi domain & event; urutan tick tetap (TD §6); aturan impor ditegakkan lint |
| Perubahan kontrak memecah sistem lain | Perubahan bentuk `TrainView`/`NetworkView` | Tipe di `types.ts`; uji integrasi per kontrak; perubahan kontrak wajib memperbarui dokumen ini |
| Sistem awal mengimpor sistem akhir | SYS-03 memanggil SYS-09 | Aturan urutan topologis §4; lint batas modul |
| Data ganda (mis. kapasitas di SYS-05 dan SYS-09) | Angka tidak sinkron | Kepemilikan data §8; nilai kapasitas hanya dihitung di SYS-05/SYS-07 lalu dibaca |
| Inisialisasi wilayah baru | SYS-12 membuka wilayah sebelum SYS-02 memuat data | Urutan: `regionUnlocked` → muat data → `regionDataLoaded` → SYS-09/SYS-11 aktif; state `loading` mencegah tick memakai data kosong |
| Simpan saat sistem setengah selesai | State tidak konsisten | Serialisasi hanya pada batas tick; `validateState` memeriksa INV-01–17 |

## 11. Kesesuaian dengan Dokumen Lain

| Rujukan | Kesesuaian |
|---|---|
| GDD §21 (FR-01–FR-48) | Setiap FR dipetakan ke sistem di atas dan diuji di ROAD |
| TD §6 (urutan tick) | Urutan langkah tick mengikuti kepemilikan data §8 |
| TD §9.3 | Validasi state memakai INV-01–17 |
| ROAD | Urutan fase mengikuti urutan topologis §4 dan kolom "Fase pertama" §2 |
| BAL | Nilai yang menjadi input sistem (biaya, laju, kapasitas) bersumber dari BAL; tidak ada angka baru di dokumen ini |

---

*Dokumen ini tidak menambah fitur. Semua isi adalah penjelasan hubungan antarsistem yang sudah ditetapkan di GDD, TD, BAL, dan ROAD.*
