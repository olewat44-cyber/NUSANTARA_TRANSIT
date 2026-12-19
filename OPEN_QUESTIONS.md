# NUSANTARA TRANSIT — OPEN QUESTIONS (v1.0)

Daftar keputusan yang belum ditetapkan, beserta rekomendasi penyelesaian. Semua item berstatus **PROPOSED** sampai pemilik proyek menyetujui atau mengubahnya.

| Item | Nilai |
|---|---|
| Versi | 1.0 — 18 Desember 2026 |
| Status | Tahap perencanaan (Phase 0). Tidak ada kode. |
| Cara pakai | Setiap item punya ID `Q-xx`. Bila disetujui, pindahkan keputusan ke dokumen terkait (GDD/TD/BAL/ROAD) dan tandai item di sini sebagai "DISETUJUI (tanggal)". |
| Sudah diputuskan (18 Des 2026) | Q-03 (Jabodetabek), Q-05 (OSM + lisensi per sumber), Q-06 (format terstruktur, modular, dapat diperbarui), Q-15 (Chrome/Edge modern + fallback 2D) |
| Penghambat | Phase 1: tidak ada (setelah koreksi Phase 0). Prasyarat sebelum Phase 3: Q-01 (propulsi KAJJ) |

---

## 1. Ringkasan

| ID | Topik | Rekomendasi | Menghambat |
|---|---|---|---|
| Q-01 | Propulsi KAJJ: diesel atau listrik | KAJJ diesel di v1.0; KAJJ listrik masuk daftar fitur masa depan | **Prasyarat Phase 3** (angka BAL) |
| Q-02 | Tarif KRL rata-rata Rp15.000 dan subsidi Rp4.000 | Pertahankan sebagai estimasi gameplay; kalibrasi ulang di Phase 5 | — |
| Q-03 | Definisi wilayah "Jakarta Raya" dan penggabungan provinsi | **DISETUJUI**: Jakarta Raya = Jabodetabek; provinsi kecil digabung sesuai BAL §10 | — |
| Q-04 | Stasiun KRL dan KAJJ terpisah atau berbagi | Terpisah di v1.0 | Phase 2 |
| Q-05 | Lisensi OSM: atribusi dan distribusi data turunan | **DISETUJUI**: OSM dengan atribusi ODbL dan kepatuhan lisensi; lisensi setiap sumber data tambahan dicatat terpisah (GDD §2.1) | — |
| Q-06 | Format data peta: PMTiles atau GeoJSON | **DISETUJUI**: format terstruktur, modular, dapat diperbarui — PMTiles per wilayah untuk peta dasar; GeoJSON per layer/wilayah untuk zona, medan, stasiun warisan; metadata `sources.json` | — |
| Q-07 | Biaya pembebasan lahan terpisah | Tidak terpisah; sudah termasuk faktor "kawasan padat" 1,30 | — |
| Q-08 | Pajak perusahaan dan depresiasi akuntansi | Tidak ada pajak di v1.0; depresiasi hanya untuk nilai buku (40% jual) | — |
| Q-09 | Identitas perusahaan dan warna layanan | Nama bebas (maks 32 karakter); warna per layanan; tanpa unggah logo | — |
| Q-10 | Bahasa dan lokalisasi | Indonesia saja di v1.0 | — |
| Q-11 | Batas jalur platform (6) dan siding (4) | Sesuai GDD §9.2 | — |
| Q-12 | Harga listrik dan solar tetap atau berfluktuasi | Tetap di v1.0 (Rp2.500/kWh; Rp10.000/liter) | — |
| Q-13 | Auto-pause saat tab tidak aktif | Default aktif; dapat dimatikan di Settings; opsi lanjut otomatis (auto-resume) default OFF | — |
| Q-14 | Kecepatan maksimum 8× atau lebih tinggi | 8×; opsi 16× dicatat sebagai masa depan | — |
| Q-15 | Target browser minimum | **DISETUJUI**: Chrome dan Edge ≥ 110 (versi modern); fallback 2D untuk perangkat lemah; Firefox/Safari bukan target resmi | — |
| Q-16 | KRL lintas wilayah | Diizinkan bila LAA kedua wilayah tersambung dan wilayah terbuka | Phase 7 |
| Q-17 | Kontrak layanan: jumlah dan tawaran | Maksimum 4 kontrak aktif; tawaran acak ber-seed | — |
| Q-18 | Insiden kepadatan > 120% dan gangguan sinyal acak | Dipertahankan dengan peluang kecil (BAL §8) | — |
| Q-19 | Tarif manual bebas | Hanya pengali 0,7–1,3 per moda; bukan tarif bebas | — |
| Q-20 | Zona waktu Indonesia | Satu jam permainan (WIB) untuk semua wilayah | — |
| Q-21 | Stasiun warisan: WAJIB atau OPSIONAL | WAJIB di Phase 7 dengan akuisisi 60% biaya bangun baru | — |
| Q-22 | Rel referensi OSM | Hanya tampilan; tidak bisa dipakai; pemain membangun rel baru | — |
| Q-23 | Batas teknis: 400 rangkaian, 4.000 zona | Disetujui sebagai batas teknis v1.0 | — |
| Q-24 | Jam operasi KAJJ dan layanan malam | Default 05:00–21:00; pemain boleh memperpanjang hingga 24 jam untuk KAJJ | — |
| Q-25 | Hari libur nasional dan lonjakan musiman | Lonjakan acak + 4 jadwal libur gameplay per tahun (Lebaran, Natal, Tahun Baru, libur sekolah) | — |
| Q-26 | Nama rilis, domain, dan hosting | Nama tetap NUSANTARA TRANSIT; hosting statis CDN | — |
| Q-27 | Monetisasi dan telemetri | Tidak ada di v1.0 | — |
| Q-28 | Versi save saat pembaruan game | `schemaVersion` naik + fungsi migrasi wajib di setiap perubahan struktur | — |
| Q-29 | Aturan penugasan rangkaian ke trip dan layover (F-09) | Satu rangkaian untuk satu layanan per hari; trip berikutnya diambil setelah dwell puncak; layover minimum 10 menit di stasiun ujung; rangkaian kembali ke depo di luar jam operasi | Phase 4 |
| Q-30 | Detail kuantitatif model permintaan: bobot tujuan, perjalanan per zona per jam, fungsi jarak (F-08) | Gravitasi dengan kalibrasi total perjalanan per wilayah; bobot 9 faktor (FR-36); kalibrasi Phase 6 | Phase 6 |
| Q-31 | Algoritma persilangan single track (F-10) | Token blok: hanya satu kereta memegang token per segmen single; persilangan hanya di stasiun/jalur simpan; prioritas layanan menentukan urutan | Phase 3 |
| Q-32 | KRL lintas wilayah: WAJIB atau OPSIONAL (F-26) | OPSIONAL (PROPOSED) di Phase 7; bergantung pada LAA tersambung | Phase 7 |
| Q-33 | Koefisien mogok 0,005 dan gangguan stasiun 0,02 (F-21, F-31) | Kalibrasi Phase 4 dengan uji U-09 (target 0,5–1,5 mogok per rangkaian per bulan; gangguan stasiun ≤ 0,05 per bulan per wilayah) | Phase 4 |
| Q-34 | Keterjangkauan bila wilayah hanya dilayani KAJJ (F-16) | Komponen keterjangkauan = 60 (netral); KAJJ tidak dimasukkan ke tarif rata-rata KRL (BAL §6.4) | Phase 6 |

---

## 2. Rincian Setiap Pertanyaan

### Q-01 — Propulsi KAJJ
- **Kondisi saat ini:** GDD §8.5 dan §11.2 menetapkan KAJJ diesel (tidak butuh LAA); KRL wajib LAA. Ini membuat pilihan LAA hybrid bermakna. Belum disetujui.
- **Opsi:** (a) KAJJ diesel di v1.0; (b) KAJJ listrik sehingga semua kereta butuh LAA; (c) dua varian KAJJ (diesel dan listrik) sejak v1.0.
- **Rekomendasi:** (a). Alasan: LAA hybrid baru punya konsekuensi nyata; pemain bisa melayani wilayah tanpa elektrifikasi; lingkup lebih kecil.
- **Bila diputuskan (b):** Banyak angka di BAL §5.1, §7.4 berubah; layanan KAJJ tanpa LAA tidak ada; pengali ekonomi perlu ditinjau ulang.
- **Status:** PRASYARAT SEBELUM PHASE 3 (dipindahkan dari Phase 1 sesuai koreksi Phase 0).
- **Dampak bila tidak diputuskan:** Phase 1 dan 2 tetap bisa jalan (peta, waktu, rel, stasiun), tetapi tabel armada, LAA, sinyal, dan angka ekonomi BAL §5/§7 tidak bisa dikunci.

### Q-02 — Tarif KRL dan Subsidi
- **Kondisi saat ini:** Tarif KRL Rp6.000 + Rp750/km (rata-rata Rp15.000 untuk 12 km); subsidi Rp4.000/penumpang; titik impas contoh 63,8% beban (BAL §7.4, setelah koreksi Phase 0).
- **Rekomendasi:** Pertahankan; kalibrasi di Phase 5 memakai uji bot 30 tahun (BAL §11). Bila terasa tidak realistis, turunkan tarif dan naikkan subsidi dengan total pendapatan sama.

### Q-03 — Definisi Wilayah
- **Kondisi saat ini:** Jakarta Raya = Jabodetabek (DKI Jakarta + Kota/Kabupaten Bekasi, Depok, Tangerang, Tangerang Selatan, Bogor). 12 wilayah lain mengikuti penggabungan provinsi di BAL §10.
- **Status: DISETUJUI (18 Des 2026).** Wilayah awal = Jabodetabek; data batas diambil dari OSM (admin level provinsi/kabupaten) yang diolah saat build (GDD §2.1).

### Q-04 — Stasiun KRL dan KAJJ
- **Kondisi saat ini:** Dipisah di v1.0 (satu stasiun satu moda).
- **Rekomendasi:** Pertahankan pemisahan agar validasi LAA, platform, dan kapasitas tetap sederhana. Berbagi stasiun dicatat sebagai fitur masa depan.

### Q-05 — Lisensi OSM
- **Kondisi saat ini:** Data OSM (ODbL) diolah saat build; atribusi "© OpenStreetMap contributors" tampil di peta dan kredit.
- **Status: DISETUJUI (18 Des 2026).** OSM dipakai dengan atribusi dan kepatuhan lisensi yang benar; data diolah saat build; tile server publik OSM tidak dipakai saat runtime. Lisensi setiap sumber data tambahan dicatat terpisah di `sources.json` per wilayah (GDD §2.1): GHS-POP CC BY 4.0; Copernicus DEM GLO-30 Public (notis © DLR/Airbus); cadangan SRTM (NASA, CC0).
- **Catatan kepatuhan:** data turunan OSM (PMTiles/GeoJSON) tetap ODbL; bila didistribusikan, sertakan atribusi dan catatan lisensi. Data GHS-POP dan DEM disimpan terpisah dari basis data OSM.

### Q-06 — Format Data Peta
- **Kondisi saat ini:** PMTiles per wilayah untuk peta dasar + GeoJSON untuk zona/medan/stasiun warisan (TD §12).
- **Status: DISETUJUI (18 Des 2026).** Format data terstruktur, modular per wilayah, dan dapat diperbarui: PMTiles per wilayah untuk peta dasar, GeoJSON per layer/wilayah untuk zona, medan, dan stasiun warisan, serta `sources.json` per wilayah untuk metadata sumber (versi, tanggal unduh, lisensi, perubahan). Rincian di TD §12.1.

### Q-07 — Biaya Pembebasan Lahan
- **Kondisi:** Tidak ada pos biaya terpisah. Faktor medan "kawasan padat" 1,30 sudah mencakupnya (BAL §3.1).
- **Rekomendasi:** Pertahankan di v1.0.

### Q-08 — Pajak dan Depresiasi
- **Kondisi:** Tidak ada pajak. Nilai jual aset = 40% × 70% harga beli × (1 − usia/umur).
- **Rekomendasi:** Tidak ada pajak perusahaan di v1.0 (menambah kompleksitas laporan tanpa kebutuhan gameplay). Bila diinginkan, tarif pajak 10% dari laba bersih bulanan dengan ambang Rp2 T.

### Q-09 — Identitas Perusahaan dan Warna Layanan
- **Kondisi:** Nama perusahaan diisi pemain (maks 32 karakter, default "Nusantara Transit"). Warna layanan dipilih dari palet 10 warna.
- **Rekomendasi:** Tanpa unggah logo; tanpa palet bebas.

### Q-10 — Bahasa dan Lokalisasi
- **Kondisi:** Seluruh UI dalam Bahasa Indonesia; format angka Indonesia (Rp160,0 T).
- **Rekomendasi:** Hanya Bahasa Indonesia di v1.0. Teks disimpan di satu berkas (siap untuk lokalisasi masa depan).

### Q-11 — Batas Jalur Stasiun
- **Kondisi:** Platform 2–6 jalur; siding 0–4 (GDD §9.2).
- **Rekomendasi:** Setujui. Stasiun 6 jalur × 4.000 pnp/jam = 24.000 pnp/jam dianggap cukup untuk skenario terpadat.

### Q-12 — Harga Energi
- **Kondisi:** Listrik Rp2.500/kWh; solar Rp10.000/liter; tetap.
- **Rekomendasi:** Tetap di v1.0. Fluktuasi harga (per 6 bulan permainan ±15%) dicatat sebagai fitur masa depan.

### Q-13 — Auto-Pause Saat Tab Tidak Aktif
- **Kondisi:** Default aktif; dapat dimatikan di Settings; bila dimatikan, catch-up maksimum 2 detik nyata (GDD §3.3). Opsi "lanjut otomatis" (auto-resume) tersedia dan default OFF (GDD §4.2).
- **Rekomendasi:** Setujui. Mencegah simulasi "melompat" saat pemain meninggalkan tab.

### Q-14 — Kecepatan Maksimum
- **Kondisi:** Preset 1×, 2×, 4×, 8×; slider 0,5×–8×.
- **Rekomendasi:** 8× di v1.0. Kecepatan lebih tinggi membuat 80 tick/detik menjadi 160+ dan berisiko di kelas rendah. Bila uji performa Phase 4 menunjukkan masih ringan, 16× dapat dibuka lewat opsi (tanpa mengubah dokumen lain selain BAL §2).

### Q-15 — Browser Minimum
- **Status: DISETUJUI (18 Des 2026).** Chrome dan Edge ≥ 110 (versi modern); Firefox dan Safari bukan target resmi v1.0; WebGL2 untuk 3D; perangkat lemah atau tanpa WebGL2 memakai fallback 2D otomatis.

### Q-16 — KRL Lintas Wilayah
- **Kondisi:** KAJJ lintas wilayah boleh; KRL lintas wilayah `[PROPOSED]` diizinkan bila LAA kedua wilayah tersambung dan wilayah terbuka.
- **Rekomendasi:** Diizinkan. Tidak menambah sistem baru (hanya validasi LAA dan wilayah terbuka).

### Q-17 — Kontrak Layanan
- **Kondisi:** 2 jenis kontrak; maksimum 4 kontrak aktif; tawaran acak ber-seed (BAL §7.2).
- **Status setelah koreksi (F-07):** kontrak layanan **WAJIB** (GDD §6.4, ROAD 5.8) karena merupakan sumber pendapatan dalam brief. Tidak lagi berlabel OPSIONAL.

### Q-18 — Insiden Kepadatan dan Gangguan Sinyal
- **Kondisi:** Kepadatan peron > 120%: peluang 5% per jam untuk insiden (delay 5–15 menit, kepuasan −3); gangguan sinyal 0,01/area/bulan → mode degradasi.
- **Rekomendasi:** Dipertahankan; peluang kecil, tidak boleh menjadi sumber utama kesulitan.

### Q-19 — Tarif Manual Bebas
- **Kondisi:** Pemain hanya mengatur pengali 0,7–1,3 per moda; tarif dasar mengikuti jarak.
- **Rekomendasi:** Pertahankan. Tarif bebas per stasiun membuat validasi dan elastisitas lebih rumit.

### Q-20 — Zona Waktu
- **Kondisi:** Indonesia memiliki WIB/WITA/WIT. GDD memakai satu jam permainan.
- **Rekomendasi:** Satu jam (WIB) untuk semua wilayah di v1.0; tidak ada konversi zona waktu. Dicatat sebagai penyederhanaan.

### Q-21 — Stasiun Warisan
- **Kondisi:** GDD §15.1 menandai bentuk akuisisi sebagai `[PROPOSED]` (biaya 60% bangun baru, 0–3 per wilayah). ROAD Phase 7 mencantumkannya sebagai fitur WAJIB. Terdapat ketegangan label.
- **Rekomendasi:** Jadikan WAJIB di Phase 7 dengan aturan akuisisi 60% dan 0–3 stasiun per wilayah (kecuali Jakarta Raya 0). Bila waktu Phase 7 mepet, boleh ditunda ke v1.1 tanpa mempengaruhi sistem lain.

### Q-22 — Rel Referensi OSM
- **Kondisi:** Data peta memuat rel eksisting sebagai referensi visual. **Bukan** aset pemain.
- **Rekomendasi:** Pertahankan. Pemain membangun rel baru; rel referensi tidak dapat dipakai, dibeli, atau dihapus. (Alternatif masa depan: opsi Sandbox "rel referensi dapat dipakai".)

### Q-23 — Batas Teknis
- **Kondisi:** Maksimum 400 rangkaian aktif, 4.000 zona total, 300 segmen rute contoh, 13 wilayah.
- **Rekomendasi:** Setujui sebagai batas v1.0; uji beban memakai 200 rangkaian dan diuji ulang pada 400.

### Q-24 — Jam Operasi KAJJ
- **Kondisi:** GDD §11.4: default KRL 05:00–23:00, KAJJ 05:00–21:00; layanan malam tidak ada kecuali KAJJ "dapat diatur".
- **Rekomendasi:** KAJJ boleh diatur 05:00–23:59 sebagai layanan malam; kereta malam berikutnya dimulai paling cepat 00:00 (satu hari permainan tetap). KRL tetap 05:00–23:00. Bila tidak diinginkan, kunci KAJJ 05:00–21:00.

### Q-25 — Hari Libur dan Lonjakan Musiman
- **Kondisi:** Lonjakan penumpang acak 0,5/bulan per layanan ramai; belum ada kalender libur.
- **Rekomendasi:** Tambahkan 4 jadwal lonjakan tetap per tahun permainan (Bulan 1: Tahun Baru; Bulan 4–5: libur sekolah; Bulan 9–10: libur sekolah; Bulan 12: Natal–Tahun Baru) yang mengalikan permintaan 1,3–1,8 selama 3–7 hari, dijumlahkan dengan lonjakan acak. Ini menambah prediktabilitas tanpa sistem baru.

### Q-26 — Nama Rilis dan Hosting
- **Kondisi:** Nama NUSANTARA TRANSIT; hosting statis CDN `[PROPOSED]`.
- **Rekomendasi:** Setujui; domain diputuskan pemilik.

### Q-27 — Monetisasi dan Telemetri
- **Kondisi:** Tidak ada monetisasi, iklan pihak ketiga, atau telemetri di v1.0.
- **Rekomendasi:** Pertahankan.

### Q-28 — Kompatibilitas Save Antarpembaruan
- **Kondisi:** `schemaVersion` + rantai migrasi (TD §9).
- **Rekomendasi:** Setiap perubahan struktur state wajib menaikkan versi dan menambah fungsi migrasi; save versi lebih baru ditolak. Uji migrasi wajib di setiap fase.

---

## 3. Usulan Keputusan untuk Menutup Phase 0

Jika pemilik proyek menyetujui semua rekomendasi di atas, Phase 0 ditutup dan Phase 1 boleh dimulai dengan catatan berikut:
- Q-03, Q-05, Q-06, Q-15 sudah diputuskan (18 Des 2026) dan diterapkan di GDD, TD, BAL, ROAD, DEP.
- Q-01 diputuskan sebelum Phase 3 (prasyarat armada, LAA, sinyal, dan angka BAL §5/§7).
- Q-29–Q-34 dicatat oleh koreksi Phase 0; masing-masing wajib diputuskan sebelum fase yang tercantum.
- Q-02 dan Q-17 dikalibrasi ulang di Phase 5 dengan hasil uji bot.
- Q-21, Q-24, Q-25 dimasukkan ke backlog Phase 6–7.
- Q-14, Q-16, Q-18, Q-19, Q-20, Q-22, Q-23 dianggap disetujui selama v1.0 berjalan (tidak ada perubahan dokumen lain).

## 4. Catatan Konsistensi

- Semua ID yang disebut di GDD (Q-01, Q-03, Q-04, Q-05, Q-06, Q-15, Q-16), TD §15 (Q-01), BAL §6.4 (Q-34), BAL §12 (Q-01, Q-02, Q-08, Q-12) ada di dokumen ini.
- Item Q-21 mencatat ketegangan label antara GDD §15.1 (`[PROPOSED]`) dan ROAD Phase 7 (`[WAJIB]`); rekomendasinya adalah memperlakukan sebagai WAJIB. Lihat laporan audit di GDD Lampiran B.
