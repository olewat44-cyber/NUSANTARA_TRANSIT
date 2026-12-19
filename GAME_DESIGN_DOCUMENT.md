# NUSANTARA TRANSIT — GAME DESIGN DOCUMENT (GDD) FINAL v1.0

| Item | Nilai |
|---|---|
| Nama proyek | NUSANTARA TRANSIT |
| Versi dokumen | 1.0 (FINAL) — tahap perencanaan |
| Tanggal | 18 Desember 2026 |
| Status proyek | Phase 0 (Game Design & Technical Planning). Phase 1 BELUM dimulai. |
| Genre | Simulasi manajemen transportasi kereta api, berbasis web (browser desktop) |
| Platform | Browser desktop: Chrome dan Edge versi modern (≥ 110); fallback 2D untuk perangkat lemah (Q-15). Tanpa aplikasi native. |
| Bahasa | Indonesia (id-ID) |
| Dokumen terkait | `TECHNICAL_DESIGN.md`, `GAME_BALANCING.md`, `DEVELOPMENT_ROADMAP.md`, `SYSTEM_DEPENDENCIES.md`, `OPEN_QUESTIONS.md` |

## Cara Membaca Dokumen Ini

- **Label status fitur**
  - `[WAJIB]` — fitur wajib untuk rilis v1.0.
  - `[OPSIONAL]` — fitur pendukung v1.0; boleh ditunda bila jadwal atau performa menuntut.
  - `[FUTURE]` — rencana setelah v1.0. Tidak dikerjakan di v1.0.
  - `[PROPOSED]` — keputusan desain yang belum disetujui. Perlu persetujuan pemilik proyek. Semua usulan tercatat juga di `OPEN_QUESTIONS.md`.
- **Satuan uang**: `T` = triliun rupiah, `M` = miliar rupiah, `jt` = juta rupiah. Semua angka biaya dan pendapatan adalah **estimasi gameplay**, bukan data resmi.
- **Satuan waktu**: jam permainan ditulis `HH:MM`; "hari" dan "bulan" selalu berarti hari/bulan permainan kecuali disebut "nyata".
- **ID sistem**: `SYS-01` sampai `SYS-14`. Definisi lengkap ada di `SYSTEM_DEPENDENCIES.md`.
- **ID kebutuhan**: `FR-xx` (functional requirement). Matriks keterlacakan ada di §21.

---

## 1. Ringkasan Eksekutif dan Konsep Game

### 1.1 Visi

NUSANTARA TRANSIT adalah game simulasi manajemen transportasi berbasis web. Pemain berperan sebagai direktur perusahaan transportasi. Pemain membangun, mengoperasikan, dan mengembangkan jaringan kereta api di Indonesia, mulai dari wilayah Jakarta Raya hingga provinsi lain.

Pemain tidak menggambar kereta secara langsung. Pemain membuat keputusan: di mana membangun rel, kapan memasang listrik aliran atas, berapa banyak rangkaian yang dibeli, seberapa sering kereta berjalan, dan bagaimana menghadapi banjir, longsor, serta lonjakan penumpang. Simulasi lalu menjalankan konsekuensi keputusan itu [WAJIB].

### 1.2 Inspirasi dan Identitas

| Inspirasi | Yang diambil | Yang TIDAK diambil |
|---|---|---|
| Transport Fever 2 | Rantai pembangunan rel, manajemen armada, ekonomi perusahaan | Simulasi 3D berat, moda jalan/jalur laut/udara |
| Cities: Skylines | Rasa memiliki kota, data wilayah, layanan publik | Membangun kota itu sendiri, agen warga individual |
| Mini Metro | Kesederhanaan membaca jaringan, fokus pada alur penumpang | Gaya abstrak tanpa biaya dan tanpa infrastruktur nyata |

Identitas NUSANTARA TRANSIT:
1. **Peta Indonesia nyata** dengan gaya datar putih-hijau (flat map), bukan citra satelit.
2. **Operasional rel yang serius**: jalur tunggal/ganda, wesel, blok sinyal, interlocking, LAA, dan diagram PPKA.
3. **Konteks Indonesia**: wilayah, risiko bencana per daerah, tarif, subsidi pemerintah, armada KRL dan KAJJ.
4. **Ramah komputer kelas rendah**: simulasi dipisah dari tampilan, penumpang disimulasikan secara agregat, kereta 3D low-poly.

### 1.3 Prinsip Desain

| Prinsip | Arti praktis |
|---|---|
| Simulasi deterministik | Tick tetap, RNG ber-seed. Hasil sama untuk input dan seed yang sama. |
| Simulasi terpisah dari tampilan | Inti simulasi berjalan di Web Worker. Tampilan hanya membaca snapshot. |
| Modular | Setiap sistem (`SYS-xx`) punya batas tanggung jawab dan kontrak data yang jelas. |
| Bertahap | Setiap fase roadmap menghasilkan sesuatu yang dapat diuji, bukan sekadar UI. |
| Tidak ada angka "resmi" palsu | Semua angka biaya diberi label estimasi gameplay dan dapat diubah di satu berkas parameter. |

### 1.4 Ruang Lingkup v1.0

| Termasuk v1.0 [WAJIB] | Tidak termasuk v1.0 [FUTURE] |
|---|---|
| Peta Indonesia datar + zoom/rotate/tilt | Tampilan satelit sebagai tampilan utama |
| Rel single/double track, wesel, upgrade | Jalur rel bawah tanah otomatis, pensinyalan moving-block |
| LAA hybrid (pilih segmen) | Moda MRT, LRT, bus, kereta barang, feri, pesawat |
| Stasiun dengan jalur, kapasitas, fasilitas | Simulasi bangunan interior stasiun |
| Sinyal blok otomatis + diagram PPKA | Pengaturan lampu sinyal manual per sinyal |
| Armada KRL Commuter Line + KAJJ | Moda lain dan kereta listrik untuk KAJJ pada v1 |
| Penumpang agregat dengan OD dan waktu sibuk | NPC 3D individual berjalan |
| Ekonomi perusahaan, utang, subsidi, laporan bulanan | Pasar saham, pemegang saham lain, merger |
| Bencana/gangguan per wilayah + mitigasi | Bencana buatan pemain, perang, epidemi |
| Ekspansi wilayah berizin | Peta dunia di luar Indonesia |
| Sandbox dan Normal dengan 3 kesulitan | Multiplayer, cloud save |
| Save manual + autosave + slot ganda (IndexedDB) | Sinkronisasi akun daring |

### 1.5 Struktur Sistem Permainan (Ringkas)

```
                 ┌──────────────────────────── SYS-14 UI & Rendering ───────────────────────────┐
                 │  Main Menu · HUD · Panel Konstruksi · PPKA · Keuangan · Statistik · Events   │
                 └───────────────▲───────────────────────────────┬──────────────────────────────┘
                                 │ snapshot 10 Hz + events       │ perintah pemain (queue)
                 ┌───────────────┴───────────────────────────────▼──────────────────────────────┐
                 │                        INTI SIMULASI (Web Worker, deterministik)             │
                 │  SYS-01 Waktu ─┬─ SYS-03 Jaringan Rel ─ SYS-04 LAA ─ SYS-05 Stasiun           │
                 │                ├─ SYS-06 Sinyal/Interlocking ─ SYS-08 Layanan & Jadwal        │
                 │                ├─ SYS-07 Armada & Perawatan                                   │
                 │                ├─ SYS-09 Penumpang ─ SYS-11 Bencana & Gangguan                │
                 │                ├─ SYS-10 Ekonomi & Keuangan                                   │
                 │                └─ SYS-12 Ekspansi Wilayah · SYS-13 Simpan/Muat               │
                 └──────────────────────────────▲───────────────────────────────────────────────┘
                                                │ data wilayah, zona, medan (statis)
                                    SYS-02 Peta & Geodata (OSM olahan, GeoJSON/PMTiles)
```

---

## 2. Visual, Peta, dan Kamera (SYS-02, SYS-14)

### 2.1 Sumber dan Bentuk Peta

- Peta memakai **data geografis nyata Indonesia** dari sumber terbuka (Q-05) [WAJIB]. Setiap sumber dicatat terpisah beserta lisensi, atribusi, cakupan, dan batas penggunaannya:

| Data | Sumber | Cakupan | Format asli → format game | Lisensi | Atribusi wajib |
|---|---|---|---|---|---|
| Peta dasar (jalan, rel, perairan, bangunan, batas) | OpenStreetMap, ekstrak Geofabrik per wilayah | Indonesia; diolah per wilayah main | PBF → PMTiles (peta dasar) dan GeoJSON (layer) | ODbL 1.0 | "© OpenStreetMap contributors" + tautan lisensi; data turunan tetap ODbL |
| Populasi | GHS-POP R2023A (`GHS_POP_GLOBE_R2023A`), European Commission JRC | Global; grid 100 m (Mollweide) atau 3 detik busur (WGS84); epoch 2020 | GeoTIFF → GeoJSON sel zona | CC BY 4.0 | Sitasi Schiavina dkk. (2023), DOI 10.2905/2FF68A52-5B5B-4A22-8F40-C41DA8332CFE; sebutkan perubahan (agregasi ke zona) |
| Elevasi | Copernicus DEM GLO-30 Public (ESA/Copernicus) | Global; sebagian tile negara tertentu tidak dirilis publik — dicek saat build data | GeoTIFF → GeoJSON titik sampel per segmen | Lisensi Copernicus DEM GLO-30 Public (bebas, termasuk komersial) | "© DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved"; bila diubah, tambahkan "produced using Copernicus WorldDEM-30 …" |
| Elevasi cadangan (bila tile GLO-30 tidak tersedia) | SRTM 1 arc-second / NASADEM (NASA/USGS) | Global 60°LU–56°LS | GeoTIFF → GeoJSON titik sampel | NASA: CC0 (domain publik); sitasi disarankan | "NASA/USGS SRTM" |

Aturan penggunaan data (Q-05):
1. Atribusi tampil di pojok peta dan menu Kredit. Atribusi tidak boleh menyiratkan dukungan pemilik data.
2. Setiap sumber dicatat dalam berkas metadata terstruktur `sources.json` per wilayah (field: `id`, `nama`, `versi`, `url`, `lisensi`, `teksAtribusi`, `cakupan`, `formatAsli`, `perubahan`, `tanggalUnduh`). Sumber tanpa lisensi jelas tidak boleh dipakai.
3. Data OSM turunan berlisensi ODbL dan disimpan terpisah dari data lain. Data diunduh dan diolah saat build (Phase 1–2); game tidak mengunduh data saat berjalan.
4. Format data: terstruktur, modular per wilayah, dan dapat diperbarui (Q-06) — rincian di `TECHNICAL_DESIGN.md` §12.1.

- Game **tidak** memanggil tile server publik OSM saat bermain. Seluruh data peta dilayani dari aset statis aplikasi.
- Isi data peta minimum: garis pantai, batas provinsi dan kabupaten/kota, jalan raya, rel yang sudah ada (sebagai referensi, bukan milik pemain), kawasan hijau, kawasan perkotaan, perairan, dan titik stasiun referensi.
- Data dibagi per wilayah ekspansi. Saat game dimulai, hanya data **Jakarta Raya** yang dimuat. Data wilayah lain dimuat saat wilayah dibuka.

Batas wilayah main (definisi gameplay) — **DISETUJUI (Q-03): wilayah awal adalah Jabodetabek**:
- **Jakarta Raya** = DKI Jakarta + Kota Bekasi + Kota Depok + Kota Tangerang + Kota Tangerang Selatan + Kota Bogor + Kabupaten Bogor + Kabupaten Bekasi + Kabupaten Tangerang (wilayah Jabodetabek).
- Wilayah lain mengikuti batas provinsi (beberapa provinsi kecil digabung, lihat `GAME_BALANCING.md` §10).

### 2.2 Gaya Visual

| Elemen | Tampilan |
|---|---|
| Latar daratan | Putih (`#F7F9F7`–`#FFFFFF`) dengan sedikit tekstur grid halus pada zoom tinggi |
| Vegetasi | Hijau muda (`#C9E6C4`) hingga hijau sedang (`#9CCB93`) untuk hutan/taman |
| Perairan | Biru sangat muda (`#DDEEF5`), daratan tetap dominan |
| Jalan raya | Abu-abu (`#B8BDC2`), lebar mengikuti kelas jalan; jalan tol lebih tebal |
| Kawasan perkotaan | Poligon putih keabu-abuan sederhana (`#EDEFEA`) tanpa blok bangunan individual |
| Jalur rel pemain | Garis tegas biru tua (`#0F4C81`) untuk jalur ganda, biru muda untuk jalur tunggal; lebar bertambah saat zoom |
| LAA | Garis kuning-oranye putus-putus tipis di atas rel yang terelektrifikasi, plus ikon gardu traksi |
| Stasiun | Ikon khusus: kotak putih berbingkai biru dengan ikon kereta (SVG). Ukuran ikon tetap di layar (tidak membesar saat zoom) |
| Kereta | Model 3D low-poly berbentuk kotak (balok memanjang + kepala sedikit miring), warna per jenis armada; di 2D tampil sebagai persegi panjang berwarna |
| Label | Nama stasiun muncul saat zoom cukup dekat; nama wilayah saat zoom jauh |

- Tema gelap, citra satelit sebagai tampilan utama, dan tekstur foto **tidak dipakai** di v1.0 [WAJIB].
- Palet warna disimpan sebagai token desain di satu berkas agar mudah disesuaikan.

### 2.3 Kamera dan Navigasi

| Kemampuan | Spesifikasi |
|---|---|
| Tampilan awal | 2D datar (pitch 0°, bearing 0°) menghadap Jakarta Raya |
| Pan | Seret peta dengan tombol kiri; panah keyboard; klik-minimap |
| Zoom | Roda mouse dan tombol +/-. Rentang zoom 4–19 (skala MapLibre). Zoom awal 11. |
| Rotate | Tombol kanan + seret, atau `Shift` + seret, atau tombol rotasi. Rentang bebas 0–360°. |
| Tilt | Tombol tengah + seret, `Ctrl` + seret, atau tombol tilt. Rentang pitch 0–60°. Pitch 0° = mode 2D. |
| Reset kamera | Tombol "Kembali ke pandangan awal" (2D, Jakarta Raya) |
| Batas | Peta tidak dapat digeser keluar dari Indonesia; zoom dibatasi |

- Saat pitch = 0°, kereta digambar sebagai simbol 2D cepat. Saat pitch > 0°, kereta digambar sebagai model 3D low-poly. Peralihan memakai ambang histeresis (3D aktif di pitch ≥ 10°, kembali 2D di pitch ≤ 5°) agar tidak berkedip [PROPOSED: ambang].
- Detail implementasi rendering dan sinkronisasi kamera ada di `TECHNICAL_DESIGN.md` §8.

### 2.4 Kualitas Grafis dan Performa Tampilan

- Pengaturan kualitas: **Rendah / Sedang / Tinggi** (default: deteksi otomatis; bila tidak yakin, "Rendah").
  - Rendah: tanpa bayangan, kereta 3D sederhana, jumlah kereta 3D yang dirender dibatasi (yang di luar layar tidak dirender), zoom effect minimal.
  - Sedang: bayangan sederhana arah cahaya tetap, LAA digambar sebagai garis.
  - Tinggi: bayangan penuh, lebih banyak partikel/efek cuaca ringan.
- Target performa tampilan: 60 fps (target), minimal 30 fps pada komputer kelas rendah (GPU terintegrasi, RAM 8 GB) dengan 200 kereta aktif. Lihat `TECHNICAL_DESIGN.md` §10.

---

## 3. Sistem Waktu dan Loop Simulasi (SYS-01)

### 3.1 Skala Waktu

| Waktu nyata | Waktu permainan |
|---|---|
| 1 detik | 1 menit |
| 1 menit | 1 jam |
| 24 menit | 1 hari (24 jam) |
| 12 menit | 12 jam |
| 12 jam | 30 hari (1 bulan permainan) |
| 144 jam (6 hari) | 360 hari = 12 bulan = 1 tahun permainan |

- 1 bulan permainan = **30 hari** tetap. 1 tahun permainan = **12 bulan = 360 hari**.
- Kalender memakai hari dan tanggal permainan sederhana (Hari 1, Bulan 1, Tahun 1). Nama hari memakai Senin–Minggu. **Akhir pekan = Hari 6, 7, 13, 14, 20, 21, 27, 28 setiap bulan** (`hari mod 7 ∈ {6, 0}`); Hari 29–30 adalah hari kerja (profil penumpang berbeda).
- Nilai tukar: 1 tick = **6 detik permainan**. Pada kecepatan 1×, terjadi 10 tick per detik nyata. Pada 8×, 80 tick per detik nyata.

### 3.2 Kecepatan Simulasi

| Mode | Arti | Tick per detik nyata | 1 hari permainan dalam waktu nyata |
|---|---|---|---|
| Jeda (Pause) | Waktu berhenti total | 0 | — |
| 1× (Normal) | Standar | 10 | 24 menit |
| 2× | Cepat | 20 | 12 menit |
| 4× | Cepat sekali | 40 | 6 menit |
| 8× (Fast Forward maksimum) | Sangat cepat | 80 | 3 menit |
| Kustom | Slider 0,5×–8× | 5–80 | 48–3 menit |

- Semua tick adalah **6 detik permainan**, berapa pun kecepatannya. Kecepatan hanya mengubah seberapa sering tick dijalankan.
- Kecepatan diatur dari bilah atas (tombol Jeda/1×/2×/4×/8×) dan dari Settings (batas kecepatan maksimum). Nilai default batas maksimum: 8×.
- Saat dijeda: pemain tetap bisa menggeser kamera, membuka menu, merencanakan konstruksi, dan mengubah antrean perintah. Perintah yang dibutuhkan simulasi (mulai bangun, beli kereta, pasang tarif) baru berlaku pada tick berikutnya setelah simulasi berjalan kembali [WAJIB].

### 3.3 Cara Menjaga Konsistensi Waktu

Simulasi memakai **akumulator waktu tetap** (fixed timestep accumulator), bukan `requestAnimationFrame` langsung:

1. Worker simulasi menerima `dtNyata` (detik nyata sejak langkah sebelumnya), dibatasi maksimum 250 ms per langkah.
2. `waktuPermainanBertambah = dtNyata × kecepatan × 60` (detik permainan). Bila dijeda, `kecepatan = 0`.
3. Waktu permainan ditambahkan ke akumulator. Selama akumulator ≥ 6 detik permainan, jalankan satu tick penuh dan kurangi akumulator 6 detik.
4. Sisa akumulator (< 6 detik) dipakai pada langkah berikutnya. Tidak ada waktu yang hilang atau terhitung dua kali.
5. Perubahan kecepatan atau jeda hanya berlaku **di antara tick**, tidak di tengah tick. Posisi kereta, jadwal, dan timer konstruksi selalu dinyatakan dalam waktu permainan, sehingga hasil simulasi tidak bergantung pada fps tampilan.

**Browser kehilangan fokus atau tab disembunyikan** [PROPOSED: default ON]:
- Saat `document.hidden = true`, simulasi **otomatis dijeda** dan muncul notifikasi "Simulasi dijeda karena tab tidak aktif". Saat tab kembali aktif, simulasi menunggu pemain menekan Lanjut (atau melanjutkan otomatis bila opsi "lanjut otomatis" aktif).
- Bila pemain mematikan opsi auto-pause, `dtNyata` tetap dibatasi 250 ms per langkah. Batas total waktu kejar (catch-up) adalah **2 detik nyata** setelah tab kembali aktif. Kelebihan waktu dibuang, tidak dihitung.
- **Tidak ada kemajuan offline.** Menutup browser tidak memajukan waktu permainan. Kondisi terakhir dipulihkan dari save.
- Kejadian acak memakai PRNG ber-seed yang tersimpan di state. Jumlah kejadian tidak bergantung pada fps atau pada apakah tab sempat tidak aktif, karena kejadian diundi per tick permainan.

### 3.4 Kalender dan Periode Laporan

- **Tick**: 6 detik permainan. Semua pergerakan kereta dan pembaruan blok sinyal.
- **Menit permainan**: 10 tick. Pemuatan/penurunan penumpang dan antrean.
- **Jam permainan**: 60 menit. Profil permintaan per jam dipilih.
- **Hari permainan**: 24 jam. Pergantian hari memicu: gaji harian tidak ada (gaji bulanan), pembaruan umur armada (per bulan), autosave, dan pencatatan statistik harian.
- **Bulan permainan**: 30 hari = 30 × 14.400 = **432.000 tick**. **Penutupan bulan** dijalankan tepat sekali saat `totalTick % 432.000 == 0` dan `totalTick > 0`, yaitu pada 00:00 Hari 1 bulan berikutnya setelah Hari 30 selesai (semua kegiatan Hari 30 sudah tercatat). Pada penutupan bulan: semua biaya dan pendapatan bulan itu dijumlahkan, bunga utang dihitung, depresiasi/umur armada diperbarui, laporan bulanan dibentuk, status krisis/bangkrut dievaluasi, dan subsidi dibayarkan [WAJIB].
- Laporan bulan berjalan (month-to-date) dapat dilihat kapan saja di Financial Dashboard. Angka berjalan bersifat sementara hingga penutupan bulan.
- Waktu permainan disimpan sebagai `totalTick` (integer 64-bit aman) dan diturunkan menjadi tanggal. Tidak ada pembulatan pada akumulator.

### 3.5 Dampak Waktu pada Sistem Lain

| Sistem | Ketergantungan waktu |
|---|---|
| Operasional kereta | Kecepatan, waktu tunggu, waktu pindah, headway dihitung dalam detik permainan |
| Konstruksi | Timer proyek dalam hari/jam permainan; selesai di tick tertentu |
| Ekonomi | Biaya bulanan pada penutupan bulan; pendapatan tiket dicatat per tick |
| Gangguan/bencana | Durasi dalam jam permainan; peluang per tick dari laju per bulan |
| Penumpang | Profil per jam dan hari kerja/akhir pekan |
| Autosave | Setiap 2 hari permainan dan setiap penutupan bulan |

---

## 4. Mode Permainan

Pemain memilih mode di layar New Game. Mode tidak dapat diubah di tengah permainan (kecuali opsi Sandbox yang memang boleh diubah; lihat §4.2).

### 4.1 Perbandingan Mode

| Aspek | Sandbox | Normal |
|---|---|---|
| Uang | Tidak terbatas (pilihan utama) atau saldo kustom | Terbatas: Rp160 T (Normal), Rp200 T (Easy), Rp140 T (Hard) |
| Biaya konstruksi & operasional | Tetap dihitung dan ditampilkan, tetapi tidak mengurangi uang bila uang tak terbatas | Diperhitungkan penuh terhadap kas |
| Risiko operasional (gangguan) | Dapat diaktifkan/dimatikan | Selalu aktif |
| Bencana alam | Dapat diaktifkan/dimatikan, frekuensi dapat diatur | Selalu aktif |
| Permintaan penumpang | Dapat diskalakan | Mengikuti model dan pertumbuhan ekonomi |
| Target finansial | Tidak ada | Tidak ada target paksa; tujuan utama adalah bertahan (tidak bangkrut) dan berkembang |
| Kepuasan masyarakat | Dihitung untuk informasi/tampilan | Mempengaruhi subsidi, permintaan, dan risiko |
| Ekspansi wilayah | Boleh gratis atau berbayar (opsi) | Berbayar sesuai izin wilayah |
| Kesulitan | Tidak dipakai; tantangan diatur lewat opsi Sandbox | Easy / Normal / Hard (§5) |
| Pencatatan skor/statistik | Tidak ada | Statistik permainan dicatat di laporan |

### 4.2 Opsi Konfigurasi Sandbox [PROPOSED]

Semua opsi dapat diubah saat membuat game dan dapat diubah lagi kapan saja dari panel Settings > Sandbox. Setiap perubahan dicatat di log save.

| Opsi | Nilai | Default |
|---|---|---|
| Uang tak terbatas | ON / OFF | ON |
| Saldo awal (bila uang tak terbatas OFF) | Rp0 – Rp9.999 T | Rp160 T |
| Risiko operasional (kerusakan rel, gangguan LAA, kerusakan kereta) | ON / OFF | ON |
| Bencana alam | ON / OFF | ON |
| Pengali frekuensi bencana | 0× – 2× | 1× |
| Pengali frekuensi gangguan ringan | 0× – 2× | 1× |
| Pengali permintaan penumpang | 0,5× – 3×, atau "selalu penuh" | 1× |
| Subsidi pemerintah | ON / OFF | ON |
| Semua wilayah terbuka | ON / OFF | OFF |
| Ekspansi wilayah gratis (bila OFF: berbayar sesuai izin) | ON / OFF | OFF |
| Lanjut otomatis setelah tab aktif kembali (auto-resume) | ON / OFF | OFF |
| Waktu konstruksi instan | ON / OFF | OFF |
| Biaya konstruksi dan perawatan dihitung (informasi) | ON / OFF | ON |
| Batas waktu permainan | Tidak ada | Tidak ada |
| Maksimum kecepatan simulasi | 1× – 8× | 8× |

- Bila uang tak terbatas ON, kas ditampilkan sebagai "∞". Semua biaya tetap dicatat di Financial Dashboard agar pemain bisa belajar ekonomi.
- Bila pemain menyalakan kembali uang terbatas di tengah permainan, saldo yang dipakai adalah saldo kustom terakhir (default Rp160 T) dikurangi pengeluaran bersih yang tercatat.

---

## 5. Sistem Kesulitan

Kesulitan hanya berlaku di **Normal Mode** dan dipilih saat New Game. Kesulitan tidak dapat diubah setelah game dimulai. Semua pengali dikalikan ke nilai dasar di `GAME_BALANCING.md`.

### 5.1 Tabel Perbandingan Parameter Kesulitan

| Parameter | Easy | Normal | Hard |
|---|---|---|---|
| Modal awal | Rp200 T | **Rp160 T** | Rp140 T |
| Biaya konstruksi (rel, wesel, stasiun, depo, LAA) | ×0,75 | ×1,00 | ×1,30 |
| Harga pembelian kereta | ×0,90 | ×1,00 | ×1,15 |
| Biaya perawatan aset (rel, LAA, stasiun, depo, kereta) | ×0,75 | ×1,00 | ×1,35 |
| Gaji pegawai | ×0,85 | ×1,00 | ×1,20 |
| Biaya penanganan gangguan dan perbaikan bencana | ×0,80 | ×1,00 | ×1,25 |
| Subsidi pemerintah | ×1,15 | ×1,00 | ×0,85 |
| Pertumbuhan permintaan penumpang | ×1,15 | ×1,00 | ×0,85 |
| Frekuensi gangguan ringan | ×0,60 | ×1,00 | ×1,50 |
| Frekuensi bencana alam | ×0,50 | ×1,00 | ×1,60 |
| Waktu konstruksi | ×0,85 | ×1,00 | ×1,20 |
| Bunga utang tahunan | 6% | 9% | 13% |
| Batas utang (% aset bersih) | 35% | 25% | 15% |
| Harga izin ekspansi | ×0,85 | ×1,00 | ×1,20 |

### 5.2 Penjelasan Parameter

- **Modal awal**: kas awal perusahaan. Alokasi anggaran awal (§6.2) mengikuti persentase yang sama, sehingga nominalnya menyesuaikan modal awal.
- **Biaya konstruksi & kereta**: biaya proyek yang ditampilkan di estimasi sudah termasuk pengali kesulitan.
- **Perawatan, gaji, penanganan gangguan**: menaikkan biaya operasional bulanan.
- **Subsidi**: mengalikan total subsidi sebelum dibayarkan.
- **Pertumbuhan permintaan**: mengalikan laju pertumbuhan permintaan bulanan (dasar 0,4%/bulan; lihat `GAME_BALANCING.md` §6.4).
- **Frekuensi gangguan & bencana**: mengalikan peluang kejadian per tick. Durasi dan dampak tidak berubah.
- **Bunga utang & batas utang**: lihat §6.6.
- **Harga izin ekspansi**: mengalikan biaya izin wilayah di `GAME_BALANCING.md` §10.

### 5.3 Pengalaman Bermain per Kesulitan

| Kesulitan | Pengalaman yang diharapkan |
|---|---|
| Easy | Pemain baru. Kesalahan kecil tidak langsung mematikan. Subsidi besar. Cukup untuk mencoba-coba sistem LAA dan sinyal. |
| Normal | Pengalaman acuan desain. Jaringan harus direncanakan; titik impas tercapai di beban sekitar 64% (lihat contoh di `GAME_BALANCING.md` §7.4). |
| Hard | Pemain berpengalaman. Harus disiplin biaya, memanfaatkan armada lama dengan perawatan murah, dan menghindari jaringan yang terlalu panjang dengan frekuensi rendah. |

---

## 6. Sistem Anggaran dan Keuangan (SYS-10)

### 6.1 Prinsip

- Uang adalah satu kas perusahaan (satu pool). Alokasi anggaran awal adalah **amplop perencanaan** yang ditampilkan di dashboard, bukan tujuh rekening terpisah.
- Semua nilai di bagian ini adalah **estimasi gameplay**. Nilai lengkap dan contoh perhitungan ada di `GAME_BALANCING.md` §3–§8.
- Transaksi dicatat per tick ke buku besar ringkas (agregat per kategori per hari). Laporan bulanan dibentuk saat penutupan bulan.

### 6.2 Alokasi Anggaran Awal (Normal Mode, Rp160 T) [PROPOSED]

| Kategori | Porsi | Nominal | Kegunaan |
|---|---|---|---|
| Pembangunan rel | 26,25% | Rp42,0 T | Rel single/double, wesel, jembatan/layang/terowongan |
| Pembangunan stasiun | 17,50% | Rp28,0 T | Stasiun dasar dan jalur tambahan |
| Pembelian kereta | 18,75% | Rp30,0 T | Rangkaian KRL/KAJJ awal |
| Elektrifikasi LAA | 15,63% | Rp25,0 T | LAA dan gardu traksi |
| Depo | 3,75% | Rp6,0 T | Depo kecil/besar |
| Operasional | 10,63% | Rp17,0 T | Modal kerja untuk biaya bulanan awal |
| Dana cadangan | 7,50% | Rp12,0 T | Penyangga untuk bencana, pembengkakan biaya, atau peluang |
| **Total** | **100%** | **Rp160,0 T** | |

- Persentase yang sama dipakai untuk Easy (Rp200 T) dan Hard (Rp140 T).
- Porsi pada tabel dibulatkan ke 0,01%; jumlah porsi 100,01% karena pembulatan. Jumlah nominal tetap tepat Rp160,0 T.
- Amplop bersifat panduan: dashboard menampilkan "terpakai / amplop" per kategori. Pemain bebas memakai dana di luar amplop; sistem hanya memberi peringatan.
- Contoh rencana pembukaan yang memakai amplop ini ada di `GAME_BALANCING.md` §7.3.

### 6.3 Pengeluaran Bulanan

| Pos | Dasar perhitungan | Contoh nilai (estimasi gameplay) |
|---|---|---|
| Perawatan kereta | Tarif tetap per rangkaian per bulan menurut jenis; cadangan 40% | KRL-BJ Rp1,8 M; KRL-Lokal Rp2,4 M; KAJJ Rp3,2 M per bulan |
| Perawatan rel | 0,08% nilai pembangunan rel per bulan | Rel Rp40 T → Rp32,0 M/bulan |
| Perawatan LAA | 0,08% nilai pembangunan LAA per bulan | LAA Rp20,76 T → Rp16,6 M/bulan |
| Perawatan stasiun & depo | 0,10% nilai pembangunan per bulan | Stasiun Rp28 T → Rp28,0 M/bulan |
| Gaji pegawai | Stasiun Rp150 jt (+Rp50 jt per jalur tambahan); rangkaian aktif Rp180 jt; kantor pusat Rp400 jt | 15 rangkaian, 8 stasiun → Rp4,5 M/bulan |
| Energi | Listrik Rp2.500/kWh; solar Rp10.000/liter | 15 rangkaian (±20.160 km/rangkaian/bulan) → Rp11,59 M/bulan |
| Operasional stasiun | Rp60 jt per jalur platform per bulan | 12 jalur → Rp0,72 M/bulan |
| Administrasi | Rp300 jt + 2% pendapatan kotor bulanan | Pendapatan Rp125 M → Rp2,80 M/bulan |
| Penanganan gangguan | Biaya per kejadian saat terjadi | Rp0,05–4 T per kejadian (lihat §14) |

### 6.4 Pendapatan

| Sumber | Mekanisme | Nilai dasar (estimasi gameplay) |
|---|---|---|
| Tiket penumpang | Tarif × jumlah penumpang naik. Tarif KRL = Rp6.000 + Rp750/km; KAJJ = Rp1.500/km, minimum Rp40.000 | Rata-rata KRL Rp15.000/trip (12 km); KAJJ Rp225.000 (150 km) |
| Subsidi pemerintah | Dibayar setiap penutupan bulan. KRL Rp4.000 per penumpang; KAJJ Rp1.000 per penumpang; dikali pengali kinerja 0,8–1,2 | Contoh: 219.600 naik/hari → Rp26,35 M/bulan |
| Iklan | Stasiun dengan fasilitas Ruang Iklan: Rp1.500 per penumpang naik di stasiun itu | Tambahan kecil; bukan sumber utama |
| Penyewaan fasilitas | Stasiun dengan fasilitas Ritel: Rp2.500 per penumpang naik di stasiun itu | Tambahan kecil |
| Kontrak layanan | Kontrak 12 bulan dengan syarat kinerja; dibayar bulanan bila syarat terpenuhi | Rp0,5–1,5 T per kontrak per bulan |

- **Kebijakan tarif** [PROPOSED]: pemain dapat mengatur pengali tarif 0,7–1,3 per jenis layanan (KRL/KAJJ) di panel kebijakan. Pengali mempengaruhi permintaan (elastisitas −0,6) dan pendapatan.
- **Pengali kinerja subsidi** = 0,8 + 0,2 × (ketepatan − 60%)/40% + 0,2 × (kepuasan − 50)/50, dibatasi 0,8–1,2. Rincian di `GAME_BALANCING.md` §7.1.
- Subsidi tidak diberikan untuk penumpang yang tidak terlayani (menunggu di peron).

### 6.5 Laporan Keuangan

Financial Dashboard menampilkan:
1. **Ringkasan**: kas, total aset, total utang, aset bersih, laba bulan berjalan, proyeksi akhir bulan.
2. **Laporan laba rugi bulanan**: semua pos pendapatan dan pengeluaran §6.3–§6.4, laba operasi, bunga, laba bersih. Bisa dibandingkan dengan bulan-bulan sebelumnya (grafik 12 bulan).
3. **Arus kas**: kas awal, penerimaan, pengeluaran, pinjaman, kas akhir.
4. **Amplop anggaran awal**: terpakai vs amplop per kategori §6.2.
5. **Rincian biaya per sistem**: per stasiun, per koridor, per rangkaian (untuk analisis).
6. **Riwayat kejadian keuangan**: pinjaman, denda kontrak, biaya bencana.

Laporan disimpan agregat per bulan di state (maksimum 120 bulan terakhir; bulan lebih lama diringkas menjadi total tahunan).

### 6.6 Utang, Subsidi, dan Kebangkrutan

**Pinjaman** [WAJIB]:
- Pemain dapat meminjam dalam kelipatan Rp1 T kapan saja dari Financial Dashboard.
- Batas utang = persentase aset bersih (Easy 35%, Normal 25%, Hard 15%), minimal Rp5 T.
- Bunga tahunan (Easy 6%, Normal 9%, Hard 13%) dihitung bulanan atas saldo utang pada penutupan bulan dan ditambahkan ke utang.
- Pelunasan manual kapan saja. Tidak ada tenor tetap.
- Bila kas negatif dan batas utang masih tersedia, sistem otomatis meminjam Rp1 T (pembulatan ke atas) untuk menutup kas. Notifikasi ditampilkan.
- Bila kas negatif dan batas utang habis: status **KRISIS**.

**Status krisis dan bangkrut** [PROPOSED]:
- **KRISIS** diberikan saat penutupan bulan bila kas < 0 dan batas utang habis. Pada status ini: konstruksi baru yang belum mulai dibatalkan (biaya dikembalikan 50%), pembelian kereta dinonaktifkan, dan muncul peringatan. Pemain punya satu bulan untuk memperbaiki (menjual aset, menaikkan tarif, memangkas layanan).
- **BANGKRUT** terjadi bila pada penutupan bulan berikutnya kas masih < 0 dan batas utang habis. Game berakhir dengan layar "Perusahaan Bangkrut", menampilkan ringkasan, dan pilihan: Muat Save terakhir atau Mulai Game Baru.
- Menjual armada/stasiun mengembalikan 40% nilai buku (PROPOSED: nilai buku = 70% harga beli dikurangi penyusutan linear menurut umur). Menjual rangkaian yang sedang berjalan hanya dapat dilakukan di depo.

**Subsidi pemerintah** [WAJIB]:
- Dihitung dari jumlah penumpang terlayani bulan itu, tarif per penumpang menurut moda, dan pengali kinerja.
- Tidak ada negosiasi anggaran subsidi di v1.0. Pemain dapat mematikan subsidi di Sandbox.
- Subsidi dibayar pada penutupan bulan dan tercatat sebagai pos pendapatan terpisah.

---

## 7. Sistem Pembangunan Rel (SYS-03)

### 7.1 Model Jaringan

Jaringan rel adalah **graf berarah ganda** (undirected graph dengan data arah):

- **Node**: stasiun, ujung jalur (terminus), wesel/percabangan, titik sinyal, dan titik belok geometri.
- **Edge (segmen)**: potongan rel antara dua node, menyimpan: geometri (daftar titik), panjang (meter), jumlah jalur (1 atau 2), jenis konstruksi, medan, status LAA, tahun dibangun, kondisi (0–100%), batas kecepatan, dan blok sinyal.
- **Koridor** (konsep tampilan): sekumpulan segmen yang membentuk jalur antardua stasiun.
- Titik ujung bebas (buntu) hanya boleh ada di ujung jalur (buffer stop) dan tidak boleh berada di tengah lintasan yang dilewati layanan.

### 7.2 Dua Tipe Jalur

| Aspek | Single Track | Double Track |
|---|---|---|
| Arah | Satu jalur untuk dua arah; kereta berlawanan arah harus bersilang | Satu jalur untuk masing-masing arah |
| Biaya dasar (sebidang, medan datar) | Rp0,70 T/km | Rp1,25 T/km (1,8× single) |
| Kapasitas teoretis | 4–6 kereta/jam per arah dengan persilangan teratur (tergantung jarak persilangan) | Hingga 20 kereta/jam per arah (headway minimum 3 menit) |
| Konflik | Persilangan/penyusulan harus dijadwalkan | Konflik arah hampir tidak ada |
| LAA | Satu jalur | Satu bangunan LAA melayani kedua jalur |
| Upgrade | Bisa di-upgrade ke double track | Tidak bisa diturunkan ke single di v1.0 |

Batas kapasitas dihitung oleh SYS-06 berdasarkan panjang blok, dwell, dan headway; angka di atas adalah nilai acuan desain.

### 7.3 Proses Pembangunan (Alur Pemain)

1. Pemain membuka **Construction Menu > Rel** dan memilih tipe: Single atau Double.
2. Pemain memilih jenis konstruksi (Sebidang, Timbunan, Jembatan, Layang, Terowongan). Default otomatis menurut kondisi peta: bila garis melewati perairan → Jembatan; bila melewati kawasan padat → Layang (pemain bisa mengubah).
3. Pemain mengklik titik awal (bisa di stasiun, ujung rel, atau titik di peta) lalu menarik kursor. Segmen sementara mengikuti kursor dengan **snapping** (§7.6).
4. Panel estimasi menampilkan: panjang (km), jenis konstruksi per bagian, medan, biaya total (termasuk pengali kesulitan), waktu konstruksi (hari), wesel yang akan terbentuk, dan peringatan validasi.
5. Pemain menekan **Setujui**. Proyek masuk antrean konstruksi. Uang dipotong **seluruhnya di muka** (tidak bisa dibatalkan setelah mulai; pembatalan sebelum mulai mengembalikan 50%).
6. Proyek berjalan dengan timer waktu permainan: `durasi = panjangKm / kecepatanBangun × faktorJenisKonstruksi × faktorMedan × faktorKesulitan`. Kecepatan bangun dasar: **4 km per hari permainan per proyek** [PROPOSED]. Faktor waktu jenis konstruksi (BAL §3.1): sebidang 1,00; timbunan 1,10; jembatan 1,60; layang 1,80; terowongan 2,20 [PROPOSED]. Beberapa proyek dapat berjalan paralel tanpa batas jumlah (PROPOSED; tidak ada kontraktor terbatas di v1.0).
7. Selama proyek berjalan, segmen tampil bergaris putus-putus "dalam konstruksi". Saat selesai, segmen aktif, node digabung, dan validasi konektivitas akhir dijalankan.
8. Segmen yang sudah aktif dapat **dibongkar** (refund 0) atau **di-upgrade** (§7.5).

### 7.4 Perhitungan Biaya

`Biaya segmen = BiayaDasar(tipe × panjangKm) × FaktorKonstruksi × FaktorMedan × PengaliKesulitan`

| Jenis konstruksi | Faktor |
|---|---|
| Sebidang (at-grade) | 1,00 |
| Timbunan (embankment) | 1,15 |
| Jembatan | 2,20 |
| Layang (elevated) | 3,00 |
| Terowongan | 4,50 |

| Medan | Faktor | Keterangan |
|---|---|---|
| Datar | 1,00 | Dataran rendah, pesisir |
| Perbukitan | 1,25 | |
| Pegunungan | 1,60 | |
| Rawa | 1,40 | Butuh timbunan tambahan |
| Kawasan padat | 1,30 | Termasuk pembebasan lahan (PROPOSED) |

Aturan tambahan:
- Faktor waktu jenis konstruksi (terpisah dari faktor biaya): sebidang 1,00; timbunan 1,10; jembatan 1,60; layang 1,80; terowongan 2,20 [PROPOSED].
- Medan diambil per titik dari data geografi (kelas medan per poligon/zona). Bila satu segmen melewati beberapa medan, biaya dihitung per potongan lalu dijumlahkan.
- **Wesel**: terpasang otomatis di percabangan. Wesel tunggal Rp0,5 T; persilangan (crossover) Rp0,9 T.
- Biaya minimum satu proyek: Rp1 M (menghindari segmen sangat pendek).
- Pembongkaran: tidak ada pengembalian uang; biaya pembongkaran 10% biaya bangun asli (PROPOSED).
- Stasiun, depo, dan LAA dibeli terpisah (§8, §9).
- Nilai tercatat aset = biaya bangun yang dibayar (setelah pengali kesulitan), dipakai untuk batas utang dan nilai jual.

### 7.5 Upgrade Single ke Double Track

- Upgrade dilakukan per **segmen** (atau per kelompok segmen yang dipilih). Biaya upgrade = **0,80 × biaya double track segmen itu** (PROPOSED; rel lama sebagian dipakai ulang). Waktu = 70% waktu pembangunan double track baru.
- Selama upgrade, segmen tetap beroperasi sebagai single track dengan **batas kecepatan 40 km/jam** dan kapasitas maksimum **60%** dari kapasitas single normal [PROPOSED]. Kereta tetap bisa lewat, kecuali bila pemain memilih opsi "tutup jalur" di bawah.
- Pemain dapat memilih opsi "tutup jalur selama pengerjaan" (waktu 50% lebih cepat, jalur tidak bisa dilewati). Opsi ini hanya boleh dipilih bila ada **jalur alternatif** yang menghubungkan stasiun sebelum dan sesudah segmen; jika tidak, opsi dinonaktifkan dengan penjelasan [PROPOSED].
- LAA di segmen tersebut harus sudah ada atau dipasang ulang; bila LAA terpasang untuk single, upgrade LAA dihitung terpisah sebesar 25% biaya LAA segmen.
- Selama upgrade, layanan yang melewati segmen dinamis menyesuaikan jadwal: waktu tempuh dihitung ulang, dan keterlambatan dicatat sebagai gangguan konstruksi (tidak mengurangi kepuasan separah gangguan mendadak: −1 poin kepuasan per hari upgrade) [PROPOSED].

### 7.6 Snapping dan Validasi Konektivitas

**Snapping** (agar jalur tidak menghasilkan koneksi rusak):
- Snap ke node yang ada (stasiun, ujung rel, wesel) dalam radius **120 meter** (di layar tampak sebagai lingkaran sorot).
- Snap ke segmen yang ada: hanya diizinkan pada **titik tetap** yang menciptakan wesel baru, dan hanya jika sudut perpotongan 20°–160° serta tipe jalur kompatibel. Persilangan sebidang tanpa wesel tidak diizinkan.
- Snap ke kelurusan: sudut segmen dibulatkan ke kelipatan 5°; kelurusan (straight) dipertahankan bila kursor dekat garis lurus antara dua titik snap.
- Snap ke stasiun: segmen baru yang berakhir di stasiun otomatis menyambung ke **jalur platform** pertama yang tersedia; bila semua jalur platform penuh, pemain harus menambah jalur platform atau jalur simpan lebih dulu. Stasiun tidak dapat disambung sebagai jalur tembus tanpa platform.

**Aturan validasi (blokir tombol Setujui bila dilanggar):**
1. **Radius lengkung minimum**: 300 m untuk kecepatan 100 km/jam, 500 m untuk 120 km/jam, 150 m untuk jalur buntu/kecepatan rendah [PROPOSED]. Batas kecepatan operasi segmen diturunkan dari radius: R ≥ 500 m → maks 120 km/jam; 300 m ≤ R < 500 m → maks 100 km/jam; 150 m ≤ R < 300 m → maks 60 km/jam (hanya ujung jalur buntu). Nilai ini menjadi `speedLimitKmh` segmen (TD §7.1).
2. **Kemiringan maksimum**: 3% untuk rel penumpang (tanpa gigi).
3. **Panjang segmen minimum**: 50 m. **Maksimum satu tarikan**: 5 km (bisa disambung lagi).
4. **Tidak boleh** memotong stasiun atau bangunan penting tanpa menyambung.
5. **Tidak boleh** ada dua segmen yang menyalip di ruang yang sama (overlap > 5 m tanpa node bersama).
6. **Ujung bebas** hanya diizinkan sebagai ujung jalur; ujung yang menggantung di tengah jalur lain ditolak.
7. **Jembatan/terowongan** tidak boleh berakhir di tengah perairan atau di dalam tanah tanpa portal.
8. **Konektivitas**: setelah proyek selesai, graf diperiksa. Segmen yang tidak terhubung ke stasiun mana pun (komponen terpisah) ditandai "Tidak terhubung" dan tidak dapat dilayani sampai tersambung. Tidak ada rollback otomatis; pemain dapat membongkar atau menyambungkan.

- Semua validasi dijalankan di klien (pratinjau langsung) dan **diulang di mesin simulasi** saat perintah diterapkan. Bila gagal di simulasi, perintah ditolak dan pemain mendapat pesan.
- Pemain dapat memilih melihat lapisan bantu: grid medan, label jarak, dan indikator radius belok.

### 7.7 Percabangan dan Wesel

- **Percabangan** terjadi saat jalur baru disambung ke segmen lama (wesel tunggal) atau saat dua jalur sejajar dihubungkan (crossover).
- Setiap wesel adalah node dengan dua sisi (diverging). Posisi beralih (lurus/belok) diatur otomatis oleh interlocking SYS-06 sesuai rute yang dipesan. Di jalur single track, wesel juga dapat berupa **jalur simpan** (siding) di stasiun untuk persilangan.
- **Tidak ada wesel yang dikendalikan manual** oleh pemain di v1.0. Pemain hanya bisa memantau posisi wesel di diagram PPKA dan mengatur kebijakan prioritas.
- Segitiga pembalik (wye/triangle) boleh dibuat dengan menyambung tiga segmen; balik arah kereta dilakukan di stasiun atau jalur simpan (tidak ada putaran lokomotif di v1.0).
- Kapasitas persilangan single track: laju kereta mengikuti panjang blok dan waktu persilangan (lihat `TECHNICAL_DESIGN.md` §7.4).

---

## 8. Sistem Elektrifikasi LAA (SYS-04)

### 8.1 Keputusan: HYBRID

- Pembangunan rel **tidak** otomatis memasang LAA (Listrik Aliran Atas).
- Setelah rel jadi (atau bersamaan sebagai proyek terpisah), pemain memilih **segmen antara dua stasiun** (atau segmen rel) untuk dipasangi LAA.
- **KRL hanya boleh beroperasi pada jalur yang memenuhi kebutuhan elektrifikasi.** Jalur tanpa LAA hanya dapat dilayani KAJJ diesel (lihat §8.5).
- Segmen LAA harus tersambung dengan jaringan elektrifikasi yang kompatibel: satu segmen LAA harus menerima suplai dari minimal satu gardu traksi, dan gardu traksi harus tersambung ke titik suplai jaringan listrik.
- Pemain melihat estimasi biaya sebelum menyetujui. Pemasangan dapat bertahap per segmen.

### 8.2 Cara Kerja Pemasangan

1. Pemain membuka **Construction Menu > Elektrifikasi**.
2. Segmen rel yang ada ditampilkan; pemain memilih satu atau beberapa segmen **antara dua stasiun** (segmen di dalam stasiun dan wesel otomatis termasuk bila bersebelahan).
3. Sistem menampilkan: panjang, tipe konstruksi, kebutuhan gardu traksi (baru/perluas), biaya, waktu, dan apakah hasilnya membentuk jalur LAA kontinu.
4. Pemain menekan **Setujui** → proyek masuk antrean. Waktu konstruksi LAA: **6 km per hari permainan per proyek** × faktor waktu jenis konstruksi LAA (sebidang 1,00; layang/jembatan 1,30; terowongan 1,50) [PROPOSED]. Uang dipotong di muka.
5. Selama konstruksi, segmen rel tetap beroperasi (baik KAJJ maupun KRL bila segmen itu sudah punya LAA dari sisi lain — namun kereta listrik tidak boleh melewati segmen yang belum selesai LAA-nya).

### 8.3 Infrastruktur Pendukung [WAJIB]

| Infrastruktur | Fungsi | Biaya (estimasi gameplay) |
|---|---|---|
| LAA per km rute | Kawat kontak + tiang + feeder; satu bangunan melayani hingga dua jalur sebidang | Rp0,60 T/km sebidang; ×1,30 layang/jembatan; ×1,50 terowongan |
| Gardu traksi | Menurunkan tegangan dan menyuplai LAA; radius suplai 12 km | Rp1,2 T per unit |
| Titik suplai PLN | Sambungan gardu ke jaringan listrik (otomatis menyertai gardu; biaya termasuk di gardu) | — |
| Sensor (rel/LAA) | Mendeteksi gangguan arus dan kerusakan rel lebih awal; dipasang per segmen | Rp0,25 T per segmen (sama dengan §14.4; efek di §8.6) |

**Aturan penempatan gardu**: satu gardu menempati titik di peta yang dipilih pemain (otomatis diusulkan di stasiun terdekat). Radius 12 km diukur sepanjang rel. Satu segmen LAA tanpa gardu dalam radius 12 km ditolak validasi.

### 8.4 Validasi Konektivitas Elektrifikasi

Validasi dijalankan saat pemain menyetujui, dan diulang saat proyek selesai:

1. Setiap segmen yang dipasangi LAA harus terhubung secara fisik (ujung ke ujung) dengan minimal satu gardu traksi dalam jarak rel ≤ 12 km.
2. KRL hanya bisa ditugaskan pada layanan yang **seluruh lintasannya** (dari stasiun awal sampai akhir, termasuk jalur simpan yang dipakai) memiliki LAA aktif dan tersambung.
3. Bila LAA belum terpasang di tengah lintasan, layanan KRL yang melintas ditolak saat penugasan. Bila LAA padam saat beroperasi (gangguan), KRL yang belum memasuki segmen berhenti di blok/stasiun sebelumnya, dan KRL yang sudah berada di segmen berhenti di tempat sampai daya pulih (§8.6).
4. Dua segmen LAA yang bersebelahan tetapi berasal dari gardu berbeda tetap kompatibel bila keduanya bersumber dari gardu aktif; tidak ada pemisahan zona listrik di v1.0 (PROPOSED: satu sistem 25 kV AC untuk semua KRL).
5. Jalur single track yang di-upgrade ke double track: LAA tetap berlaku; bila LAA lama hanya untuk single, biaya penyesuaian 25% dari biaya LAA segmen.

### 8.5 Dampak terhadap Operasi

| Kondisi | Dampak |
|---|---|
| Segmen tanpa LAA | Hanya KAJJ diesel yang boleh lewat; KRL tidak bisa ditugaskan |
| Layanan KRL melewati segmen tanpa LAA | Ditolak oleh validasi penugasan layanan (pesan: "Segmen X belum terelektrifikasi") |
| Layanan KAJJ | Tidak membutuhkan LAA; boleh lewat jalur terelektrifikasi maupun tidak |
| Gangguan LAA | Segmen terdampak tidak dapat dilewati KRL. KRL yang belum memasuki segmen berhenti di blok/stasiun sebelumnya; KRL yang sudah berada di dalam segmen berhenti di tempat sampai daya pulih (blok tetap dimiliki rutenya). KAJJ tetap lewat dengan batas kecepatan 40 km/jam (lihat §8.6) |
| Perawatan LAA | 0,08% nilai pembangunan LAA per bulan |

### 8.6 Gangguan LAA

- Gangguan LAA terjadi per segmen LAA aktif (bukan sekadar mengganti warna rel). Peluang dasar: 0,02 kejadian per segmen per bulan (Normal), dikali faktor umur segmen (1,0–1,5 setelah 15 tahun), dikali pengali kesulitan.
- Bila terjadi: segmen LAA mati selama 1–8 jam permainan (acak ber-seed). KRL yang belum memasuki segmen tidak diberi reservasi rute ke segmen itu dan berhenti di blok/stasiun sebelumnya. KRL yang sudah berada di dalam segmen berhenti terkendali (pengereman normal) dan menunggu di tempat sampai daya pulih; blok tetap dimiliki rutenya sehingga kereta di belakang tertahan. Setelah pulih, KRL melanjutkan perjalanan dan jadwal dihitung ulang. KAJJ boleh tetap lewat dengan batas kecepatan 40 km/jam.
- Biaya perbaikan: Rp0,10–0,50 T per kejadian (dikali pengali kesulitan). Bila segmen memiliki Sensor (rel/LAA), durasi turun 50% dan biaya turun 30%.
- Dampak: keterlambatan, penumpang KRL tidak terlayani (antrean meningkat), kepuasan turun 3 poin pada layanan terdampak, pendapatan tiket turun.
- Peringatan muncul di panel Disaster & Events dan diagram PPKA.

---

## 9. Sistem Stasiun (SYS-05)

### 9.1 Atribut Stasiun

| Atribut | Keterangan |
|---|---|
| Nama | Default dari nama lokasi OSM terdekat; pemain dapat mengganti (maks 32 karakter) |
| Lokasi | Koordinat di peta; harus berada di daratan dan tidak tumpang tindih dengan stasiun lain (jarak minimum 300 m) |
| Jenis | Stasiun penumpang KRL atau KAJJ. Satu stasiun melayani satu moda; stasiun KRL dan KAJJ dipisah di v1.0 (Q-04) [PROPOSED] |
| Jumlah jalur | Jalur platform (2–6) + jalur tembus + jalur simpan (0–4) |
| Kapasitas | Penumpang per jam per jalur platform: 4.000 (dasar). Kapasitas antrean peron = 1.000 penumpang per jalur platform |
| Fasilitas | Daftar fasilitas terpasang (§9.3) |
| Tingkat kepadatan | Antrean penumpang / kapasitas antrean. Ditampilkan 0–150%+ dengan warna hijau/kuning/merah |
| Kondisi infrastruktur | 0–100%. Turun karena umur dan bencana; mempengaruhi waktu dwell, risiko gangguan, dan kepuasan |

### 9.2 Jalur Stasiun

- **Jalur platform**: tempat kereta berhenti untuk naik-turun penumpang. Jumlah awal 2 (satu per arah pada double track). Setiap tambahan jalur memberi +4.000 penumpang/jam kapasitas peron dan +1.000 kapasitas antrean, dan biaya Rp1,0 T.
- **Jalur tembus**: jalur tengah tanpa peron untuk kereta yang tidak berhenti (hanya di stasiun ≥ 4 jalur). Dibuat otomatis tanpa biaya tambahan bila jalur platform mencapai 4; tercatat sebagai jalur blok tersendiri di SYS-06 dan tidak dihitung dalam kapasitas peron [PROPOSED].
- **Jalur kedatangan dan keberangkatan**: pada stasiun terminus (ujung layanan), kereta tiba di jalur kedatangan dan berangkat dari jalur keberangkatan. Bila stasiun hanya punya 2 jalur platform, kedatangan dan keberangkatan memakai jalur yang sama secara bergantian; dengan 4 jalur, sistem mengatur 2 jalur kedatangan dan 2 keberangkatan. Aturan ini diatur SYS-06 (pemilihan jalur otomatis) dan dapat dipantau di PPKA.
- **Jalur simpan (siding)**: Rp0,4 T per jalur (maks 4). Dipakai untuk menyimpan kereta cadangan, menunggu giliran, persilangan di single track, dan pindah jalur (crossover). Jalur simpan terhubung ke jalur platform lewat wesel di salah satu ujung atau kedua ujung (jalur simpan tembus).
- **Koneksi ke depo**: stasiun harus tersambung rel ke depo (langsung atau lewat jaringan) agar kereta bisa masuk/keluar layanan dan perawatan. Stasiun tanpa koneksi depo tetap bisa dibangun, tetapi layanan yang bersandar di stasiun itu tidak dapat dijalankan (validasi layanan) [PROPOSED].
- **Platform track assignment** (kebijakan): pemain bisa mengatur apakah layanan memakai jalur platform mana (default: otomatis oleh interlocking). Di panel Station Management tersedia pilihan "otomatis", "utamakan jalur 1", "utamakan jalur 2", dst.

### 9.3 Fasilitas dan Upgrade

| Upgrade | Biaya | Waktu | Efek |
|---|---|---|---|
| Tambahan jalur platform (per jalur, maks 6 total) | Rp1,0 T | 2 hari | +4.000 pnp/jam, +1.000 antrean, +Rp50 jt gaji/bulan |
| Jalur simpan (per jalur, maks 4) | Rp0,4 T | 1 hari | Tempat tunggu/persilangan/simpan |
| Peron & ruang tunggu | Rp0,6 T | 1 hari | +50% kapasitas antrean, +5 kenyamanan |
| Aksesibilitas (lift/eskalator) | Rp0,8 T | 2 hari | +6 kenyamanan, −10% waktu naik/turun |
| Gerbang tiket otomatis | Rp0,5 T | 1 hari | −15% waktu dwell, +5% kapasitas peron |
| Ruang iklan | Rp0,4 T | 1 hari | Pendapatan iklan Rp1.500 per penumpang naik |
| Ritel/penyewaan | Rp0,7 T | 2 hari | Pendapatan sewa Rp2.500 per penumpang naik |
| Drainase & pompa | Rp0,5 T | 1 hari | Mengurangi dampak banjir (durasi −50%, peluang kerusakan −40%) |

- Upgrade dapat dilakukan saat stasiun beroperasi; selama pengerjaan (1–2 hari), kapasitas stasiun turun 20% dan waktu dwell naik 10% [PROPOSED].
- Biaya upgrade ikut dikenai pengali kesulitan konstruksi. Perawatan aset naik mengikuti nilai bangunan.
- Stasiun dapat **dijual/ditutup** (refund 40% nilai buku) hanya bila tidak ada layanan yang memakainya dan tidak ada kereta di dalamnya.

### 9.4 Hubungan Jumlah Jalur dengan Kapasitas Operasional

- **Kapasitas peron** = jumlah jalur platform × 4.000 penumpang/jam (×1,05 bila ada gerbang otomatis).
- **Kapasitas antrean** = jumlah jalur platform × 1.000 penumpang (×1,5 bila ada Peron & ruang tunggu). Kepadatan = antrean / kapasitas antrean.
- **Kapasitas lintas stasiun** (kereta/jam) = jumlah jalur platform × 3600 / (dwell rata-rata + waktu keluar-masuk jalur), dengan semua waktu dalam detik. Dwell dasar 30 detik KRL, 90 detik KAJJ; ditambah 10 detik per 500 penumpang naik-turun pada jalur itu; gerbang otomatis mengurangi dwell 15%. Waktu keluar-masuk jalur: 60–120 detik, default 90 detik (BAL §3.4). Contoh: 2 jalur, dwell 45 detik, keluar-masuk 60 detik → 2 × 3600 / 105 = 68,6 kereta/jam.
- **Kepadatan > 100%**: penumpang yang tidak mendapat tempat di kereta tetap mengantre; kepuasan layanan turun 2 poin per jam kepadatan > 100%; sebagian penumpang meninggalkan antrean setelah 20 menit permainan (tidak jadi naik) dan permintaan turun 5% untuk stasiun itu selama jam itu.
- **Kepadatan > 120%**: risiko insiden kepadatan (delay 5–15 menit, kepuasan −3) peluang 5% per jam [PROPOSED].
- **Keterhubungan template**: pada layanan dengan headway 5 menit, sebuah stasiun dengan 1 jalur platform per arah (2 total) sudah cukup untuk dwell 30–60 detik; stasiun dengan banyak layanan bersilangan (terminus + persilangan) membutuhkan ≥ 3–4 jalur platform agar tidak menahan kereta di blok sebelumnya.

### 9.5 Kondisi Infrastruktur

- Kondisi awal 100%. Turun 0,05 poin per hari permainan (≈1,5 poin/bulan) dan turun 5–25 poin saat bencana yang mengenai stasiun.
- Perawatan rutin (biaya 0,10%/bulan nilai bangunan) menahan penurunan di 0,05/hari; tanpa pemeliharaan yang cukup (bila kas krisis), penurunan menjadi 0,15/hari.
- Kondisi < 50%: waktu dwell +20%, peluang gangguan stasiun 0,02/bulan, kepuasan −2.
- Kondisi < 25%: stasiun berisiko ditutup sementara (perbaikan besar Rp1,5 T, 5 hari).
- Perbaikan kondisi: **Renovasi** mengembalikan kondisi ke 100% dengan biaya 30% nilai bangunan (PROPOSED).

---

## 10. Sistem Persinyalan dan PPKA (SYS-06)

### 10.1 Keputusan: AUTOMATIC SIGNAL SYSTEM

- Sinyal dan rute berjalan **otomatis**. Pemain tidak mengatur lampu sinyal per sinyal.
- Pemain memantau seluruh aktivitas lewat **tampilan diagram PPKA** (Railway Control).
- Pemain tetap dapat mengatur **kebijakan operasional**: prioritas kereta, urutan berhenti, pilihan jalur/platform, kebijakan persilangan single track.

### 10.2 Konsep Dasar

| Konsep | Definisi di game |
|---|---|
| **Block section** | Segmen rel antara dua sinyal (atau sinyal dan ujung blok) yang hanya boleh ditempati satu kereta. Blok dibentuk otomatis: jalur terbuka setiap ±800 m (600 m di area padat, 1.200 m di luar kota), jalur platform stasiun = satu blok, jalur simpan = satu blok, pendekat wesel = blok khusus |
| **Signal aspect** | Tiga aspek untuk setiap sinyal: **Merah (Berhenti)**, **Kuning (Hati-hati, siap berhenti di blok berikut)**, **Hijau (Jalan lancar)**. Aturan penentuan aspek ada di §10.3 |
| **Occupancy** | Blok sedang ditempati kereta (badan kereta, bukan hanya kepala) |
| **Route reservation** | Pesan lintasan dari satu sinyal ke sinyal berikutnya (sampai blok tujuan) sebelum kereta masuk. Rute memesan semua blok dan wesel yang dilalui |
| **Interlocking** | Aturan penguncian yang menjamin dua rute yang bertabrakan tidak pernah aktif bersamaan, dan wesel terkunci pada posisi benar selama rute aktif |
| **Automatic route management** | Modul yang memilih rute berikutnya untuk setiap kereta sesuai layanan/jadwal, memesan rute, dan melepasnya setelah kereta melewati |

### 10.3 Cara Sistem Mencegah Konflik

**Invarian keselamatan (tidak boleh dilanggar, diverifikasi unit test):**
1. Satu blok hanya dapat dimiliki oleh **satu rute** pada satu waktu.
2. Dua rute yang memakai wesel atau blok yang sama tidak boleh sama-sama aktif.
3. Wesel terkunci pada posisi rute selama rute aktif.
4. Kereta hanya boleh masuk blok bila rute ke blok itu aktif dan sinyal masuk tidak merah (hijau atau kuning sesuai aturan aspek).
5. Jarak antar-kereta di blok yang sama selalu nol (hanya satu kereta per blok).

**Aturan aspek sinyal** (sinyal melindungi blok B1; B2 = blok berikutnya sesudah B1):
1. **Merah**: B1 terisi, atau B1 dimiliki rute lain, atau kereta belum memiliki rute yang memuat B1.
2. **Kuning**: B1 tersedia untuk rute kereta ini (bebas atau sudah dipesan rute ini), tetapi B2 tidak tersedia untuk rute ini (terisi, dimiliki rute lain, atau belum termasuk rute).
3. **Hijau**: B1 dan B2 tersedia untuk rute kereta ini.
Aspek adalah fungsi murni dari status blok, kepemilikan rute, dan tabel rute kereta; aspek tidak disimpan sebagai state terpisah.

**Alur permintaan rute:**
1. Kereta mendekati titik permintaan rute (satu blok sebelum sinyal). Modul rute meminta rute ke stasiun tujuan berikutnya.
2. Pengelola rute (route manager) memilih jalur: platform sesuai kebijakan, wesel sesuai topologi, lalu memeriksa interlocking.
3. Bila semua blok yang diminta bebas dan tidak ada rute bentrok: rute dipesan, wesel dikunci, sinyal masuk hijau. Sinyal yang melindungi blok pertama rute kereta berikutnya tetap **merah** sampai rute kereta itu dapat dipesan. Tidak ada sinyal yang menjadi kuning karena bloknya dipesan rute lain.
4. Bila bentrok: permintaan masuk antrean dengan skor prioritas. Sinyal tetap merah; kereta mengerem ke titik berhenti sinyal.
5. Setelah kereta keluar dari blok terakhir rute dan ekornya melewati sinyal keluar, rute dilepas bertahap per blok (blok belakang dilepas lebih dulu).

**Anti-deadlock dan prioritas:**
- Rute yang sudah memesan blok **tidak dapat diambil** oleh permintaan lain.
- Antrean permintaan diurutkan: (1) kelas prioritas layanan (KAJJ > KRL; dapat diubah pemain), (2) kereta yang sudah menunggu lebih lama, (3) nomor layanan. Penjadwalan ini deterministik.
- Mencegah deadlock: pengelola rute tidak memesan blok secara serakah lintas persimpangan. Reservasi dilakukan per rute hingga blok tujuan berikutnya (bukan seluruh lintasan), sehingga kereta tidak "mengunci" persimpangan terlalu awal. Bila terdeteksi dua kereta saling menunggu (siklus tunggu), kereta dengan prioritas lebih rendah dibatalkan rutenya dan dijadwalkan ulang; peristiwa ini dicatat sebagai "konflik rute diselesaikan" dan tampil di PPKA [PROPOSED].

**Keselamatan tambahan:**
- Bila kereta melewati sinyal merah (hanya bisa terjadi karena gangguan sistem sinyal atau pengereman darurat), perlindungan otomatis memicu pengereman darurat dan kereta berhenti; tidak ada tabrakan dalam simulasi karena invarian blok. Peristiwa dicatat.
- Gangguan sistem sinyal di suatu area (peluang kecil, 0,01/area/bulan) mengubah area ke **mode degradasi**: kecepatan maksimum 40 km/jam, headway manual 10 menit, dan hanya satu kereta per area yang diizinkan masuk. PPKA menampilkan peringatan.
- Single track: blok jalur tunggal hanya boleh dimiliki satu kereta; persilangan dilakukan di stasiun/stasiun dengan jalur simpan. Kebijakan persilangan: **otomatis** (kereta yang menunggu dipilih berdasarkan simpangan jadwal dan prioritas) atau **utamakan arah** (misal arah Jakarta diutamakan pada jam sibuk) [PROPOSED].

### 10.4 Kapasitas, Headway, dan Kelas Kecepatan

- Headway minimum sistem: **180 detik** per arah pada double track (setara 20 kereta/jam) [PROPOSED]. Bila blok pendek dan kereta cepat, headway nyata dibatasi panjang blok. Satu sinyal membutuhkan blok kosong + blok kuning untuk kereta berikutnya.
- Kecepatan izin diambil dari: batas kecepatan segmen, batas kecepatan rangkaian, dan jarak pandang sinyal (kuning memerintahkan berhenti di blok berikut). Kereta mengerem sesuai kurva kecepatan sehingga berhenti di titik berhenti sinyal.
- Waktu dwell stasiun dihitung otomatis dari jumlah penumpang naik-turun dan fasilitas stasiun (§9.4), lalu dipakai sebagai acuan jadwal.

### 10.5 Diagram PPKA (Railway Control)

Panel **Railway Control / PPKA** menampilkan diagram skematik yang dibuat otomatis dari graf jaringan (tata letak skematik per layanan/koridor, bukan peta geografis). Isi:

| Elemen | Tampilan |
|---|---|
| Railway schematic | Garis horizontal per koridor; stasiun sebagai kotak berlabel; wesel sebagai belah; percabangan ditampilkan bercabang |
| Status sinyal | Lingkaran warna hijau/kuning/merah di setiap blok, berkedip untuk peringatan |
| Status jalur | Blok kosong (abu), terpesan (biru muda), terisi (biru tua); jalur single/double digambar sesuai jumlah jalur |
| Posisi kereta | Persegi panjang kecil berlabel nomor layanan dan rangkaian |
| Occupancy block | Indikator blok terisi; daftar blok yang sedang terisi beserta keretanya |
| Rute kereta | Garis putus-putus dari posisi kereta ke tujuan yang dipesan, plus daftar rute aktif |
| Konflik rute | Peringatan "konflik rute diselesaikan" dan blok yang menjadi titik tunggu |
| Status stasiun | Kepadatan peron, jalur platform terpakai, kondisi |
| Peringatan gangguan | Daftar kejadian aktif: sinyal degradasi, LAA mati, rel rusak, kereta mogok, bencana |
| Detail kereta | Klik kereta: rangkaian, layanan, kecepatan, simpangan jadwal, target sinyal, rute, daftar penumpang agregat |

**Kebijakan operasional yang dapat diatur pemain** (panel yang sama):
- Prioritas jenis layanan pada persimpangan dan antrean rute (urutan KAJJ/KRL).
- Kebijakan persilangan single track (otomatis / utamakan arah pada jam tertentu).
- Kebijakan jalur platform stasiun (otomatis / utamakan jalur tertentu).
- Batas headway minimum layanan (bukan di bawah 180 detik).
- Tujuan penundaan: "kereta ekspres tidak berhenti" (pilihan berhenti per layanan diatur di §11.4).

---

## 11. Sistem Armada dan Layanan (SYS-07, SYS-08)

### 11.1 Keputusan: FLEET MANAGEMENT

Kereta dikelola sebagai **armada** (kumpulan rangkaian). Pemain dapat:
- Membeli armada (dari pasar armada; ketersediaan stok terbatas untuk KRL bekas [PROPOSED]).
- Menjual armada (40% nilai buku, hanya di depo).
- Menambah rangkaian (jumlah kereta per rangkaian: 4–12 kereta untuk KRL, 6–10 kereta untuk KAJJ).
- Mengatur komposisi armada (jumlah kereta per rangkaian; kapasitas, harga, dan perawatan berskala proporsional; kecepatan sedikit turun bila rangkaian sangat panjang).
- Menentukan jalur operasional (layanan/line yang dilayani).
- Menentukan jumlah armada aktif per layanan.
- Menyimpan armada cadangan (di depo; biaya perawatan 40%).
- **Slot depo**: setiap rangkaian yang dimiliki (aktif, cadangan, perawatan, dikirim) menempati satu slot depo. Pembelian rangkaian ditolak bila total slot depo tidak cukup. Rangkaian aktif di luar jam operasi tetap memakai slot depo; jalur simpan stasiun hanya untuk persilangan/menunggu sementara dan bukan pengganti slot depo [PROPOSED].
- Mengirim armada untuk perawatan (di depo; tidak beroperasi selama waktu perawatan; memulihkan reliability).

### 11.2 Statistik Tiap Jenis Kereta (Estimasi Gameplay)

| Atribut | KRL Bekas Jepang (KRL-BJ) | KRL Produksi Lokal (KRL-Lokal) | Kereta Jarak Jauh (KAJJ) |
|---|---|---|---|
| Moda | KRL Commuter Line | KRL Commuter Line | KAJJ (diesel) |
| Propulsi | Listrik (wajib LAA) | Listrik (wajib LAA) | Diesel (tidak butuh LAA) |
| Rangkaian dasar | 8 kereta | 8 kereta | 8 kereta (1 lokomotif + 7 kereta) |
| Kapasitas (8 kereta) | 1.000 penumpang | 1.050 penumpang | 520 penumpang |
| Kecepatan maksimum | 100 km/jam | 110 km/jam | 120 km/jam |
| Harga pembelian | Rp1,5 T | Rp3,0 T | Rp4,0 T |
| Biaya perawatan (aktif) | Rp1,8 M/bulan | Rp2,4 M/bulan | Rp3,2 M/bulan |
| Konsumsi energi | 16 kWh/km | 14 kWh/km | 12 liter solar/km |
| Reliability dasar | 74% | 88% | 84% |
| Kondisi teknis awal | 70 | 100 | 100 |
| Umur | Sisa 15 tahun (usia awal 15 dari 30) | 30 tahun | 28 tahun |
| Kenyamanan (0–100) | 60 | 76 | 82 |

### 11.3 Kelebihan dan Kekurangan (Berdasarkan Atribut)

| Jenis | Kelebihan | Kekurangan | Cocok untuk |
|---|---|---|---|
| KRL-BJ | Harga beli termurah (Rp1,5 T); pengiriman cepat (langsung tersedia); biaya perawatan rendah | Reliability 74% → mogok lebih sering; kenyamanan 60 → kepuasan lebih rendah; umur sisa 15 tahun → nilai jual cepat turun; konsumsi energi lebih tinggi per km | Layanan padat jangka pendek, koridor yang butuh kapasitas cepat |
| KRL-Lokal | Reliability 88%; kenyamanan 76; umur 30 tahun; konsumsi energi terendah | Harga beli 2× KRL-BJ; waktu pengiriman 3 hari permainan; perawatan bulanan lebih tinggi | Layanan utama jangka panjang, koridor ramai |
| KAJJ | Kecepatan tertinggi 120 km/jam; kenyamanan 82; tidak membutuhkan LAA; kapasitas duduk dominan | Kapasitas total kecil (520); harga beli tertinggi; bahan bakar solar lebih mahal per km daripada listrik (harga solar tetap Rp10.000/liter di v1.0); tidak bisa dipakai untuk layanan komuter padat | Layanan antarkota, koridor panjang, wilayah tanpa LAA |

- Kelebihan/kekurangan murni berasal dari atribut, bukan stereotip negara asal.
- **Umur dan reliability**: setiap rangkaian memiliki `usia` (tahun) dan `kondisiTeknis` 0–100%. Kondisi teknis turun seiring km tempuh dan usia (0,4 poin per 1.000 km + 2 poin per tahun permainan). Perawatan di depo menaikkan kondisi teknis (+25 poin per siklus perawatan 2 hari, maks 100) dan mengurangi peluang mogok. Reliability efektif = reliability dasar × (kondisiTeknis/100 × 0,5 + 0,5) — untuk KRL-BJ pada kondisi awal 70: 74% × 0,85 = **62,9%**. Rangkaian dengan usia melebihi umur: biaya perawatan +50%, reliability −15 poin.
- **Depresiasi nilai jual**: nilai buku = 70% harga beli × (1 − usia/umur), minimum 0.
- **Pengiriman**: KRL-BJ tersedia langsung (stok bekas, maksimum 40 rangkaian per game); KRL-Lokal dan KAJJ dikirim 3 hari permainan setelah pembelian.

### 11.4 Layanan (Line) dan Komposisi Armada

Pemain mendefinisikan **Layanan**:

| Atribut Layanan | Keterangan |
|---|---|
| Nama & warna | Untuk tampilan peta dan diagram |
| Moda | KRL atau KAJJ |
| Daftar stasiun | Minimal 2 stasiun, urut; boleh ada stasiun yang dilewati (ekspres) |
| Waktu operasi | Default 05:00–23:00 (KRL), 05:00–21:00 (KAJJ) |
| Headway atau jumlah rangkaian | Pemain memilih: headway target (menit) atau jumlah rangkaian aktif; sistem menghitung jadwal |
| Komposisi rangkaian | Rangkaian yang ditugaskan dan jumlah kereta per rangkaian |
| Tarif | Mengikuti kebijakan tarif global atau pengali khusus layanan [PROPOSED] |

- **Jadwal dibuat otomatis**: dari waktu tempuh (kecepatan izin + dwell) dan headway. Kereta pertama berangkat pada waktu mulai operasi; kereta terakhir selesai paling lambat 30 menit setelah waktu selesai. Di luar jam operasi kereta kembali ke depo atau disimpan di jalur simpan.
- **Validasi layanan**: semua stasiun ada, rel tersambung, LAA lengkap untuk KRL, ada depo yang terhubung (koneksi ke stasiun) dan minimal 1 rangkaian aktif. Jumlah rangkaian minimum = ceil(siklus pulang-pergi / headway). 
- **KRL dan KAJJ tidak boleh berbagi layanan yang sama** (layanan memiliki satu moda). Stasiun KRL dan stasiun KAJJ terpisah pada v1.0 [PROPOSED].
- **Jam operasi & waktu malam**: kereta tidak berjalan di luar waktu operasi; tidak ada layanan malam kecuali KAJJ (dapat diatur).

### 11.5 Siklus Hidup Rangkaian

`Dibeli → Dikirim (KAJJ/Lokal) → Tiba di depo → Ditugaskan (aktif di layanan) / Cadangan → Perawatan (2 hari) → Aktif kembali`

- Perawatan berkala: sistem menyarankan perawatan setiap kondisi teknis < 60 atau setiap 30 hari permainan; pemain juga dapat menjadwalkan manual.
- Kereta tidak dapat menjadi aktif setidaknya 1 jam setelah selesai perawatan.
- Rangkaian cadangan tetap menempati slot depo dan membayar 40% biaya perawatan.
- Jual rangkaian hanya di depo, tidak sedang bertugas.

---

## 12. Jenis Transportasi Versi Awal

### 12.1 Dua Moda v1.0 [WAJIB]

| Moda | Definisi di game | Prasarana | Armada |
|---|---|---|---|
| **KRL Commuter Line** | Kereta api perkotaan listrik dengan perhentian rapat (jarak stasiun 1–4 km), jam sibuk padat, headway rendah | Wajib LAA dan stasiun KRL | KRL-BJ, KRL-Lokal |
| **KAJJ (Kereta Api Jarak Jauh)** | Kereta api antarkota dengan perhentian longgar (jarak stasiun 10–40 km), kapasitas duduk dominan, jarak tempuh panjang | Rel tanpa keharusan LAA; stasiun KAJJ | KAJJ |

### 12.2 Konsekuensi Desain

- KRL dan KAJJ **tidak berbagi stasiun** di v1.0; keduanya boleh berbagi rel di koridor yang sama (KAJJ bisa lewat jalur KRL, dengan prioritas yang diatur pemain).
- Tidak ada moda lain yang diimplementasikan di v1.0.

### 12.3 Rencana Pengembangan Masa Depan [FUTURE]

| Moda | Catatan rencana |
|---|---|
| MRT (kereta berat listrik dalam kota) | Stasiun khusus, kapasitas lebih besar, kemungkinan jalur layang/bawah tanah |
| LRT (kereta ringan) | Rangkaian lebih pendek, radius belok lebih kecil, biaya lebih rendah |
| Bus/BRT pengumpan | Koneksi ke stasiun, simulasi agregat jalan |
| Kereta barang | Kontrak angkutan barang, jadwal terpisah, pendapatan berbasis ton-km |
| Kereta cepat | Kecepatan > 200 km/jam, butuh rel khusus dan LAA khusus |

Moda masa depan tidak boleh menambah kompleksitas pada v1.0; antarmuka layanan dan armada sudah menyediakan kolom `moda` agar mudah diperluas.

---

## 13. Sistem Penumpang (SYS-09)

### 13.1 Prinsip: Simulasi Agregat

- v1.0 **tidak** memakai NPC 3D individual. Penumpang diwakili angka: antrean per stasiun per tujuan, dan penumpang di dalam kereta.
- Simulasi penumpang berjalan di dalam mesin simulasi, **setiap 1 menit permainan** (10 tick), bukan setiap tick.
- Data penumpang yang disimpan: antrean per stasiun per stasiun tujuan (satu entri untuk setiap stasiun tujuan yang dapat dijangkau layanan dari stasiun itu), penumpang di setiap rangkaian (total dan per tujuan turun), statistik harian.

### 13.2 Zona dan Data Wilayah

- Wilayah dibagi menjadi **zona** (sel grid ±500 m × 500 m di area perkotaan, kelurahan/kecamatan di area lain). Zona menyimpan: jumlah penduduk, kepadatan, bobot perkantoran, industri, sekolah/universitas, pusat perbelanjaan, dan tingkat ekonomi.
- Data berasal dari data geografi nyata yang diolah saat build (populasi: GHS-POP R2023A; elevasi: Copernicus DEM GLO-30 Public; batas: OSM; lihat §2.1) dan **pembulatan gameplay** (bukan data statistik resmi). Nilai awal zona ada di `GAME_BALANCING.md` §6.
- Setiap jam permainan, zona menghasilkan permintaan perjalanan sesuai profil waktu:
  - Hari kerja: puncak pagi 06:00–09:00 (23% perjalanan harian), puncak sore 16:00–19:00 (24%), siang 09:00–16:00 (35%), malam 19:00–06:00 (18%).
  - Akhir pekan: puncak lebih landai (10% pagi, 12% sore), total 70% dari hari kerja.
- Tujuan perjalanan: kerja (40%), sekolah/kuliah (20%), belanja/rekreasi (20%), lain-lain (20%). Bobot zona tujuan mengikuti atribut zona (perkantoran, universitas, pusat perbelanjaan, penduduk lain).

### 13.3 Faktor Permintaan

| Faktor | Cara masuk model |
|---|---|
| Jumlah penduduk | Basis bangkitan perjalanan zona |
| Kepadatan | Menggeser moda jalan kaki ke akses stasiun; zona padat dekat stasiun lebih banyak memakai kereta |
| Kawasan perkantoran | Bobot tujuan kerja |
| Kawasan industri | Bobot tujuan kerja (terutama KRL) |
| Sekolah & universitas | Bobot tujuan sekolah |
| Pusat perbelanjaan | Bobot tujuan belanja |
| Jam sibuk | Profil waktu §13.2 |
| Harga tiket | Elastisitas −0,6 terhadap pengali tarif (tarif naik 10% → permintaan turun 6%) |
| Kualitas pelayanan | Waktu tunggu, kepadatan kereta, kenyamanan armada, kondisi stasiun |

### 13.4 Alur Simulasi (Langkah per Menit Permainan)

1. **Bangkitan**: untuk setiap zona dan setiap pasangan asal-tujuan, hitung perjalanan potensial dengan model gravitasi: `T(asal,tujuan) = G × P_asal^0,8 × A_tujuan^1,0 / f(jarak/perjalanan)`. Hanya zona yang berada dalam radius akses stasiun yang dipertimbangkan.
2. **Akses ke stasiun**: setiap zona terhubung ke stasiun dalam radius jalan kaki (KRL 800 m, KAJJ 2.500 m). Waktu akses = jarak / kecepatan jalan 5 km/jam (KAJJ: ditambah waktu akses kendaraan pengumpan 10 menit). Zona dapat terhubung ke beberapa stasiun; dipilih berdasarkan biaya umum terendah.
3. **Pemilihan rute**: untuk setiap pasangan stasiun asal-tujuan, cari rute dengan **biaya umum** terendah: tarif + waktu akses + waktu tunggu (½ headway) + waktu di kereta + penalti pindah (5 menit per pindah) + penalti kepadatan. Maksimal 1 kali pindah antarlayanan KRL; KAJJ langsung antardua stasiun. Rute di-cache dan dihitung ulang bila jaringan/layanan/headway berubah atau setiap jam permainan.
4. **Antrean dan naik**: penumpang yang memilih stasiun masuk antrean stasiun per tujuan. Saat kereta berhenti di platform, penumpang turun (sesuai tujuan), lalu penumpang naik sesuai sisa kapasitas dan urutan antrean (FIFO). Bila kereta penuh, penumpang tetap antre; bila antrean melebihi kapasitas peron, sebagian menunggu di luar peron. Penumpang yang pindah (maksimal 1 kali) turun, lalu masuk antrean `antrean[stasiun pindah][tujuan akhir]` dan tetap memakai kapasitas peron; waktu tunggu = ½ headway layanan kedua. Tiket dihitung sekali di stasiun asal; boarding kedua dihitung untuk iklan/sewa, bukan penumpang baru untuk subsidi.
5. **Kepuasan**: setiap penumpang yang selesai perjalanan memberi cap kepuasan (agregat) berdasarkan waktu tunggu, kepadatan, kenyamanan, dan keterlambatan. Ini menjadi input kepuasan masyarakat (§13.6).
6. **Statistik**: jumlah naik-turun, penumpang-km, load factor, penumpang tertinggal, dan antrean dicatat per jam, dirangkum per hari.

### 13.5 Efisiensi

- Jumlah zona aktif per wilayah dibatasi: Jakarta Raya ≤ 1.200 zona; wilayah lain ≤ 600 zona. Kompleksitas per menit permainan dibatasi O(zona × stasiun akses) untuk bangkitan dan O(rute cache) untuk pemilihan rute.
- Data perjalanan individu **tidak disimpan**. Yang disimpan hanya agregat antrean dan statistik.
- Saat kecepatan 8×, simulasi penumpang tetap berjalan setiap 1 menit permainan (tidak setiap tick), sehingga biaya tetap kecil.

### 13.6 Kepuasan Masyarakat

- Indeks 0–100 per wilayah, dihitung dari: ketepatan (30%), kepadatan kereta/peron (25%), kenyamanan armada & stasiun (20%), cakupan layanan (15%), dan keterjangkauan tarif (10%).
- Kepuasan mempengaruhi: pengali kinerja subsidi (§6.4), pertumbuhan permintaan (bila < 40, pertumbuhan turun 50%), dan berita/peringatan.
- Kepuasan ditampilkan di Passenger Statistics dan Financial Dashboard.
- Tidak ada "kemenangan" dari kepuasan; ini indikator keberlanjutan jangka panjang.

### 13.7 Tampilan Statistik Penumpang

- Peta koroplet zona: jumlah penumpang yang dihasilkan/ditarik per zona; lapisan antrean stasiun.
- Grafik: penumpang harian, load factor per layanan, jam sibuk, penumpang tertinggal.
- Tabel OD teratas (10 pasangan asal-tujuan terbesar) per layanan.
- Peta kepadatan stasiun dengan warna sesuai tingkat kepadatan.

---

## 14. Bencana dan Gangguan (SYS-11)

### 14.1 Jenis dan Risiko per Wilayah

Setiap wilayah punya **profil risiko** (0–3) untuk tiga bencana: banjir, longsor, dan gempa. Laju kejadian per bulan dihitung dari profil risiko × musim × pengali kesulitan. Musim hujan = bulan ≥ 11 atau bulan ≤ 3 (November–Maret); musim kemarau = bulan 4–10 (April–Oktober).

| Kejadian | Wilayah berisiko tinggi | Laju dasar (Normal, per bulan) | Durasi | Dampak utama |
|---|---|---|---|---|
| **Banjir** | Jakarta Raya, Banten pesisir, Jawa Tengah pesisir, Jawa Timur pesisir | Jakarta Raya: 0,35 (musim hujan ×2; kemarau ×0,4); wilayah lain: 0,10–0,25 | 6–48 jam | Segmen rel rendah/depresi tergenang: tidak bisa dilewati; stasiun dengan elevasi rendah tergenang |
| **Longsor** | Bandung & pegunungan Jawa Barat, Jawa Tengah, Sumatera, Sulawesi, Papua | 0,15 (musim hujan ×2,5; kemarau ×0,2) | 12–72 jam | Segmen rel pegunungan/perbukitan tertutup |
| **Gempa** [PROPOSED] | Sumatera, Jawa bagian selatan, Sulawesi, Bali-Nusantara, Papua | 0,04 | 4–24 jam | Kerusakan rel/stasiun di area terdampak, jalan lambat |
| **Gangguan LAA** | Semua wilayah dengan LAA | 0,02 per segmen LAA | 1–8 jam | KRL berhenti di segmen; KAJJ lewat lambat |
| **Kerusakan rel** | Semua wilayah | 0,01 per segmen per bulan (×2 bila kondisi < 50%) | 2–12 jam | Segmen ditutup atau batas kecepatan 20 km/jam |
| **Gangguan kereta (mogok)** | Semua wilayah | Per 1.000 km tempuh: (100 − reliability efektif) × 0,005 | 0,5–4 jam | Kereta berhenti, penumpang pindah ke kereta lain atau menunggu |
| **Gangguan stasiun** | Stasiun dengan kondisi < 50% | 0,02 per stasiun per bulan | 2–8 jam | Sebagian jalur/platform tidak dapat dipakai; dwell +20% |
| **Lonjakan penumpang** | Semua wilayah | 0,5 per bulan per layanan ramai (acak) | 1–3 hari | Permintaan ×1,5–2,5 di koridor; kepadatan meningkat |

Catatan peluang: semua laju di atas adalah **peristiwa yang berpotensi terjadi**; undian dilakukan per tick dengan peluang `lajuBulanan × durasiTick / (30 hari)` sehingga jumlah kejadian sebanding dengan waktu permainan. Penanganan gangguan mengikuti pengali kesulitan.

### 14.2 Dampak terhadap Operasional

- **Rel/genangan/longsor**: segmen ditutup (kereta tidak bisa lewat) atau dibatasi kecepatannya. Layanan yang terdampak: kereta berhenti di stasiun sebelumnya, jadwal dihitung ulang, penumpang menunggu atau dibatalkan. Bila ada jalur alternatif (lingkaran), rute dialihkan otomatis.
- **Gangguan LAA**: lihat §8.6.
- **Kereta mogok**: kereta berhenti di blok (dilindungi sinyal; kereta di belakang tertahan). Perbaikan lapangan atau derek ke depo (waktu tambah). Penumpang di dalam kereta tidak mendapat tiket kembali; kepuasan turun.
- **Lonjakan penumpang**: permintaan naik sementara; kapasitas terbatas → antrean dan kepadatan naik; pendapatan naik bila terlayani.

### 14.3 Dampak terhadap Jadwal, Pendapatan, Kepuasan

| Dampak | Besaran |
|---|---|
| Keterlambatan | Dicatat per kereta; ketepatan = (kereta tiba ≤ 5 menit dari jadwal) / total kereta |
| Pendapatan | Tiket hilang untuk penumpang yang tidak terlayani (20+ menit menunggu) atau kereta dibatalkan; subsidi juga hilang |
| Kepuasan | Banjir/longsor: −8 poin pada wilayah terdampak; gangguan LAA: −3 poin pada layanan terdampak; kereta mogok: −2 poin; lonjakan: −2 poin bila load factor > 110% |
| Biaya | Perbaikan: banjir Rp0,5–3 T; longsor Rp1–4 T; gempa Rp1–5 T; LAA Rp0,10–0,50 T; rel Rp0,10–1,0 T; kereta mogok Rp0,05–0,20 T (semua dikali pengali kesulitan) |
| Kepercayaan | Setelah kejadian besar, pertumbuhan permintaan turun 20% selama 1 bulan |

### 14.4 Infrastruktur Mitigasi

| Mitigasi | Cakupan | Biaya (estimasi gameplay) | Efek |
|---|---|---|---|
| **Drainase** (stasiun) | 1 stasiun | Rp0,5 T | Banjir di stasiun: durasi −50%, peluang kerusakan −40%, kepuasan −8 → −4 |
| **Drainase segmen** | 1 segmen rel rendah | Rp0,3 T/km | Segmen tidak tergenang pada banjir ringan; pada banjir besar durasi −50% |
| **Penguatan lereng** | 1 segmen perbukitan/pegunungan | Rp0,8 T/km | Peluang longsor −60%; bila terjadi, durasi −40% |
| **Sensor (rel/LAA)** | 1 segmen | Rp0,25 T per segmen | Gangguan LAA/rel terdeteksi lebih awal: durasi −50%, biaya −30% |
| **Sistem peringatan dini** | 1 wilayah | Rp2,0 T per wilayah | Semua bencana di wilayah: peluang −15%, waktu evakuasi/keputusan −50% durasi dampak kepuasan |
| **Jalur alternatif** | Jaringan (lingkaran) | Biaya rel normal | Bila segmen tertutup, layanan dialihkan otomatis; keterlambatan turun |
| **Perkuatan struktural stasiun** | 1 stasiun | Rp0,6 T | Gempa: peluang kerusakan stasiun −50% |

### 14.5 Panel Disaster & Events

- Daftar peringatan aktif (segera terjadi) dan kejadian berlangsung, dengan lokasi di peta, durasi tersisa, dan dampak.
- Riwayat kejadian (12 bulan terakhir).
- Tombol cepat membuka pembangunan mitigasi untuk lokasi yang disorot.
- Indikator musim dan prakiraan risiko bulan depan.

---

## 15. Sistem Ekspansi Wilayah (SYS-12)

### 15.1 Prinsip

- Awal permainan hanya **Jakarta Raya** terbuka. Provinsi lain **terkunci**.
- Membuka wilayah memerlukan **biaya izin ekspansi** (dibayar sekali) dan memenuhi syarat minimum.
- Membuka wilayah **tidak otomatis** memberi kepemilikan tanah atau seluruh infrastruktur. Pemain tetap harus membeli/membangun rel, stasiun, LAA, dan depo di wilayah itu.
- Setelah dibuka, **stasiun warisan** (aset lama/prasarana eksisting) dapat diakuisisi dengan biaya akuisisi = 60% biaya bangun baru stasiun setara [PROPOSED]. Tanpa akuisisi, stasiun warisan tidak dapat dipakai. Tidak ada tanah yang diberikan gratis.

### 15.2 Daftar Wilayah (Estimasi Gameplay)

Penduduk adalah angka perkiraan pembulatan untuk gameplay (bukan data resmi BPS). Biaya izin adalah nilai Normal Mode sebelum pengali kesulitan; nominal di `GAME_BALANCING.md` §10.

| ID | Wilayah | Izin | Penduduk (juta) | Potensi penumpang | Risiko geografis | Kesulitan konstruksi | Potensi ekonomi |
|---|---|---|---|---|---|---|---|
| R0 | Jakarta Raya | — (awal) | 32 | Sangat tinggi | Banjir tinggi | Sedang | Sangat tinggi |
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

- 12 wilayah ekspansi + Jakarta Raya = 13 wilayah.
- Wilayah tetangga Jakarta (R1, R2) memiliki biaya lebih rendah dan sambungan rel ke Jakarta Raya dapat dibangun untuk melayani lintas wilayah (antarkota KAJJ atau KRL lintas wilayah KRL [PROPOSED: KRL lintas wilayah diizinkan bila LAA tersambung]).

### 15.3 Aturan Membuka Wilayah

1. Wilayah dapat dibuka dari **Map View > Wilayah** (lapisan terkunci dengan ikon kunci).
2. Syarat yang ditampilkan sebelum membayar: biaya izin (termasuk pengali kesulitan & `harga izin ekspansi`), kas saat ini, dan peringatan bila kas akan negatif.
3. Setelah izin dibeli: data peta wilayah dimuat, zona penumpang aktif, stasiun warisan muncul sebagai aset yang bisa diakuisisi, dan pemain bebas membangun di wilayah itu.
4. Tidak ada pembatasan jumlah wilayah terbuka. Pemain dapat membuka beberapa wilayah sekaligus.
5. Wilayah baru memiliki pertumbuhan ekonomi sendiri; kepuasan masyarakat dihitung per wilayah.

### 15.4 Insentif dan Tantangan Ekspansi

- Wilayah dengan penduduk besar dan potensi ekonomi tinggi memiliki biaya izin dan kesulitan konstruksi lebih tinggi.
- Wilayah dengan risiko geografis tinggi memiliki laju bencana lebih besar tetapi biaya izin lebih rendah (atau potensi ekonomi tinggi seperti Kalimantan Timur).
- Terdapat **kontrak layanan pemerintah daerah** di wilayah baru (peluang muncul setelah wilayah dibuka) sebagai sumber pendapatan tambahan.

---

## 16. Sistem Penyimpanan, Save, dan Load (SYS-13)

### 16.1 Keputusan: BOTH

Tersedia **autosave** dan **manual save**, dengan **banyak slot**. Penyimpanan awal memakai **IndexedDB** di browser (data save dan preferensi UI pada object store `settings`). `localStorage` hanya untuk penanda sesi `sessionActive` dan salinan cadangan ringan preferensi UI non-kritis (≤ 4 KB, tanpa state atau save) bila IndexedDB tidak tersedia atau gagal. State simulasi dan save game tidak pernah disimpan di `localStorage`. Tidak ada cloud save di v1.0.

| Mekanisme | Kapan | Slot |
|---|---|---|
| Autosave | Setiap 2 hari permainan; setiap penutupan bulan; saat pemain keluar ke menu utama | 3 slot berputar (`auto-1`..`auto-3`) |
| Manual save | Kapan saja saat tidak dijeda oleh dialog | 6 slot bernama (`slot-1`..`slot-6`) |
| Quick save | Ctrl+S / tombol cepat | `quick` (1 slot) [PROPOSED] |
| Ekspor/impor | Unduh/unggah berkas `.ntsave.json` | — [PROPOSED] |

### 16.2 Isi Data Simulasi yang Disimpan

| Bagian | Isi |
|---|---|
| Meta | Versi skema (`schemaVersion`), versi game, nama save, mode, kesulitan, seed, tanggal dibuat/diubah, waktu permainan (hari/bulan/tahun), jam main (nyata) |
| Waktu | `totalTick`, kecepatan, status jeda, akumulator sisa |
| Peta & wilayah | Wilayah terbuka, status akuisisi stasiun warisan, status modul mitigasi wilayah, musim |
| Jaringan rel | Semua node dan segmen (geometri, tipe, jenis konstruksi, medan, kondisi, status LAA, blok sinyal, wesel) |
| Elektrifikasi | Segmen LAA, gardu traksi, sensor |
| Stasiun | Semua stasiun: nama, lokasi, jalur, fasilitas, kapasitas, kondisi, kepadatan, antrean (agregat) |
| Depo | Lokasi, kapasitas, slot rangkaian |
| Armada | Semua rangkaian: jenis, komposisi, usia, kondisi teknis, reliability efektif, status (aktif/cadangan/perawatan/dikirim), layanan, posisi (blok, jarak di blok), penumpang di kereta (agregat) |
| Layanan | Definisi layanan, jadwal, headway, rangkaian, kebijakan tarif |
| Persinyalan | Status blok, rute aktif, antrean rute, posisi wesel, kunci interlocking, mode degradasi |
| Penumpang | Zona (statistik tetap), antrean per stasiun per tujuan, statistik harian/bulanan, kepuasan masyarakat |
| Ekonomi | Kas, utang, pinjaman, amplop anggaran, buku besar bulanan (maks 120 bulan), laporan bulan berjalan, kontrak layanan, tarif |
| Gangguan | Kejadian aktif, jadwal/antrean kejadian, riwayat 12 bulan, status mitigasi |
| Sandbox | Opsi Sandbox yang dipilih (§4.2) |
| RNG | State PRNG (agar determinisme berlanjut setelah load) |

### 16.3 Format dan Ukuran

- Data disimpan sebagai objek JSON terstruktur (kelas datar: array numerik untuk data besar) lalu dikompresi dengan `CompressionStream('gzip')` bila tersedia. Target ukuran satu save jaringan besar: ≤ 3 MB terkompresi; save awal: < 300 KB.
- Setiap save menyimpan `checksum` (SHA-256 dari data tak terkompresi) dan `schemaVersion`.
- Struktur lengkap, migrasi, dan validasi ada di `TECHNICAL_DESIGN.md` §9.

### 16.4 Validasi, Backup, dan Pemulihan

**Validasi saat menyimpan**: serialisasi dari state simulasi yang konsisten (hanya pada batas tick); setelah tulis, baca ulang metadata untuk memastikan berhasil.

**Validasi saat memuat**:
1. Cek `schemaVersion` — bila lebih baru dari versi game, tolak dengan pesan. Bila lebih lama, jalankan rantai migrasi (`migrate_vN_to_vN+1`).
2. Cek `checksum` — bila tidak cocok, tandai save rusak.
3. Cek invariant penting: jumlah node/segmen/stasiun/rangkaian konsisten; semua ID referensi ada; `totalTick` ≥ 0; kas dan utang berupa angka valid; jumlah rangkaian per layanan sesuai.
4. Bila validasi gagal: tawarkan **pemulihan** ke autosave terakhir yang valid (auto-1, lalu auto-2, lalu auto-3). Save yang rusak tidak dihapus otomatis; pemain dapat menghapusnya manual.

**Backup**:
- Tiga autosave berputar: sebelum menulis `auto-1`, isinya digeser ke `auto-2`, `auto-2` ke `auto-3`.
- Sebelum penutupan bulan (yang mengubah keuangan), autosave harian sudah ada sehingga kondisi sebelum bulan bisa dipulihkan.
- Ekspor save menghasilkan berkas `.ntsave.json` yang bisa disimpan pemain di luar browser. Impor memvalidasi versi dan checksum.
- Jika IndexedDB tidak tersedia atau penuh: game menampilkan peringatan, menonaktifkan autosave, dan meminta pemain memakai ekspor manual.

**Pemulihan setelah crash/tertutup paksa**: saat Main Menu dimuat, sistem memeriksa penanda `sessionActive` di `localStorage`. Bila penanda ada tanpa penutupan normal, tampilkan dialog "Pulihkan permainan terakhir?" dengan pilihan autosave terbaru.

---

## 17. Teknologi (Ringkasan; detail di TECHNICAL_DESIGN.md)

### 17.1 Evaluasi Tumpukan yang Diusulkan

| Teknologi usulan | Cocok? | Alasan |
|---|---|---|
| **React** | Cocok | UI panel/komponen kompleks (14 layar/panel), ekosistem matang. Tidak dipakai untuk render per frame. |
| **TypeScript** | Sangat cocok | Kontrak data antarsistem, keamanan tipe untuk proyek besar. |
| **Vite** | Sangat cocok | Build cepat, dukungan Web Worker, code splitting per wilayah. |
| **MapLibre GL JS** | Cocok | Peta vektor 2D/3D ringan, mendukung pitch (tilt), bearing (rotate), zoom, layer kustom WebGL, tanpa ketergantungan vendor. |
| **Three.js** | Cocok (dengan catatan) | Kereta 3D low-poly. Dipasang sebagai **custom layer** MapLibre agar kamera tersinkron. Perlu perhatian pada sinkronisasi kamera dan picking. |
| **OpenStreetMap** | Cocok (dengan catatan) | Data nyata, lisensi ODbL (wajib atribusi). Tidak memakai tile server publik saat runtime; data diolah saat build menjadi GeoJSON/PMTiles statis. |
| **IndexedDB** | Sangat cocok | Save besar (MB) tidak muat di `localStorage` (batas ±5 MB). |

### 17.2 Teknologi Tambahan yang Direkomendasikan [PROPOSED]

| Kebutuhan | Rekomendasi | Alasan |
|---|---|---|
| Berbagi state UI | Zustand | Kecil, tanpa boilerplate; state simulasi tidak disimpan di React state |
| Akses IndexedDB | `idb` (pembungkus kecil) | Mengurangi kode boilerplate transaksi IndexedDB |
| Tes unit | Vitest | Terintegrasi Vite; cocok untuk menguji mesin simulasi |
| Tes E2E (fase akhir) | Playwright | Uji alur UI kritis |
| Kompresi save | `CompressionStream` bawaan browser | Tanpa dependensi |
| Peta dasar | PMTiles (satu berkas per wilayah) atau GeoJSON per wilayah | Dimuat sesuai kebutuhan; tidak memanggil server tile publik |

### 17.3 Evaluasi Apakah Ada yang Lebih Sesuai

- **Alternatif untuk Three.js**: render kereta 3D memakai WebGL mentah atau deck.gl. Tidak direkomendasikan karena Three.js lebih umum untuk model low-poly 3D dan mudah dipelihara. Namun v1.0 harus tetap bisa jalan pada mode 2D tanpa Three.js aktif (fallback bila WebGL 3D gagal).
- **Alternatif untuk MapLibre**: Leaflet (2D, tanpa pitch/bearing) — **tidak cocok** karena membutuhkan tilt/rotate. Google Maps — berbayar dan bergantung API key. **MapLibre dipertahankan.**
- **Alternatif untuk React**: Svelte/Vue — bisa, tetapi React sudah menjadi preferensi awal dan tidak ada kekurangan teknis yang signifikan.
- **Kesimpulan**: tumpukan React + TypeScript + Vite + MapLibre GL JS + Three.js + OSM olahan + IndexedDB **layak dipakai tanpa penggantian**, dengan aturan arsitektur: simulasi di Web Worker, MapLibre sebagai peta dasar, Three.js sebagai custom layer khusus objek 3D.

### 17.4 Aturan Arsitektur Wajib

1. Inti simulasi adalah TypeScript murni tanpa ketergantungan DOM/React/MapLibre/Three.js.
2. Inti simulasi berjalan di Web Worker dengan tick tetap 6 detik permainan.
3. UI mengirim perintah ke Worker; Worker mengirim snapshot berkala dan daftar event.
4. Tampilan peta membaca snapshot dan menggambar; tidak menghitung simulasi.
5. Semua angka gameplay berada di satu berkas parameter (`balance.ts`) agar bisa diuji dan diubah.

---

## 18. User Interface (SYS-14)

### 18.1 Prinsip UI

- Panel mengelompok di tepi layar agar peta tetap luas. Informasi penting (kas, tanggal, kecepatan, peringatan) selalu terlihat di bilah atas.
- Semua aksi destruktif (bongkar rel, jual stasiun, tutup layanan) meminta konfirmasi dan menampilkan dampaknya.
- Angka biaya yang berasal dari parameter gameplay memakai tooltip "estimasi gameplay"; label global ada di dokumen.
- Bahasa Indonesia; satuan uang ringkas (Rp160,0 T; Rp12,4 M; Rp850 jt).

### 18.2 Daftar Layar dan Panel

| # | Layar/Panel | Fungsi | Akses |
|---|---|---|---|
| 1 | **Main Menu** | Mulai: New Game, Load Game, Settings, Tentang/Kredit. Menampilkan versi dan atribusi OSM. | Aplikasi dibuka |
| 2 | **New Game** | Pilih mode (Sandbox/Normal), kesulitan (Easy/Normal/Hard), nama perusahaan, seed (opsional), opsi Sandbox, lalu mulai di Jakarta Raya | Main Menu > New Game |
| 3 | **Map View (HUD)** | Peta utama + bilah atas (kas, aset bersih, tanggal/jam, kecepatan, jumlah peringatan) + bilah kiri (tombol panel) + bilah kanan (konteks terpilih) + notifikasi | Mulai/setelah load |
| 4 | **Construction Menu** | Alat: Rel (single/double, jenis konstruksi), LAA + gardu, Stasiun, Depo, Mitigasi, Bongkar/Upgrade. Panel estimasi biaya dan validasi muncul saat menggambar | HUD > Konstruksi (B) |
| 5 | **Station Management** | Daftar stasiun; detail: jalur, fasilitas, kapasitas, kepadatan, kondisi; tombol upgrade, tambah jalur/siding, ganti nama, kebijakan platform | HUD > Stasiun; klik ikon stasiun di peta |
| 6 | **Fleet Management** | Daftar rangkaian (aktif/cadangan/perawatan/dikirim), pasar armada (beli), jual, komposisi kereta, penugasan ke layanan, pengiriman perawatan; statistik tiap jenis | HUD > Armada (F) |
| 7 | **Layanan (Line Manager)** [WAJIB] | Buat/edit layanan: pilih moda, daftar stasiun, jam operasi, headway/jumlah rangkaian, rangkaian yang ditugaskan, tarif | HUD > Layanan (L); juga dari Fleet/Station |
| 8 | **Railway Control / PPKA** | Diagram skematik, status sinyal/blok/rute/kereta/konflik, peringatan, kebijakan operasional (prioritas, persilangan, platform) | HUD > PPKA (P) |
| 9 | **Financial Dashboard** | Ringkasan kas/utang/aset, laba rugi bulanan, arus kas, amplop anggaran, pinjaman, kontrak layanan, grafik 12 bulan | HUD > Keuangan (K) |
| 10 | **Passenger Statistics** | Peta koroplet, grafik penumpang, load factor, antrean, OD teratas, kepuasan masyarakat | HUD > Penumpang |
| 11 | **Disaster & Events** | Peringatan dan kejadian aktif, riwayat, prakiraan risiko, tombol mitigasi | HUD > Bencana; ikon peringatan di bilah atas |
| 12 | **Settings** | Kecepatan maksimum, kualitas grafis, autosave, auto-pause tab, lanjut otomatis setelah tab aktif, kontrol, bahasa, opsi Sandbox (di Sandbox) | Menu (Esc) > Settings; Main Menu |
| 13 | **Save & Load** | Slot manual, autosave, quick save, ekspor/impor, hapus save, info save (tanggal, waktu permainan, mode) | Menu (Esc) > Simpan/Muat; Main Menu > Load Game |
| 14 | **Wilayah (Region Panel)** | Daftar wilayah: terkunci/terbuka, biaya izin, penduduk, potensi, risiko, tombol buka wilayah, stasiun warisan | HUD > Wilayah; klik wilayah di peta |

### 18.3 Navigasi Antarmenu

```
Main Menu
  ├─ New Game ──► Map View (HUD)
  ├─ Load Game ─► (pilih slot) ─► Map View
  ├─ Settings
  └─ Tentang/Kredit

Map View (HUD)  [Esc = menu jeda]
  ├─ Konstruksi (B) ──► Rel / LAA / Stasiun / Depo / Mitigasi ─► kembali ke Map View
  ├─ Stasiun ──► Station Management ──► (perbaiki/upgrade) ─► Map View
  ├─ Layanan (L) ──► Line Manager ──► Fleet/Stasiun/PPKA
  ├─ Armada (F) ──► Fleet Management ──► (beli/jual/atribut) ─► Line Manager
  ├─ PPKA (P) ──► klik kereta ──► detail kereta
  ├─ Keuangan (K) ──► Financial Dashboard ──► pinjaman/kontrak
  ├─ Penumpang ──► Passenger Statistics ──► klik stasiun ──► Station Management
  ├─ Bencana ──► Disaster & Events ──► mitigasi ──► Construction Menu
  ├─ Wilayah ──► Region Panel ──► buka wilayah ──► Map View (data wilayah dimuat)
  └─ Esc ──► Menu Jeda ──► Simpan/Muat, Settings, kembali ke Main Menu
```

- Semua panel dapat ditutup dengan Esc atau tombol tutup. Panel tidak memblokir simulasi kecuali dijeda (misal saat konfirmasi save/load).
- Istilah "PPKA" (Pengatur Perjalanan Kereta Api) dipakai di UI; definisi ada di Lampiran A.

---

## 19. Roadmap Pengembangan (Ringkas)

Urutan fase, tujuan, dependensi, kriteria selesai, rencana uji, dan risiko lengkap ada di `DEVELOPMENT_ROADMAP.md`. Ringkasnya:

| Fase | Nama | Hasil utama | Bergantung pada | Status |
|---|---|---|---|---|
| 0 | Game Design & Technical Planning | 6 dokumen ini + audit | — | Dokumen selesai; menunggu persetujuan |
| 1 | Map Engine | Peta Indonesia datar, kamera, waktu & loop simulasi, kerangka Worker, save dasar | Fase 0 | BELUM dimulai |
| 2 | Railway Infrastructure | Rel single/double, snapping, validasi, stasiun, depo, upgrade, biaya, save jaringan | Fase 1 | BELUM dimulai |
| 3 | Electrification & Signaling | LAA hybrid, gardu, blok, sinyal, interlocking, rute otomatis, diagram PPKA | Fase 2 | BELUM dimulai |
| 4 | Train Simulation | Armada, perawatan, layanan/jadwal, gerak kereta, 3D low-poly, KRL & KAJJ | Fase 3 | BELUM dimulai |
| 5 | Economy & Management | Pendapatan, pengeluaran, bulanan, utang, subsidi, kebangkrutan, laporan | Fase 4 | BELUM dimulai |
| 6 | Passenger Simulation & Events | Penumpang agregat, kepuasan, bencana/gangguan, mitigasi, statistik | Fase 4, 5 | BELUM dimulai |
| 7 | Regional Expansion | Wilayah terkunci/izin, 12 wilayah, stasiun warisan, tantangan lintas wilayah | Fase 6 | BELUM dimulai |

- Fase 0 belum ditutup sampai keenam dokumen disetujui. Phase 1 **tidak dimulai** dalam pekerjaan ini.
- Setiap fase harus lulus **kriteria selesai fungsional** (simulasi benar dan diuji), bukan hanya UI tampil.

---

## 20. Standar Kualitas, Prioritas Fitur, dan Risiko Desain

### 20.1 Prioritas Fitur

| Prioritas | Fitur |
|---|---|
| P0 (wajib rilis) | Peta + kamera; waktu + kecepatan; rel single/double + validasi; LAA hybrid; stasiun; sinyal blok otomatis + PPKA; armada KRL/KAJJ; layanan + jadwal; penumpang agregat; ekonomi bulanan; bencana + mitigasi; kontrak layanan; ekspansi wilayah; save/load; UI inti |
| P1 (opsional v1.0) | Quick save, ekspor/impor save, kebijakan tarif per layanan, KRL lintas wilayah (PROPOSED, Q-16), stasiun warisan (boleh ditunda ke v1.1 bila jadwal mepet) |
| P2 (masa depan) | MRT, LRT, bus pengumpan, kereta barang, kereta cepat, cloud save, layanan malam |

### 20.2 Konflik Desain yang Dicatat Saat Perancangan

| # | Konflik/ketegangan | Keputusan |
|---|---|---|
| K-01 | "Uang tidak terbatas" di Sandbox vs sistem anggaran | Uang tak terbatas adalah opsi Sandbox; biaya tetap dihitung untuk informasi. Mode Normal selalu terbatas. |
| K-02 | LAA hybrid (pemain memilih segmen) vs KAJJ sebagai moda awal | KAJJ memakai diesel agar jalur tanpa LAA tetap berguna. **PROPOSED** — lihat `OPEN_QUESTIONS.md` Q-01. |
| K-03 | Peta Indonesia nyata vs target komputer kelas rendah | Data disederhanakan dan dimuat per wilayah; tidak ada tile server eksternal saat bermain. |
| K-04 | 30 hari permainan = 12 jam nyata (lambat) vs kebutuhan bermain | Kecepatan hingga 8× (1 hari = 3 menit nyata) dan pengaturan kecepatan kustom. Batas 8× dipilih agar Worker tetap ringan. |
| K-05 | Kereta 3D low-poly vs MapLibre yang berbasis peta 2D/2.5D | Tampilan awal 2D; 3D hanya saat tilt > ambang; Three.js sebagai custom layer. Fallback 2D bila WebGL bermasalah. |
| K-06 | Stasiun KRL dan KAJJ berbagi lokasi / tidak | Dipisah di v1.0 untuk menyederhanakan validasi LAA dan platform; bisa diubah setelah v1.0. **PROPOSED** — Q-04. |
| K-07 | Biaya nyata (triliunan per km) vs ekonomi permainan yang dimainkan | Semua angka adalah estimasi gameplay; disimpan di satu berkas parameter agar mudah ditala. |

### 20.3 Risiko Desain Utama

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Ekonomi terlalu longgar/ketat | Mode Normal tidak menantang atau mustahil | Contoh skenario pembukaan di `GAME_BALANCING.md` §7.4 menjadi acuan uji; parameter di satu tempat; uji simulasi 30 tahun |
| Sistem sinyal terlalu rumit | Bug konflik/deadlock | Model blok sederhana, invarian keselamatan diuji unit, mode degradasi |
| Penumpang terlalu berat | fps turun | Simulasi agregat per menit permainan, batas zona, cache rute |
| Data peta terlalu besar | Muat lambat di kelas rendah | Simplifikasi geometri, per wilayah, PMTiles/GeoJSON, target muat awal ≤ 5 detik |
| Lingkup terlalu luas | Fase molor | Prioritas P0/P1, fitur FUTURE dipisah, setiap fase punya kriteria selesai |

---

## 21. Matriks Keterlacakan Kebutuhan

| ID | Kebutuhan | Bagian GDD | Fase | Cara verifikasi |
|---|---|---|---|---|
| FR-01 | Peta geografis Indonesia nyata, gaya datar putih-hijau, jalan abu-abu, vegetasi hijau, perkotaan sederhana | §2.1–2.2 | 1 | Pemeriksaan visual + cek atribusi OSM |
| FR-02 | Kamera 2D awal, zoom, rotate, tilt, navigasi bebas | §2.3 | 1 | Uji manual + uji snapshot kamera |
| FR-03 | 1 menit nyata = 1 jam; 24 menit = 1 hari; 12 jam = 30 hari | §3.1 | 1 | Uji unit konversi waktu + simulasi 24 menit/8× |
| FR-04 | Pause, normal, fast forward, pengaturan kecepatan | §3.2 | 1 | Uji unit + uji UI |
| FR-05 | Konsistensi waktu saat jeda, dipercepat, tab tidak aktif | §3.3 | 1 | Uji unit akumulator; uji determinisme (dua run seed sama) |
| FR-06 | Penutupan bulan dan laporan bulanan | §3.4, §6.5 | 5 | Uji unit siklus 30 hari; cek laporan |
| FR-07 | Sandbox dan opsi konfigurasinya | §4 | 2, 5 | Uji unit opsi; uji UI |
| FR-08 | Normal Mode mengaktifkan semua sistem | §4.1 | 5–7 | Uji integrasi |
| FR-09 | Tiga kesulitan dengan parameter berbeda | §5 | 5 | Uji unit pengali; bandingkan hasil simulasi |
| FR-10 | Modal Normal Rp160 T + alokasi awal | §6.2 | 5 | Uji unit inisialisasi |
| FR-11 | Tujuh pos pengeluaran bulanan | §6.3 | 5 | Uji unit buku besar bulanan |
| FR-12 | Lima sumber pendapatan | §6.4 | 5 | Uji unit pendapatan |
| FR-13 | Laporan keuangan (laba rugi, arus kas, amplop) | §6.5 | 5 | Uji snapshot laporan |
| FR-14 | Utang, bunga, batas utang, auto-pinjam | §6.6 | 5 | Uji unit |
| FR-15 | Subsidi pemerintah + pengali kinerja | §6.4, §6.6 | 5 | Uji unit formulir |
| FR-16 | Krisis dan kebangkrutan | §6.6 | 5 | Uji skenario saldo negatif |
| FR-17 | Gambar rel bebas + snapping + validasi | §7.3, §7.6 | 2 | Uji unit validasi; uji UI gambar |
| FR-18 | Biaya konstruksi (panjang, medan, jenis) | §7.4 | 2 | Uji unit kalkulator biaya |
| FR-19 | Single dan double track | §7.2 | 2 | Uji unit model jaringan |
| FR-20 | Upgrade single→double + pembatasan operasional | §7.5 | 2 | Uji unit + simulasi operasi |
| FR-21 | Percabangan dan wesel otomatis | §7.7 | 2, 3 | Uji unit graf + uji model |
| FR-22 | Validasi konektivitas jaringan | §7.6 | 2 | Uji unit kasus tepi |
| FR-23 | LAA hybrid: pilih segmen, estimasi biaya, bertahap | §8.1–8.4 | 3 | Uji unit + UI |
| FR-24 | Infrastruktur LAA, perawatan, validasi, dampak gangguan | §8.3–8.6 | 3 | Uji unit + skenario gangguan |
| FR-25 | KRL hanya di jalur dengan LAA memadai | §8.5 | 3, 4 | Uji unit validasi layanan |
| FR-26 | Atribut stasiun dan upgrade | §9.1–9.3 | 2 | Uji unit + UI |
| FR-27 | Hubungan jalur stasiun dengan kapasitas operasional | §9.4 | 2, 4 | Uji unit kapasitas dan dwell |
| FR-28 | Jalur kedatangan/keberangkatan/simpan, koneksi depo | §9.2 | 2, 3 | Uji unit topologi |
| FR-29 | Sinyal blok otomatis: blok, aspek, reservasi rute, interlocking, rute otomatis | §10.2–10.3 | 3 | Uji invarian keselamatan; uji skenario |
| FR-30 | Pencegahan konflik dan keselamatan simulasi | §10.3 | 3 | Uji unit invarian; uji beban 200 kereta |
| FR-31 | Diagram PPKA (semua elemen §10.5) | §10.5 | 3 | Uji komponen UI + data |
| FR-32 | Kebijakan operasional (prioritas, jalur, persilangan) | §10.5 | 3, 4 | Uji unit kebijakan |
| FR-33 | Manajemen armada lengkap | §11.1 | 4 | Uji unit + UI |
| FR-34 | Statistik tiga jenis kereta (kelebihan/kekurangan dari atribut) | §11.2–11.3 | 4 | Uji unit + tabel parameter |
| FR-35 | Hanya KRL dan KAJJ di v1.0 | §12 | 4 | Pemeriksaan daftar moda |
| FR-36 | Penumpang agregat dengan 9 faktor permintaan | §13 | 6 | Uji unit model; uji beban |
| FR-37 | Kepuasan masyarakat dan pengaruhnya | §13.6 | 6 | Uji unit + integrasi subsidi |
| FR-38 | Statistik penumpang | §13.7 | 6 | Uji komponen UI |
| FR-39 | Bencana/gangguan per wilayah + dampak | §14.1–14.3 | 6 | Uji unit peluang dan dampak |
| FR-40 | Mitigasi (7 jenis) | §14.4 | 6 | Uji unit efek mitigasi |
| FR-41 | Ekspansi wilayah berizin, 12 wilayah + Jakarta Raya | §15 | 7 | Uji unit + UI |
| FR-42 | Buka wilayah tidak memberi aset otomatis | §15.1 | 7 | Uji unit |
| FR-43 | Autosave, manual save, slot banyak, IndexedDB | §16.1–16.2 | 1, lalu setiap fase | Uji unit serialisasi + uji beban save |
| FR-44 | Validasi, backup, pemulihan save | §16.4 | 2, 7 | Uji unit save rusak/korup/versi lama |
| FR-45 | 14 layar/panel UI dan navigasinya | §18 | setiap fase | Uji E2E alur utama |
| FR-46 | Tumpukan teknologi + pemisahan simulasi dari tampilan | §17 | 1 | Tinjauan arsitektur + benchmark |
| FR-47 | Performa komputer kelas rendah | §2.4, TECHNICAL §10 | setiap fase | Benchmark 200 kereta, 30 fps minimum |
| FR-48 | Roadmap 8 fase dengan kriteria selesai | §19 | 0 | Tinjauan dokumen |

---

## Lampiran A — Istilah dan Singkatan

| Istilah | Arti |
|---|---|
| LAA | Listrik Aliran Atas: kawat kontak dan tiang untuk kereta listrik |
| KRL | Kereta Rel Listrik (commuter line) |
| KAJJ | Kereta Api Jarak Jauh |
| PPKA | Pengatur Perjalanan Kereta Api; di game berupa panel diagram kendali otomatis |
| Wesel | Titik percabangan rel yang dapat beralih posisi |
| Blok (block section) | Segmen rel antara dua sinyal yang hanya boleh ditempati satu kereta |
| Aspek sinyal | Warna sinyal: merah (berhenti), kuning (hati-hati), hijau (jalan) |
| Interlocking | Aturan penguncian yang mencegah rute bentrok |
| Reservasi rute | Pemesanan blok dan wesel untuk lintasan kereta sebelum masuk |
| Headway | Jarak waktu antarkereta pada satu arah layanan |
| Dwell | Waktu berhenti kereta di stasiun untuk naik-turun penumpang |
| Load factor | Rasio penumpang terhadap kapasitas |
| Depo | Tempat parkir, perawatan, dan persiapan rangkaian |
| Gardu traksi | Stasiun listrik yang menyuplai LAA |
| Tick | Langkah tetap simulasi = 6 detik permainan |
| Seed | Nilai awal pembangkit bilangan acak (PRNG) untuk determinisme |
| Amplop anggaran | Panduan pembagian dana awal per kategori, bukan rekening terpisah |
| T / M / jt | Triliun / miliar / juta rupiah |
| PROPOSED | Keputusan yang belum disetujui; ada di `OPEN_QUESTIONS.md` |

---

## Lampiran B — Laporan Audit Konsistensi

> Catatan koreksi: temuan audit independen dan koreksi lanjutan ada di `PHASE0_INDEPENDENT_AUDIT.md` dan `PHASE0_CORRECTION_REPORT.md`. Angka contoh acuan di §B.2 sudah diselaraskan setelah koreksi Phase 0 (depo besar Rp5 T): belanja Rp126,01 T; kas tersisa Rp33,99 T; biaya tetap Rp130,52 M; titik impas 63,8%.

Audit dilakukan pada 18 Desember 2026 terhadap enam dokumen v1.0: `GAME_DESIGN_DOCUMENT.md`, `TECHNICAL_DESIGN.md`, `GAME_BALANCING.md`, `DEVELOPMENT_ROADMAP.md`, `SYSTEM_DEPENDENCIES.md`, `OPEN_QUESTIONS.md`.

### B.1 Metode
- Pembacaan silang antardokumen dan pemeriksaan setiap rujukan bagian (`§`).
- Hitung ulang angka kunci: konversi waktu, biaya rel, LAA, stasiun, armada, energi, biaya bulanan, pendapatan, titik impas, pengali kesulitan.
- Penelusuran kebutuhan: 21 bagian brief → dokumen; FR-01–FR-48 → fase → uji.
- Pemeriksaan label `[WAJIB]`/`[OPSIONAL]`/`[FUTURE]`/`[PROPOSED]`.
- Pemeriksaan workspace: hanya enam berkas dokumen yang dibuat; tidak ada kode, dependency, build, atau perubahan file lain.

### B.2 Hasil Pemeriksaan Utama

| # | Pemeriksaan | Hasil | Bukti / catatan |
|---|---|---|---|
| 1 | Kelengkapan fitur wajib brief (21 bagian) | LULUS | Pemetaan di B.3; FR-01–FR-48 di §21 |
| 2 | Perhitungan waktu | LULUS | 1 detik = 1 menit; 24 menit = 1 hari; 12 menit = 12 jam; 12 jam = 30 hari (30 × 24 menit = 720 menit); 1 tahun = 360 hari = 144 jam nyata pada 1×; 1 tick = 6 detik permainan; 10 tick/detik pada 1×; 80 tick/detik pada 8×; 8×: 1 hari = 3 menit nyata, 30 hari = 90 menit nyata. Sama di GDD §3, BAL §2, TD §5.3, ROAD T1.1 |
| 3 | Angka GDD vs BAL | LULUS setelah koreksi A-01, A-02 | Modal Rp160 T; alokasi 42+28+30+25+6+17+12 = 160; contoh belanja 42,25+20,76+28+5+30 = 126,01 T; kas tersisa 160,00 − 126,01 = 33,99 T; biaya tetap 33,80+16,61+28+5+30+4,50+11,59+0,72+0,30 = 130,52 M; titik impas 63,8% (setelah koreksi Phase 0) |
| 4 | Tabel kesulitan | LULUS | 14 parameter identik di GDD §5.1 dan BAL §9 |
| 5 | Tabel armada | LULUS | 3 jenis (KRL-BJ, KRL-Lokal, KAJJ) identik di GDD §11.2 dan BAL §5.1; KAJJ diesel ditandai PROPOSED (Q-01) |
| 6 | Dependensi sistem | LULUS | 14 sistem, urutan topologis tanpa siklus langsung (DEP §4); kontrak dua arah dicatat sebagai `K`; INV-01–INV-17 dipakai TD §9.3 |
| 7 | Kelayakan teknologi | LULUS dengan catatan | Tumpukan dipertahankan; risiko utama sinkronisasi kamera MapLibre–Three.js dimitigasi dengan custom layer + fallback 2D (TD §8, T-01) |
| 8 | Keterlacakan fase | LULUS | Phase 0–7 di GDD §19, ROAD §2–§9, DEP §2 konsisten; setiap fase punya tujuan, fitur, dependensi, kriteria selesai, uji, risiko |
| 9 | Label status | LULUS dengan catatan | Semua usulan berlabel PROPOSED; tercatat Q-01–Q-28 (ditambah Q-29–Q-34 pada koreksi Phase 0). Catatan A-04 (stasiun warisan) dan A-05 (prioritas fitur) |
| 10 | Larangan pelaksanaan | LULUS | Tidak ada kode, prototype, build, instalasi dependency, atau perubahan source code |
| 11 | Angka bukan data resmi | LULUS | Semua angka diberi label estimasi gameplay di GDD, BAL, TD, ROAD; penduduk wilayah disebut perkiraan pembulatan |

### B.3 Pemetaan Brief ke Dokumen

| Bagian brief | Lokasi utama | Dokumen pendukung |
|---|---|---|
| 1 Konsep game | GDD §1 | TD §1, ROAD §1 |
| 2 Visual & peta | GDD §2 | TD §8, TD §12 |
| 3 Sistem waktu | GDD §3 | BAL §2, TD §5.3, §6 |
| 4 Mode permainan | GDD §4 | ROAD §6, BAL §7.6 |
| 5 Kesulitan | GDD §5 | BAL §9 |
| 6 Anggaran & keuangan | GDD §6 | BAL §3–§4, §7, TD §7.8 |
| 7 Pembangunan rel | GDD §7 | BAL §3.1–3.2, TD §7.1 |
| 8 Elektrifikasi LAA | GDD §8 | BAL §3.3, TD §7.2 |
| 9 Stasiun | GDD §9 | BAL §3.4, TD §7.3 |
| 10 Persinyalan & PPKA | GDD §10 | TD §7.4, DEP §3 |
| 11 Armada | GDD §11 | BAL §5, TD §7.6 |
| 12 Jenis transportasi v1 | GDD §12 | GDD §1.4, ROAD §6 |
| 13 Penumpang | GDD §13 | BAL §6, TD §7.7 |
| 14 Bencana & gangguan | GDD §14 | BAL §8, TD §7.9 |
| 15 Ekspansi wilayah | GDD §15 | BAL §10, TD §7.10 |
| 16 Penyimpanan | GDD §16 | TD §9, DEP §5 |
| 17 Teknologi | GDD §17, TD §2–§3 | TD §13–§14 |
| 18 UI | GDD §18 | TD §8 |
| 19 Roadmap | GDD §19, ROAD | ROAD §2–§10 |
| 20 Output dokumen | Enam dokumen (lihat header) | — |
| 21 Standar kualitas | GDD §20–§21, TD §11 | Semua dokumen |

### B.4 Temuan dan Koreksi Selama Audit

| ID | Temuan | Status |
|---|---|---|
| A-01 | BAL §5.4 salah faktor 10 pada biaya energi per rangkaian (tertulis Rp8,06 M; seharusnya Rp0,81 M untuk KRL-BJ, Rp0,71 M untuk KRL-Lokal, Rp2,42 M untuk KAJJ). Total 15 rangkaian tetap Rp11,59 M, cocok dengan §7.4. | DIKOREKSI di BAL |
| A-02 | BAL §9 menghitung contoh Easy/Hard dari basis Rp91,01 T; seharusnya Rp95,01 T (termasuk depo). Easy menjadi ±Rp98,26 T; Hard ±Rp158,01 T. | DIKOREKSI di BAL |
| A-03 | Dua rujukan GDD ke TD meleset: rendering (§5 → §8) dan persilangan single track (§7.5 → §7.4). | DIKOREKSI di GDD |
| A-04 | Label stasiun warisan: GDD §15.1 `[PROPOSED]`, ROAD Phase 7 `[WAJIB]`. | DICATAT di Q-21 (rekomendasi: WAJIB) |
| A-05 | GDD §20.1 daftar P1 memuat sensor LAA/rel, padahal ROAD menjadikannya bagian mitigasi WAJIB. | DIKOREKSI di GDD (sensor dikeluarkan dari P1) |
| A-06 | Dua salah ketik di GDD §11: "depo tertutup" dan kalimat harga solar yang membingungkan. | DIKOREKSI di GDD |
| A-07 | Tabel §7.4 BAL sempat memuat baris energi yang belum dihitung. | DIKOREKSI di BAL |
| A-08 | Uji statistik bencana (ROAD T6.8, BAL U-08) bisa tidak stabil untuk satu run. | DICATAT: uji deterministik dengan seed tetap; toleransi ±50% hanya ilustrasi |

### B.5 Isu Tersisa (Tidak Menghalangi)
- Keputusan pemilik proyek setelah koreksi Phase 0: Q-03, Q-05, Q-06, Q-15 sudah diputuskan (18 Des 2026); Q-01 menjadi prasyarat sebelum Phase 3; Q-02, Q-21, Q-24, Q-25 dapat diputuskan sebelum Phase 4–7; Q-29–Q-34 sebelum fase yang tercantum di `OPEN_QUESTIONS.md`.
- Angka ekonomi adalah estimasi gameplay dan wajib dikalibrasi ulang di Phase 5 dengan uji bot 30 tahun.
- Performa aktual MapLibre + Three.js pada komputer kelas rendah belum dapat diukur (belum ada kode); target TD §10.1 menjadi acuan gerbang Phase 1 dan Phase 4.

### B.6 Kesimpulan
Keenam dokumen **konsisten dan lengkap** untuk dijadikan pedoman utama pengembangan NUSANTARA TRANSIT setelah pemilik proyek menyetujui `OPEN_QUESTIONS.md`. Semua fitur wajib dari brief tercakup. Tidak ada kode yang ditulis. **Phase 1 belum dimulai.**
