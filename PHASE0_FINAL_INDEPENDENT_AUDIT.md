# NUSANTARA TRANSIT — PHASE 0 FINAL INDEPENDENT AUDIT

| Item | Nilai |
|---|---|
| Tanggal | 19 Desember 2026 |
| Sifat | READ-ONLY terhadap enam dokumen Phase 0 dan `PHASE0_CORRECTION_REPORT.md`. Audit ulang independen. |
| Berkas diperiksa | `GAME_DESIGN_DOCUMENT.md` (GDD), `TECHNICAL_DESIGN.md` (TD), `GAME_BALANCING.md` (BAL), `DEVELOPMENT_ROADMAP.md` (ROAD), `SYSTEM_DEPENDENCIES.md` (DEP), `OPEN_QUESTIONS.md` (OQ), `PHASE0_INDEPENDENT_AUDIT.md`, `PHASE0_CORRECTION_REPORT.md` |
| Metode | Baca langsung seluruh isi tiap dokumen (bukan hanya laporan koreksi); verifikasi setiap klaim laporan koreksi; hitung ulang angka dengan Node; periksa rujukan `§` silang dengan skrip; cari sisa angka/teks lama; cek sumber dan lisensi data ke sumber resmi |
| Hasil | 33 temuan lama: 22 DITUTUP, 2 DITUTUP + OPEN QUESTION, 6 DITUTUP SEBAGIAN, 3 DIJADWALKAN. 15 temuan baru: **0 CRITICAL, 1 HIGH, 5 MEDIUM, 9 LOW** |
| Keputusan akhir | **CONDITIONAL PASS** |
| Perubahan dokumen | Tidak ada. Hanya berkas ini yang dibuat. Phase 1 tidak dimulai. |

---

## 1. Ringkasan Hasil

Koreksi Phase 0 menangani sebagian besar temuan audit sebelumnya dengan benar:

- **F-01 (CRITICAL) ditutup dengan sumber resmi.** GHS-POP R2023A (`GHS_POP_GLOBE_R2023A`, EC JRC, DOI 10.2905/2FF68A52-5B5B-4A22-8F40-C41DA8332CFE, CC BY 4.0) dan Copernicus DEM GLO-30 Public (notis wajib © DLR/Airbus) dengan cadangan SRTM/NASADEM (NASA, CC0) tercatat sama di GDD §2.1, TD §12.1, BAL §6.1, DEP §9, ROAD 1.11. Notis Copernicus dan DOI GHS-POP cocok dengan halaman resmi. ROAD 1.11, 3.2, 3.5 memuat langkah verifikasi ketersediaan tile/data. **Data belum boleh disebut siap pakai**: ketersediaan tile dan kompatibilitas aktual untuk Jabodetabek belum diuji.
- **Enam temuan HIGH:** F-02, F-03, F-05, F-07 ditutup penuh. F-04 dan F-06 hanya ditutup sebagian.
- **Keputusan pemilik diterapkan:** Q-03, Q-05, Q-06, Q-15 berstatus DISETUJUI dan konsisten di enam dokumen; Q-01 menjadi prasyarat sebelum Phase 3.
- **Angka utama yang dihitung ulang cocok:** belanja Rp126,01 T, kas Rp33,99 T, biaya tetap Rp130,52 M, laba −18,06 / −7,85 / +2,38 / +12,59 / +22,82 M, titik impas 63,8%, Easy Rp99,01 T, Hard Rp159,31 T, rasio LAA 21,6%, kapasitas lintas 68,6 kereta/jam, mogok 3,7/bulan, penurunan kondisi 8,2 poin/bulan, anggaran tick 2,3 ms ≤ 2,5 ms.
- **Rujukan silang:** 0 rujukan `§` salah (skrip memeriksa rujukan berawalan GDD/TD/BAL/ROAD/DEP/OQ terhadap heading nyata).

Namun audit ulang menemukan **lima temuan lama masih ditutup sebagian** (F-04, F-06, F-14, F-23, F-27, F-33) dan **satu angka baru yang salah** di Lampiran B GDD. Kontradiksi lama masih tertinggal di beberapa baris:

1. **HIGH (N-01):** GDD §8.5 masih menyatakan KRL yang terdampak LAA padam "berhenti di stasiun/platform aman terdekat". Ini kalimat lama yang ditentang F-06. Aturan baru di GDD §8.4(3), §8.6, dan TD §7.2 sudah benar, tetapi baris tabel §8.5 belum dihapus.
2. **MEDIUM:** TD §10.1 masih punya baris "Tick penumpang ≤ 10 ms | > 25 ms" yang bertentangan dengan baris baru "tick penumpang ≤ 5 ms" (N-02); BAL §2 masih memakai rumusan lama penutupan bulan (N-03); BAL §7.4 masih mencantumkan perawatan depo Rp4,00 M sehingga jumlahnya 129,52 M, bukan 130,52 M (N-04); Lampiran B GDD menulis belanja Rp127,01 T, seharusnya Rp126,01 T (N-05); tiga tempat masih menyebut `localStorage` untuk preferensi (N-06).
3. **LOW:** sisa teks lama di ROAD 6.5, DEP SYS-06, GDD §11.4/TD §7.5, BAL §3.1; Q-16 dan Q-32 duplikat; Q-29–Q-34 belum punya rincian di OQ §2; target kalibrasi gangguan stasiun belum konsisten; label laba marginal salah; beberapa angka di laporan koreksi tidak cocok dengan dokumen aktual.

**Keputusan: CONDITIONAL PASS.** Tidak ada CRITICAL. Arsitektur, sumber data, dan sebagian besar spesifikasi siap. Phase 1 belum boleh dimulai sampai temuan N-01 sampai N-06 (koreksi teks/angka kecil) ditutup; temuan LOW sebelum fase terkait.

---

## 2. Status Setiap F-01 sampai F-33

Status: **DITUTUP** (koreksi terverifikasi dan konsisten), **DITUTUP + Q** (ditutup dengan parameter `[PROPOSED]` dan OPEN QUESTION), **DITUTUP SEBAGIAN** (koreksi inti ada, tetapi sisa kontradiksi/omisi ditemukan), **DIJADWALKAN** (open question dengan fase penutupan jelas).

| ID | Status | Bukti yang diverifikasi | Catatan / temuan baru |
|---|---|---|---|
| F-01 | **DITUTUP** | GDD §2.1 tabel 4 sumber + aturan pakai; TD §12.1 tabel, langkah build 1–7, atribusi, `sources.json`; BAL §6.1; DEP §9; ROAD 1.11, 3.2, 3.5; OQ Q-05 | Lisensi/DOI/notis cocok dengan sumber resmi. Ketersediaan tile GLO-30 Public dan GHS-POP untuk Jabodetabek belum diuji (risiko §6). |
| F-02 | **DITUTUP** | GDD §10.3 aturan aspek 3 warna B1/B2, invarian 4, alur langkah 3; TD §7.4 butir Sinyal; ROAD 5.3(4) | Kalimat "kuning karena blok dipesan rute lain" sudah dihapus. Konsisten. |
| F-03 | **DITUTUP** | BAL §5.3 baris perawatan depo (tanpa biaya siklus); TD §7.6 butir `techCondition`; GDD §11.3 | tidak ada lagi tarif per siklus. |
| F-04 | **DITUTUP SEBAGIAN** | GDD §11.1 butir slot depo; BAL §3.5, §7.3 (1 depo besar Rp5 T, 18 slot); TD §7.6 validasi slot, §4.3 `Depot`; ROAD 6.3(3) | N-04: BAL §4 dan tabel kedua BAL §7.4 masih Rp4 T/Rp4,00 M. N-10: GDD §11.4 dan TD §7.5 masih menulis siding sebagai tempat simpan di luar jam operasi. N-05: Lampiran B salah jumlah. |
| F-05 | **DITUTUP** | GDD §9.4 rumus ×3600 + contoh 68,6; TD §7.3 rumus; BAL §3.4 waktu keluar-masuk 60–120 dtk | 2 × 3600 / 105 = 68,57 ✓. |
| F-06 | **DITUTUP SEBAGIAN** | GDD §8.4(3), §8.6; TD §7.2 | N-01 (HIGH): GDD §8.5 masih "stasiun/platform aman terdekat". N-14: GDD §14.1, BAL §8.2 "KRL berhenti di segmen" belum diselaraskan. |
| F-07 | **DITUTUP** | GDD §20.1 P0 memuat kontrak layanan, P1 tanpa kontrak; ROAD 5.8, 7.8, 7.3(9), T5.9; OQ Q-17 | Konsisten. |
| F-08 | **DIJADWALKAN** | OQ Q-30; GDD FR-36 = 9 faktor | Penutupan sebelum **Phase 6**. Jelas. |
| F-09 | **DIJADWALKAN** | OQ Q-29 | Penutupan sebelum **Phase 4**. Jelas. |
| F-10 | **DIJADWALKAN** | OQ Q-31; TD §7.4 mode degradasi (area = kumpulan blok) | Penutupan sebelum **Phase 3**. Jelas. |
| F-11 | **DITUTUP** | GDD §13.1 antrean per stasiun tujuan; TD §7.7 | "maks 8 kelompok" sudah tidak ada. |
| F-12 | **DITUTUP** | GDD §13.4 langkah 4; TD §7.7 butir Antrean | Tiket sekali, boarding kedua untuk iklan/sewa, kapasitas peron, ½ headway ✓. |
| F-13 | **DITUTUP** | GDD §5.2 → BAL §6.4; GDD §6.4 → BAL §7.1; BAL §4 → §8.2 | Cocok. |
| F-14 | **DITUTUP SEBAGIAN** | GDD §3.4; TD §7.8; ROAD 1.7, 7.3(2), T5.1 | N-03: BAL §2 baris "Penutupan bulan" masih "Tick pertama Hari 30 → Hari 1 bulan berikutnya". |
| F-15 | **DITUTUP** | GDD §7.3(6), §7.4 aturan tambahan, §8.2(4); BAL §3.1 tabel & rumus, §3.3; TD §7.1 | Faktor waktu rel dan LAA ada. N-11 (LOW): baris rumus BAL §3.1 belum memuat faktor jenis, catatan di bawahnya sudah benar. |
| F-16 | **DITUTUP + Q-34** | BAL §6.4 keterjangkauan (tarif KRL tertimbang; KAJJ dikecualikan; tanpa KRL = 60 netral [PROPOSED]) | Konsisten dengan Q-34 (Phase 6). |
| F-17 | **DITUTUP** | GDD §8.3, §8.6, §14.4; BAL §3.3, §3.6 | Harga Rp0,15 T per 5 km sudah tidak ada. |
| F-18 | **DITUTUP** | GDD §7.6 aturan 1; TD §7.1 butir Batas kecepatan | Pemetaan R → 120/100/60 km/jam ada. |
| F-19 | **DITUTUP** | GDD §4.2 dua opsi baru; GDD §18.2 Settings; OQ Q-13 | Ada "Ekspansi wilayah gratis" dan "Lanjut otomatis setelah tab aktif" default OFF. |
| F-20 | **DITUTUP** | TD §8.3 pola resmi (`m`, `l`, `MercatorCoordinate`, `meterInMercatorCoordinateUnits`), §8.4 `map.project` + 12 px, T-09, ADR-03 | N-07 (LOW): ROAD 6.5 masih menyebut mitigasi "Raycast/bbox layar". |
| F-21 | **DITUTUP + Q-33** | BAL §8.1 rumus `lajuBulanan`, satuan terpisah, contoh 3,7; BAL §11 U-09; TD §7.6 | Rumus cocok: 3,74 ≈ 3,7. N-13 (LOW): target U-09 "≤ 0,05 gangguan stasiun/bulan/wilayah" vs dasar 0,02 per stasiun. |
| F-22 | **DITUTUP** | TD §4.3 memuat Depot, Route, RouteRequest, StopTime, Trip, Service, Contract, Mitigation, ConstructionProject, Gardu, StationQueue, SpatialSensor, ActiveEvent, Ledger | Semua tipe yang dirujuk ada. |
| F-23 | **DITUTUP SEBAGIAN** | TD §10.1 baris utama (≤2,5 ms; dasar ≤2; penumpang ≤5); T-02; BAL U-07; ROAD T3.7, T4.5, T6.7, T7.5, 7.3, 8.3(5), 9.3(5) | N-02: baris terakhir TD §10.1 masih "Tick penumpang ≤ 10 ms | > 25 ms". |
| F-24 | **DITUTUP** | GDD §7.6, §9.1, §9.2, §10.2, §14.1, §18.1 | Kalimat tanya-jawab sudah diganti pernyataan; aturan jalur tembus di §9.2. |
| F-25 | **DITUTUP** | BAL §7.3 catatan 24,2 km (Rp40,00 T), §7.5 (8,35/2,79), U-05 (21,6%); GDD §6.2 catatan pembulatan | Angka cocok. N-15 (LOW): "laba marginal sebelum admin ±5,4 M" salah label (5,56 sebelum admin; 5,4 sesudah admin 2%). |
| F-26 | **DITUTUP** | GDD §20.1 P1, §21 FR-36 (9), FR-40 (7), §17 (14 layar), §9.2; ROAD 7.6, 9.3(4), 6.7, 6.9; BAL §3.6 (7 mitigasi); OQ Q-32 | N-09 (LOW): Q-16 dan Q-32 topik sama dengan rekomendasi berbeda. |
| F-27 | **DITUTUP SEBAGIAN** | GDD §16.1; TD §5.2 `saveData { json, schemaVersion }`, §9.2 langkah 2 | N-06: TD §2.2, TD §9.1, DEP §9 masih menyebut preferensi di `localStorage`. |
| F-28 | **DITUTUP** | GDD §11.2 baris "Kondisi teknis awal" 70/100/100; §11.3 reliability efektif 62,9% | Cocok dengan BAL §5.3. |
| F-29 | **DITUTUP** | DEP SYS-03 (tidak membentuk blok), catatan kaki matriks; TD §4.1 komentar cache turunan SYS-06 | N-08 (LOW): DEP SYS-06 Input masih menulis "blocks (SYS-03)". |
| F-30 | **DITUTUP** | GDD §3.1 akhir pekan = Hari 6,7,13,14,20,21,27,28, Hari 29–30 kerja; GDD §14.1 musim = bulan ≥11 atau ≤3; TD §7.7 | Cocok. |
| F-31 | **DITUTUP** | GDD §14.1 (baris gangguan stasiun, tanpa rob), §15.1 R3; BAL §8.1, §8.2, §10 R3; ROAD 6.7 | Teks "rob" sudah tidak ada. |
| F-32 | **DITUTUP** | ROAD 1.3 (buffer 20%, ±33–41 minggu: 27×1,2=32,4; 34×1,2=40,8); 3.2, 3.5, 5.2 (test double); TD §2.1, §11, ADR-08; ROAD 7.3(8), 9.3(8), T7.7 | Cocok. |
| F-33 | **DITUTUP SEBAGIAN** | OQ header, tabel ringkasan, Q-01/Q-03/Q-05/Q-06/Q-13/Q-15/Q-17, Q-29–Q-34; TD §15; ROAD 2 | N-12: Q-29–Q-34 belum punya bagian rincian di OQ §2. N-09: duplikasi Q-16/Q-32. |

Ringkasan jumlah: **DITUTUP 22** (F-01, 02, 03, 05, 07, 11, 12, 13, 15, 17, 18, 19, 20, 22, 24, 25, 26, 28, 29, 30, 31, 32), **DITUTUP + Q 2** (F-16, F-21), **DITUTUP SEBAGIAN 6** (F-04, F-06, F-14, F-23, F-27, F-33), **DIJADWALKAN 3** (F-08, F-09, F-10).

---

## 3. Temuan Baru

Tingkat keparahan: CRITICAL / HIGH / MEDIUM / LOW.

### 3.1 Daftar temuan baru

| ID | Keparahan | Lokasi | Temuan | Dampak | Rekomendasi perbaikan |
|---|---|---|---|---|---|
| N-01 | **HIGH** | GDD §8.5 tabel Dampak terhadap Operasi | Baris "Gangguan LAA": "kereta listrik berhenti di stasiun/platform aman terdekat, KAJJ tetap lewat dengan hati-hati". Ini perilaku lama (a) yang dilarang F-06. GDD §8.4(3), §8.6, TD §7.2 memakai aturan baru (belum masuk = berhenti di blok/stasiun sebelumnya; sudah di dalam = berhenti di tempat). | Implementer Phase 3/4 bisa memakai perilaku salah; uji T3/T4 tidak punya acuan tunggal. | Ganti baris §8.5 dengan aturan §8.6: "KRL belum masuk segmen: berhenti di blok/stasiun sebelumnya; KRL di dalam segmen: berhenti di tempat sampai daya pulih; KAJJ lewat 40 km/jam". |
| N-02 | **MEDIUM** | TD §10.1 | Dua baris saling bertentangan: "Tick engine ... tick penumpang ≤ 5 ms per menit permainan" dan baris terakhir "Tick penumpang (1 menit permainan) | ≤ 10 ms | > 25 ms". | Gerbang performa Phase 6 ambigu; bisa lulus di satu baris dan gagal di baris lain. | Samakan baris terakhir menjadi "≤ 5 ms; ambang gagal > 12,5 ms" atau rujuk baris utama; perbarui teks laporan koreksi bila perlu. |
| N-03 | **MEDIUM** | BAL §2 | Baris "Penutupan bulan" masih "Tick pertama Hari 30 → Hari 1 bulan berikutnya". Audit F-14 menyebut BAL §2, tetapi BAL tidak diubah. GDD §3.4, TD §7.8, ROAD 1.7 memakai `totalTick % 432.000 == 0`. | Rumusan ambigu (bisa dibaca penutupan di awal Hari 30) bertentangan dengan dokumen teknis. | Ganti menjadi "saat `totalTick % 432.000 == 0` dan `totalTick > 0` (00:00 Hari 1 setelah Hari 30 selesai)". |
| N-04 | **MEDIUM** | BAL §4 dan BAL §7.4 | BAL §4: "Perawatan depo | Depo Rp4 T → Rp4,0 M/bulan". BAL §7.4 tabel ringkas kedua: "Perawatan depo | Rp4,00 M" padahal subtotal Rp130,52 M. Dengan 4,00 jumlah baris = 33,80+16,61+28+4+30+4,50+11,59+0,72+0,30 = **129,52 M**, bukan 130,52 M. Tabel utama §7.4 sudah benar Rp5,00 M. | Angka biaya tetap bisa dihitung ulang salah oleh implementer/uji T5.4. | Ganti kedua baris menjadi Rp5,00 M (Depo Rp5 T → Rp5,0 M/bulan). |
| N-05 | **MEDIUM** | GDD Lampiran B (catatan koreksi dan baris B.2 #3) | Tertulis "belanja Rp127,01 T" dan "42,25+20,76+28+5+30 = 127,01 T". Hitung ulang: **126,01 T**. BAL §7.3 dan ROAD 7.3 memakai 126,01 T. | Catatan koreksi dan tabel audit internal salah jumlah; laporan koreksi §7 butir 3 mengklaim B.2 sudah diselaraskan, tetapi belum. | Ganti kedua angka menjadi Rp126,01 T. |
| N-06 | **MEDIUM** | TD §2.2, TD §9.1, DEP §9 | TD §2.2: "`localStorage` hanya untuk preferensi kecil". TD §9.1: "`localStorage` hanya dipakai untuk penanda `sessionActive` ... dan preferensi ringan bila IndexedDB gagal". DEP §9: "`localStorage` hanya untuk penanda & preferensi". GDD §16.1 dan TD §9.2 menetapkan preferensi di IndexedDB `settings`, `localStorage` hanya `sessionActive`. | F-27 belum konsisten penuh; implementer bisa menyimpan preferensi di dua tempat. Laporan koreksi §3 untuk F-27 menyebut DEP §9 "sudah konsisten" — klaim itu tidak benar. | Samakan: preferensi di IndexedDB `settings`; `localStorage` hanya `sessionActive` (bila perlu fallback IndexedDB gagal, tulis eksplisit sebagai pengecualian, atau hapus). |
| N-07 | LOW | ROAD 6.5 | Mitigasi risiko "Picking kereta 3D": "Raycast/bbox layar". TD §8.4 menyatakan raycast Three.js tidak dipakai; picking lewat `map.project(lngLat)` + radius 12 px. | Teks risiko bertentangan dengan desain F-20. | Ganti menjadi "`map.project` + radius 12 px; ikon 2D pengganti bila perlu". |
| N-08 | LOW | DEP SYS-06 Input | Masih menulis "`network` + `blocks` (SYS-03)", padahal SYS-03 tidak membentuk blok (F-29) dan SYS-06 pemilik blok. | Kecil; bisa mengira SYS-03 memasok blok. | Hapus "`blocks`" dari input SYS-06; tulis "`network` (SYS-03); blok dibentuk SYS-06". |
| N-09 | LOW | OQ Q-16 dan Q-32 | Dua ID untuk topik sama (KRL lintas wilayah). Q-16 rekomendasi "Diizinkan"; Q-32 "OPSIONAL (PROPOSED)". ROAD 7.6/9.3 memakai OPSIONAL. | Dua sumber keputusan terbuka untuk satu fitur. | Gabungkan: Q-16 menunjuk Q-32 atau tandai Q-16 ditutup sebagian oleh Q-32; rekomendasi disamakan (OPSIONAL). |
| N-10 | LOW | GDD §11.4, TD §7.5 | "Di luar jam operasi kereta kembali ke depo atau disimpan di jalur simpan" (GDD §11.4, TD §7.5: "atau disimpan di siding"). GDD §11.1/BAL §3.5: rangkaian aktif di luar jam operasi tetap memakai slot depo; siding bukan pengganti slot depo. | Bisa dibaca siding menggantikan slot depo. | Tulis: "kembali ke depo; siding hanya untuk persilangan/menunggu sementara; slot depo tetap terpakai". |
| N-11 | LOW | BAL §3.1 | Baris "Waktu proyek | `panjangKm / 4 × faktorMedan × faktorKesulitan` hari". Baris tidak memuat faktor waktu jenis; catatan di bawah tabel sudah memuat susunan lengkap sesuai GDD §7.3. | Rumus baris bisa disalin tanpa faktor jenis. | Masukkan `× faktor waktu jenis` ke baris rumus. |
| N-12 | LOW | OQ §2 | Q-29–Q-34 hanya ada di tabel ringkasan; tidak ada bagian rincian (kondisi, opsi, rekomendasi, dampak) seperti Q-01–Q-28. Header OQ menyatakan setiap item punya kondisi, opsi, rekomendasi, dampak. Laporan koreksi §3 menyebut bagian Q-29–Q-34 diperbarui. | Keputusan Phase 3–6 kurang latar; format OQ tidak seragam. | Tambah bagian §2 untuk Q-29–Q-34 atau ubah header/format secara eksplisit. |
| N-13 | LOW | BAL §8.1, BAL §11 U-09, OQ Q-33 | Laju dasar gangguan stasiun 0,02 per stasiun kondisi < 50%, tetapi target kalibrasi "≤ 0,05 gangguan stasiun per bulan per wilayah". Dengan 8 stasiun contoh, laju harapan ≈ 0,16/bulan/wilayah (bila semua < 50%). | Kriteria U-09 bisa gagal oleh definisi sendiri. | Tetapkan target per stasiun (mis. ≤ 0,05 per stasiun per bulan) atau sesuaikan ambang per wilayah. |
| N-14 | LOW | GDD §14.1, BAL §8.2 | Baris Gangguan LAA: "KRL berhenti di segmen". Tidak menyebut KRL yang belum masuk (berhenti sebelum segmen). | Ringkasan tidak lengkap; bukan kontradiksi langsung. | Rujuk GDD §8.6: "KRL berhenti sebelum/di dalam segmen sesuai §8.6". |
| N-15 | LOW | BAL §7.5, PHASE0_CORRECTION_REPORT §4.4 | "8,35 − 2,79 = ±Rp5,4 M" diberi label "sebelum administrasi variabel 2%". Hitung: 8,35 − 2,79 = **5,56 ≈ 5,6 M** sebelum admin; setelah admin 2% × 8,35 = 0,17 → **5,39 ≈ 5,4 M**. | Label salah; angka 5,4 benar hanya sesudah admin. | Tulis "laba marginal ±Rp5,6 M sebelum administrasi variabel; ±Rp5,4 M sesudahnya". |

### 3.2 Klaim laporan koreksi yang tidak cocok dengan dokumen aktual

| Klaim di `PHASE0_CORRECTION_REPORT.md` | Kenyataan di dokumen |
|---|---|
| §3 F-27: DEP §9 "tidak perlu ubah karena sudah konsisten" | DEP §9 masih menulis `localStorage` untuk "penanda & preferensi" (N-06). |
| §3 F-11/GDD: GDD §13.1 diubah | Benar; tetapi teks lama tidak tersisa. |
| §3 F-14 tidak mencantumkan BAL §2 | Audit F-14 menyebut BAL §2; BAL §2 masih memuat rumusan lama (N-03). |
| §4.4: "Laba marginal sebelum admin 8,35 − 2,79 = ±Rp5,4 M" | Sebelum admin = 5,56 M; 5,4 M sesudah admin (N-15). |
| §7 butir 3: "GDD Lampiran B ... baris B.2 diperbarui" | B.2 #3 dan catatan koreksi menulis Rp127,01 T; seharusnya Rp126,01 T (N-05). |
| §6: "Gate G-1 sampai G-6 sudah tertutup" | G-4 dan G-5 hanya tertutup sebagian (N-03, N-06). |
| §6: "Tidak ada temuan atau gate yang masih menghalangi Phase 1" | Masih ada 1 HIGH dan 5 MEDIUM residual (N-01..N-06). |

---

## 4. Bukti Lokasi Dokumen dan Bagian yang Diperiksa

### 4.1 Cara pemeriksaan

1. Kedelapan berkas dibaca langsung dan penuh (bukan hanya laporan koreksi).
2. Semua klaim §3 laporan koreksi dicocokkan ke bagian yang disebut.
3. Rujukan silang berawalan `GDD/TD/BAL/ROAD/DEP/OQ §x.y` diperiksa dengan skrip Node terhadap heading nyata: **0 heading hilang**.
4. Pencarian teks/angka lama dengan ripgrep (lihat §4.2).
5. Hitung ulang angka dengan Node (lihat §5).
6. Verifikasi lisensi dan atribusi ke halaman resmi: Copernicus Data Space (lisensi GLO-30, notis wajib) dan JRC Data Catalogue/GHSL (GHS-POP R2023A, DOI, CC BY 4.0).

### 4.2 Bukti per area

| Area | Bagian diperiksa | Hasil |
|---|---|---|
| Sumber data & lisensi | GDD §2.1, §13.2; TD §2.1, §3.1, §8.1, §12.1, §13 (T-10); BAL §6.1; DEP §9; ROAD 1.11, 3.2, 3.5; OQ Q-05 | Konsisten: OSM ODbL, GHS-POP R2023A CC BY 4.0 + DOI, Copernicus DEM GLO-30 Public + notis © DLR/Airbus, cadangan SRTM CC0. Notis dan DOI cocok dengan sumber resmi. Langkah verifikasi ketersediaan tile/data ada di ROAD 3.2, 3.5, TD §12.1 langkah 1. Ketersediaan aktual belum diuji. |
| Waktu & kalender | GDD §3.1, §3.4, §14.1; BAL §2; TD §7.7, §7.8, §7.9; ROAD 1.7, 7.3 | GDD/TD/ROAD konsisten; BAL §2 belum diperbarui (N-03). |
| Ekonomi & angka | GDD §5.3, §6.2–6.4, §11.2, Lampiran B; BAL §3–§5, §7, §9, §11; ROAD 7.3; OQ Q-02 | Angka utama cocok. BAL §4, BAL §7.4 tabel kedua, Lampiran B GDD salah (N-04, N-05, N-15). |
| Depo & slot | GDD §11.1, §11.4; BAL §3.5, §7.3, §7.4; TD §4.3, §7.5, §7.6; ROAD 6.3 | Aturan slot benar; sisa teks siding (N-10) dan angka depo lama (N-04). |
| LAA & armada | GDD §8.2–8.6, §11.1–11.3, §14.1; BAL §3.3, §5, §8; TD §7.2, §7.6; ROAD 5.3, 6.7 | GDD §8.4/§8.6 dan TD §7.2 konsisten; GDD §8.5 salah (N-01); ringkasan BAL §8.2/GDD §14.1 kurang lengkap (N-14). |
| Sinyal & blok | GDD §10.2–10.3; TD §7.4; ROAD 5.3(4); DEP SYS-03, SYS-06; OQ Q-31 | Aturan aspek B1/B2 konsisten. Sisa input SYS-06 (N-08). Single-track algorithm dijadwalkan Q-31 sebelum Phase 3. |
| Penumpang | GDD §13.1–13.6, §21 FR-36; BAL §6; TD §7.7; DEP SYS-09; OQ Q-30, Q-34 | Konsisten. Antrean per tujuan, transfer, keterjangkauan, kalender ✓. |
| Sandbox/Normal/Settings | GDD §3.3, §4.1–4.2, §16.1, §18.2; TD §2.2, §9.1, §9.2; DEP §9; OQ Q-13, Q-15 | Opsi ada; lokasi `localStorage` belum konsisten (N-06). |
| Autosave/save/checksum | GDD §16.1–16.4; TD §5.2, §7.11, §9.1–9.4; DEP SYS-13 | Konsisten: checksum SHA-256 di main thread, Worker mengirim `{ json, schemaVersion }`. |
| MapLibre/Three.js/fallback/browser | GDD §2.1–2.3, §17; TD §2.1, §8.1–8.5, §12.2; ROAD 6.5; OQ Q-15 | TD sesuai pola resmi dan fallback 2D; target Chrome/Edge ≥ 110. Sisa mitigasi ROAD (N-07). |
| Open questions | OQ seluruh berkas; rujukan Q di GDD/TD/BAL/ROAD | Q-01 prasyarat Phase 3; Q-03/05/06/15 disetujui; Q-29–Q-34 ada di tabel ringkasan; tidak ada rincian §2 (N-12); duplikasi Q-16/Q-32 (N-09). |
| Roadmap | ROAD §1.3, §3–§9 | Buffer 20% dan cakupan pekerjaan ada; Playwright wajib; test double Phase 3; verifikasi data Phase 1. |

### 4.3 Sisa teks lama yang masih ditemukan

| Teks | Lokasi | Status |
|---|---|---|
| "127,01" | GDD Lampiran B (2×) | salah, N-05 |
| "Rp4,00 M" / "Depo Rp4 T → Rp4,0 M/bulan" | BAL §7.4 tabel kedua, BAL §4 | salah, N-04 |
| "preferensi kecil" / "preferensi ringan" / "penanda & preferensi" | TD §2.2, TD §9.1, DEP §9 | sisa, N-06 |
| "stasiun/platform aman terdekat" | GDD §8.5 | sisa, N-01 |
| "Tick pertama Hari 30 → Hari 1 bulan berikutnya" | BAL §2 | sisa, N-03 |
| "≤ 10 ms" / "> 25 ms" | TD §10.1 baris terakhir | sisa, N-02 |
| "Raycast/bbox layar" | ROAD 6.5 | sisa, N-07 |
| "blocks (SYS-03)" | DEP SYS-06 Input | sisa, N-08 |

---

## 5. Hasil Perhitungan Ulang

Dihitung mandiri dengan Node.

| Angka | Perhitungan | Hasil | Kecocokan |
|---|---|---|---|
| Belanja acuan | 42,25 + 20,76 + 28 + 5 + 30 | **126,01 T** | Cocok BAL §7.3, ROAD 7.3. **Tidak cocok GDD Lampiran B (127,01)** |
| Kas tersisa | 160,00 − 126,01 | **33,99 T** | Cocok |
| Biaya tetap | 33,80 + 16,61 + 28 + 5 + 30 + 4,50 + 11,59 + 0,72 + 0,30 | **130,52 M** | Cocok BAL §7.4 tabel utama. **BAL §7.4 tabel kedua (depo 4,00) = 129,52** |
| Laba beban 55% | 114,75 − 2,29/2,30 − 130,52 | **−18,06 M** | Cocok |
| Laba beban 60% | 125,17 − 2,50 − 130,52 | **−7,85 M** | Cocok |
| Laba beban 65% | 135,61 − 2,71 − 130,52 | **+2,38 M** | Cocok |
| Laba beban 70% | 146,03 − 2,92 − 130,52 | **+12,59 M** | Cocok |
| Laba beban 75% | 156,47 − 3,13 − 130,52 | **+22,82 M** | Cocok |
| Titik impas | (130,52 + 2%R = R; interpolasi 60% + 5 × 7,85/10,23) | **63,84% → 63,8%** | Cocok |
| Easy | 96,01 × 0,75 + 30 × 0,90 | **99,01 T** | Cocok |
| Hard | 96,01 × 1,30 + 30 × 1,15 | **159,31 T** | Cocok |
| Pendapatan marginal KRL-BJ | 24.400 × 0,6 × 30 × (15.000 + 4.000) | **8,34 ≈ 8,35 M** | Cocok |
| Biaya marginal | 1,80 + 0,81 + 0,18 | **2,79 M** | Cocok |
| Laba marginal | 8,35 − 2,79 = 5,56; sesudah admin 2% = 5,39 | **5,6 M sebelum admin; 5,4 M sesudah** | BAL §7.5 salah label (N-15) |
| Rasio LAA U-05 | 20,76 / (42,25 + 20,76 + 28 + 5) = 20,76/96,01 | **21,6%** | Cocok (kriteria 18–25%) |
| Kapasitas lintas stasiun | 2 × 3600 / (45 + 60) | **68,57 → 68,6 kereta/jam** | Cocok |
| Mogok KRL-BJ kondisi 70 | (100 − 62,9) × 0,005 × 20.160/1.000 | **3,74 ≈ 3,7/bulan** | Cocok |
| Penurunan kondisi teknis | 0,4 × 20,16 + 2/12 | **8,23 ≈ 8,2 poin/bulan** | Cocok |
| Contoh LAA | 24 × 0,60 + 2 × 0,78 + 3 × 1,20 | **19,56 T** | Cocok |
| Energi bulanan | (10 × 322.560 + 5 × 282.240) × Rp2.500 | **11,59 M** | Cocok |
| Anggaran tick | 0,9 × 2 + 0,1 × 5 | **2,3 ms ≤ 2,5 ms** | Cocok baris utama; baris terakhir TD §10.1 masih 10 ms (N-02) |
| Rel pas amplop | 24,2 × 1,25 + 2 × 1,25 × 3,00 × 1,30 | **40,00 T** | Cocok |
| Buffer roadmap | 27 × 1,2 = 32,4 → 33; 34 × 1,2 = 40,8 → 41 | **±33–41 minggu** | Cocok |
| Rasio subsidi/tiket (60%) | 26,35 / 98,82 | **26,7%** | Dalam target U-03 25–35% |

---

## 6. Daftar Risiko yang Belum Ditutup

| # | Risiko | Status | Mitigasi / prasyarat |
|---|---|---|---|
| R-01 | Ketersediaan tile Copernicus DEM GLO-30 Public dan data GHS-POP untuk wilayah Jabodetabek belum diuji. Sebagian tile GLO-30 Public memang tidak dirilis publik (sumber resmi Copernicus). | Belum diuji (tidak boleh build di Phase 0) | Verifikasi di langkah pertama build data Phase 1 (ROAD 3.2, 3.5; TD §12.1 langkah 1); pakai cadangan SRTM/NASADEM; catat di `sources.json`. **Jangan menyatakan data siap pakai sebelum diuji.** |
| R-02 | Kepatuhan distribusi ODbL untuk data turunan OSM | Tercatat, belum dijalankan | Sertakan atribusi dan catatan lisensi saat distribusi; data OSM dipisah dari GHS/DEM (GDD §2.1, OQ Q-05, T-10). |
| R-03 | Kontradiksi dokumen residual N-01..N-06 | Terbuka | Tutup sebelum Phase 1 dimulai. |
| R-04 | Temuan LOW N-07..N-15 | Terbuka | Tutup sebelum fase terkait (Phase 2–6) atau saat koreksi dokumen berikutnya. |
| R-05 | Keputusan terbuka Q-01 (Phase 3), Q-29 (Phase 4), Q-31 (Phase 3), Q-33 (Phase 4), Q-30 & Q-34 (Phase 6), Q-16/Q-32 (Phase 7) | Terbuka | Putuskan sebelum fase yang tercantum; gabungkan Q-16/Q-32. |
| R-06 | Parameter `[PROPOSED]`: faktor waktu konstruksi, pemetaan radius → kecepatan, ambang kelas medan, waktu keluar-masuk jalur, batas headway | Terbuka | Tetapkan saat fase terkait; sudah dicatat di dokumen. |
| R-07 | Target kalibrasi mogok/gangguan stasiun belum konsisten (N-13) | Terbuka | Perbaiki definisi target U-09 sebelum Phase 4. |
| R-08 | Performa aktual (tick, fps, memori) dan perilaku implementasi belum terukur | Tidak dapat diuji di Phase 0 | Benchmark Phase 1/4 sesuai TD §10.1. |
| R-09 | Tiga temuan MEDIUM (F-08, F-09, F-10) belum ditutup spesifikasinya | Dijadwalkan | Q-30 (Phase 6), Q-29 (Phase 4), Q-31 (Phase 3). |

---

## 7. Penilaian Kesiapan Phase 1

### 7.1 Status gate audit sebelumnya

| Gate | Status | Bukti |
|---|---|---|
| G-1 Sumber populasi/elevasi, lisensi, atribusi | **TERTUTUP** (verifikasi ketersediaan saat build) | GDD §2.1; TD §12.1; BAL §6.1; DEP §9; ROAD 1.11, 3.2, 3.5 |
| G-2 Keputusan Q-03, Q-05, Q-06, Q-15; Q-01 ke Phase 3 | **TERTUTUP** | OQ header + bagian per item; TD §15; GDD header |
| G-3 Rujukan salah dan kalimat draf | **TERTUTUP** | 0 rujukan salah; kalimat draf GDD dibersihkan |
| G-4 Tick penutupan bulan, akhir pekan, musim | **TERTUTUP SEBAGIAN** | GDD §3.1, §3.4, §14.1; TD §7.7, §7.8; ROAD 1.7 ✓; BAL §2 masih lama (N-03) |
| G-5 Opsi Sandbox/Settings, lokasi preferensi, checksum | **TERTUTUP SEBAGIAN** | GDD §4.2, §16.1, §18.2; TD §5.2, §9.2 ✓; TD §2.2, TD §9.1, DEP §9 masih menyebut preferensi di `localStorage` (N-06) |
| G-6 Sumber data di ROAD Phase 1 | **TERTUTUP** | ROAD 1.11, 3.2, 3.5 |

### 7.2 Prasyarat sebelum Phase 1

1. Perbaiki N-01 (GDD §8.5), N-02 (TD §10.1), N-03 (BAL §2), N-04 (BAL §4, §7.4), N-05 (GDD Lampiran B), N-06 (TD §2.2, §9.1, DEP §9). Semua berupa koreksi teks/angka kecil, bukan desain baru.
2. Perbaiki klaim laporan koreksi yang tidak cocok (§3.2) setelah koreksi dokumen selesai, atau buat catatan koreksi lanjutan.
3. Jangan menyatakan data GHS-POP/DEM siap pakai sampai build Phase 1 memverifikasi tile dan formatnya.

### 7.3 Prasyarat sebelum fase berikutnya

| Sebelum | Wajib ditutup |
|---|---|
| Phase 2 | N-10, N-11 |
| Phase 3 | N-01, N-14, N-13 (sebelum kalibrasi), Q-01, Q-31 |
| Phase 4 | N-13, Q-29, Q-33 |
| Phase 6 | N-12 (rincian Q-30/Q-34), Q-30, Q-34 |
| Phase 7 | N-09 (gabung Q-16/Q-32), Q-16/Q-32 |

### 7.4 Keputusan Akhir

**CONDITIONAL PASS** — Phase 0 sudah dikoreksi dengan benar pada sebagian besar temuan (22 DITUTUP, 2 DITUTUP + Q, 3 DIJADWALKAN dengan fase jelas; 0 CRITICAL; sumber data dan lisensi terverifikasi). Namun masih ada **1 temuan HIGH (N-01)** dan **5 temuan MEDIUM (N-02..N-06)** berupa sisa kontradiksi/angka salah di dokumen, serta 9 temuan LOW. Prasyarat §7.2 harus ditutup lebih dulu. Setelah itu Phase 1 boleh dimulai. Audit ini tidak mengubah dokumen mana pun. **Phase 1 tidak dimulai dalam pekerjaan ini.**
