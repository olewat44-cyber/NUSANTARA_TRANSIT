# NUSANTARA TRANSIT — LAPORAN PREFLIGHT DATA PHASE 1

| Item | Nilai |
|---|---|
| Tanggal pengujian | 19 Desember 2026 |
| Lingkup | Validasi kesiapan data geografis sebelum implementasi Map Engine (Phase 1) |
| Dokumen dibaca | `GAME_DESIGN_DOCUMENT.md`, `TECHNICAL_DESIGN.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE0_FINAL_REAUDIT_REPORT.md` |
| Sifat | Read-only terhadap dokumen desain. Tidak ada fitur gameplay, Map Engine, source code aplikasi, build, commit, atau push. |
| Keputusan | **DATA READY** |

Status yang dipakai: **VERIFIED** (diuji dan cocok), **NOT VERIFIED** (belum diuji atau bukti belum cukup), **BLOCKED** (tidak dapat diakses/dikerjakan).

---

## 1. Ringkasan Status

| Komponen | Status | Bukti utama |
|---|---|---|
| GHS-POP R2023A (populasi) | **VERIFIED** | Tile `R10_C29` untuk Jabodetabek: HTTP 200, unduhan penuh 43.067.290 byte, `unzip -t` OK, TIFF BigTIFF 12.000×12.000, 3 arcsec, EPSG:4326, float64. |
| Copernicus DEM GLO-30 Public (elevasi) | **VERIFIED** | Empat tile yang diperlukan Jabodetabek (`S06E106`, `S06E107`, `S07E106`, `S07E107`): HTTP 200. Tile `S06E106` diunduh penuh dan diperiksa; `S07E106` diuji range request 206; XML/KML batas wilayah cocok. |
| SRTM 1 arc-second (cadangan) | **VERIFIED** | Katalog NASA CMR memuat tile Jabodetabek; file `S07E106` dapat diakses (HTTP 200 setelah redirect, 10.944.265 byte); lisensi public domain (USGS). |
| NASADEM (cadangan) | **VERIFIED** untuk ketersediaan; **NOT VERIFIED** untuk pernyataan lisensi CC0 eksplisit | Katalog NASA CMR memuat tile; file `s07e106` dapat diakses (HTTP 200 setelah redirect, 10.903.853 byte); pernyataan CC0 eksplisit tidak ditemukan di halaman resmi yang dibaca. |
| OpenStreetMap / Geofabrik (data pendukung) | **VERIFIED** untuk ketersediaan; kualitas isi belum diuji | `indonesia-latest.osm.pbf` 1.744.699.564 byte; `java-latest.osm.pbf` 900.765.742 byte; keduanya HTTP 200. |
| Preprocessing, hasil olahan, performa runtime | **NOT VERIFIED** | Tidak ada script build, tidak ada data olahan, tidak ada Map Engine, tidak ada uji browser. |

Tidak ada komponen utama yang **BLOCKED**. Data siap dipakai untuk mulai membangun pipeline data Phase 1. Phase 1 belum selesai.

---

## 2. Metode dan Asumsi Uji

1. Dokumen desain dibaca pada bagian yang relevan: GDD §2.1, TD §12.1, ROAD 1.11/3.2/3.5, dan laporan audit akhir Phase 0.
2. Pengujian jaringan nyata dilakukan dengan `curl`: HEAD, GET penuh, range GET, dan pemeriksaan header.
3. Keutuhan arsip diuji dengan `unzip -t`. Metadata TIFF dibaca langsung dari tag TIFF/BigTIFF dengan Node.js.
4. Halaman resmi lisensi, spesifikasi, dan katalog dibaca untuk memverifikasi lisensi, atribusi, resolusi, format, dan sistem koordinat.
5. Dokumen desain tidak menetapkan kotak pembatas numerik Jabodetabek. Preflight memakai kotak konservatif **106–108° BT, 5–7° LS** untuk memastikan tidak ada tile Jabodetabek yang terlewat. Kotak ini mencakup DKI Jakarta, Bekasi, Depok, Tangerang, Tangerang Selatan, dan Bogor.

Catatan: pengujian dilakukan dari satu mesin pada satu waktu. Ketersediaan server dapat berubah.

---

## 3. GHS-POP R2023A

**Status: VERIFIED.**

### 3.1 Sumber dan bukti resmi

- Halaman produk: `https://human-settlement.emergency.copernicus.eu/ghs_pop2023.php`
- Ketentuan pakai dan sitasi: `https://human-settlement.emergency.copernicus.eu/GHSLhowToCite.php`
- Katalog data JRC: `https://data.jrc.ec.europa.eu/dataset/2ff68a52-5b5b-4a22-8f40-c41da8332cfe`
- Direktori unduhan: `https://jeodpp.jrc.ec.europa.eu/ftp/jrc-opendata/GHSL/GHS_POP_GLOBE_R2023A/GHS_POP_E2020_GLOBE_R2023A_4326_3ss/V1-0/tiles/`

Halaman resmi menyatakan:

- Produk: `GHS_POP_GLOBE_R2023A`, epoch 2020, nilai jumlah penduduk per sel (float), NoData `-200`.
- Resolusi: 100 m dan 1 km di World Mollweide (EPSG:54009); 3 arcsec dan 30 arcsec di WGS84 (EPSG:4326).
- 3 arcsec WGS84 diturunkan dari grid 100 m Mollweide.
- Ketersediaan: 348 tile pada seri `4326_3ss` (hasil hitung daftar direktori) dan 375 tile pada seri `54009_100`.

### 3.2 Penentuan tile Jabodetabek

Tile `4326_3ss` berukuran 10° × 10°. Saya mengunduh dan membaca dua tile contoh untuk memastikan batas sebenarnya:

| Tile contoh | Ukuran zip | Cakupan bujur | Cakupan lintang | Piksel |
|---|---:|---|---|---|
| `R10_C32` | 4.430.928 byte | 129,992–139,992° BT | −0,900 sampai −10,900° | 12.000 × 12.000 |
| `R11_C30` | 1.783.797 byte | 109,992–119,992° BT | −10,900 sampai −20,900° | 12.000 × 12.000 |

Dari pola itu, tile untuk Jabodetabek adalah **`GHS_POP_E2020_GLOBE_R2023A_4326_3ss_V1_0_R10_C29.zip`** (cakupan ±99,992–109,992° BT, −0,900 sampai −10,900° LS). Nama tile tidak boleh ditebak sebagai “10° dari 100° BT” tanpa membaca georeferensi karena grid bergeser ±0,008–0,9°.

### 3.3 Hasil pengujian aktual

URL yang diuji:
`https://jeodpp.jrc.ec.europa.eu/ftp/jrc-opendata/GHSL/GHS_POP_GLOBE_R2023A/GHS_POP_E2020_GLOBE_R2023A_4326_3ss/V1-0/tiles/GHS_POP_E2020_GLOBE_R2023A_4326_3ss_V1_0_R10_C29.zip`

| Pemeriksaan | Hasil |
|---|---|
| HTTP HEAD | **200 OK** |
| `Content-Type` | `application/zip` |
| `Content-Length` | 43.067.290 byte |
| `Last-Modified` | 24 September 2024 14:31:53 GMT |
| Unduhan penuh | Selesai, 43.067.290 byte |
| `unzip -t` | OK, tidak ada error |
| SHA-256 zip | `96e18531f6f6d4df6b43ceae773f8ec9f8d6722aa302eb117043215263ad81ee` |
| Isi arsip | TIFF, `GHSL_Data_Package_2023_light.pdf`, `GHS_POP_GLOBE_R2023A_input_metadata.xlsx` |
| TIFF hasil ekstrak | 44.783.123 byte |
| SHA-256 TIFF | `8d67592983ad012e1b7b6a5abf354242de4090e43a9a930cbf5014062ab85df2` |

Metadata TIFF `R10_C29`:

| Atribut | Nilai |
|---|---|
| Format | BigTIFF little-endian (versi 43), ter-tile 256×256, deflate |
| Dimensi | 12.000 × 12.000 piksel |
| Tipe data | 64-bit float (float64) |
| Ukuran piksel | 3 arcsec (0,000833333°) |
| Sistem koordinat | EPSG:4326, WGS 84 |
| Cakupan | 99,992–109,992° BT; −10,900 sampai −0,900° LS |
| Nilai | Jumlah penduduk per sel; NoData `-200` (dari halaman resmi) |

### 3.4 Kecocokan dengan desain

- GDD §2.1 dan TD §12.1 mengizinkan GHS-POP R2023A format 3 arcsec WGS84.
- Koordinat game disimpan sebagai `lat`/`lon` WGS84 (TD §4.1), sehingga grid 4326 dapat dipakai langsung tanpa reproyeksi untuk agregasi ke zona.
- Resolusi 3 arcsec (±92 m di ekuator) lebih halus dari zona 500 m. Nilai harus dijumlahkan per zona; jangan dirata-ratakan.
- Data berupa BigTIFF float64. Pembaca GeoTIFF pada script build harus mendukung BigTIFF, float64, tile 256×256, dan kompresi deflate.

### 3.5 Lisensi dan atribusi

- Halaman GHSL “Use conditions and how to cite” menyatakan data GHSL berlisensi **Creative Commons Attribution 4.0 International (CC BY 4.0)**, termasuk penggunaan komersial.
- Halaman katalog JRC juga menampilkan **European Commission reuse notice** (reuse diizinkan dengan menyebut sumber). Keduanya kompatibel; atribusi yang aman memenuhi keduanya.
- Atribusi wajib menurut halaman resmi:
  - Sitasi dataset: Schiavina M., Freire S., Carioli A., MacManus K. (2023), GHS-POP R2023A — GHS population grid multitemporal (1975–2030), European Commission JRC, DOI `10.2905/2FF68A52-5B5B-4A22-8F40-C41DA8332CFE`.
  - Sitasi publikasi peer-review terbaru: Pesaresi dkk. (2024), DOI `10.1080/17538947.2024.2390454`.
  - Sebutkan perubahan (agregasi ke zona), dan jangan menyiratkan dukungan JRC.
  - Cantumkan `© European Union`.
- GDD/TD sudah memuat sitasi dataset dan DOI, serta kewajiban menyebut perubahan. Sitasi Pesaresi dkk. (2024) dan `© European Union` belum tercantum. Ini catatan atribusi LOW, bukan penghalang teknis. Rekomendasi: tambahkan saat menyusun `sources.json` dan teks Kredit.

---

## 4. Copernicus DEM GLO-30 Public

**Status: VERIFIED.**

### 4.1 Sumber dan bukti resmi

- Halaman resmi: `https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM`
- Dokumentasi kebijakan tile hilang: `https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM.html`
- Bucket unduhan publik yang diuji: `https://copernicus-dem-30m.s3.amazonaws.com/`

Halaman resmi menyatakan:

- GLO-30 adalah Digital Surface Model (DSM), resolusi 30 m (1 arcsec), cakupan global, akuisisi TanDEM-X 2011–2015.
- Format: GeoTIFF dan DTED; tile 1° × 1°; proyeksi geografis; horizontal WGS84-G1150 (EPSG:4326); vertikal EGM2008 (EPSG:3855); 32-bit float untuk DGED/GeoTIFF.
- Sebagian tile negara tertentu tidak dirilis publik. Untuk wilayah yang tile GLO-30 Public-nya hilang, layanan Copernicus memakai GLO-90. Tile Jabodetabek yang diuji tersedia.
- Lisensi bebas worldwide, termasuk penggunaan komersial, dengan notis wajib.

### 4.2 Tile yang diuji

Kotak konservatif 106–108° BT, 5–7° LS membutuhkan empat tile: `S06E106`, `S06E107`, `S07E106`, `S07E107`. Penamaan tile Copernicus memakai batas selatan: `S06` mencakup 5–6° LS, `S07` mencakup 6–7° LS.

| Tile | URL (prefix bucket) | HTTP | Ukuran | Batas (dari XML/KML/tag TIFF) |
|---|---|---:|---:|---|
| `Copernicus_DSM_COG_10_S06_00_E106_00_DEM` | `https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_S06_00_E106_00_DEM/Copernicus_DSM_COG_10_S06_00_E106_00_DEM.tif` | **200** | 1.115.442 byte | 106–107° BT, 5–6° LS (KML: 106,-6 107,-6 107,-5 106,-5) |
| `Copernicus_DSM_COG_10_S06_00_E107_00_DEM` | `.../Copernicus_DSM_COG_10_S06_00_E107_00_DEM/...tif` | **200** | 528.259 byte | 107–108° BT, 5–6° LS |
| `Copernicus_DSM_COG_10_S07_00_E106_00_DEM` | `.../Copernicus_DSM_COG_10_S07_00_E106_00_DEM/...tif` | **200** | 45.527.867 byte | 106–107° BT, 6–7° LS (XML: 106,107,-7,-6) |
| `Copernicus_DSM_COG_10_S07_00_E107_00_DEM` | `.../Copernicus_DSM_COG_10_S07_00_E107_00_DEM/...tif` | **200** | 41.765.461 byte | 107–108° BT, 6–7° LS |

Total empat tile: **88.937.029 byte** (±84,8 MiB).

Pengujian isi file:

- **Tile `S06E106` diunduh penuh** (1.115.442 byte). `file` mendeteksi TIFF little-endian. SHA-256: `ebf06910cdca6b235e805028d4008e4b28df4db459e18cd91029fd20c10287fb`.
- Metadata TIFF `S06E106`: TIFF klasik, 3.600 × 3.600 piksel, 32-bit float, deflate, tile 1.024×1.024, piksel 1 arcsec, EPSG:4326 (GeoKey 4326, WGS 84), extent 106–107° BT dan −5 sampai −6° LS. Cakupan dan format cocok dengan halaman resmi.
- **Tile `S07E106`** (tile utama daratan Jakarta): range request byte 0–1023 menghasilkan **HTTP 206**, 1.024 byte. XML metadata menyatakan batas 106–107° BT, −7 sampai −6° LS. KML AUXFILES menyatakan poligon 106,-7 107,-7 107,-6 106,-6.
- Tile `S06E107` dan `S07E107`: HEAD 200, `Accept-Ranges: bytes`, `Content-Type: image/tiff`.
- Semua tile yang diuji `Last-Modified` 9 Mei 2022.

### 4.3 Kecocokan dengan desain

- EPSG:4326 cocok dengan penyimpanan `lat`/`lon` WGS84 game.
- GeoTIFF 32-bit float dapat dibaca untuk sampel elevasi titik zona dan titik segmen tiap ±200 m (TD §12.1 langkah 4).
- Data adalah **DSM** (permukaan atas, termasuk bangunan dan vegetasi), bukan DTM (tanah telanjang). Kelas medan game memakai elevasi; ambang kelas medan `[PROPOSED]` harus dikalibrasi dengan DSM ini.
- Datum vertikal EGM2008. SRTM/NASADEM memakai EGM96. Jika fallback dipakai, selisih datum harus dicatat atau dikoreksi sebelum mencampur data.
- Penamaan tile harus diverifikasi dari metadata/georeferensi, bukan ditebak dari nama file.

### 4.4 Lisensi dan atribusi

Halaman resmi mewajibkan notis berikut untuk distribusi GLO-30:

> © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved

Bila data diubah/diadaptasi, wajib menambah:

> produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved

GDD §2.1 dan TD §12.1 sudah memuat notis dasar dan instruksi notis turunan. Sitasi DOI `10.5270/ESA-c5d3d65` disarankan untuk publikasi/riset; tidak diminta untuk tampilan aplikasi, tetapi baik dicatat di `sources.json`.

Catatan akses: halaman resmi CDSE menyebut unduhan massal memerlukan registrasi/akun. Pengujian ini memakai bucket publik AWS `copernicus-dem-30m` yang dapat diakses tanpa login. Rekomendasi: catat URL kanonik dan cek tile di CDSE/bucket publik saat build, serta simpan checksum.

---

## 5. Alternatif SRTM dan NASADEM

### 5.1 SRTM 1 arc-second (SRTMGL1 v003)

**Status: VERIFIED untuk katalog, akses file, dan lisensi public domain.**

- Sumber resmi: NASA Earthdata CMR (`https://cmr.earthdata.nasa.gov/search/granules.json?short_name=SRTMGL1&bounding_box=106,-7.1,107.6,-5.8`) dan USGS EROS (`https://www.usgs.gov/centers/eros/science/usgs-eros-archive-digital-elevation-shuttle-radar-topography-mission-srtm`).
- Spesifikasi resmi: 1 arcsec (~30 m), 1° tile, HGT, WGS84, vertikal EGM96, cakupan 60° LU–56° LS, akuisisi Februari 2000. DOI `10.5067/MEASURES/SRTM/SRTMGL1.003`.
- Katalog CMR memuat tile `S06E106`, `S06E107`, `S07E106`, `S07E107` (serta tile sekitar lain).
- Uji file `S07E106.SRTMGL1.hgt.zip`: tautan LP DAAC mengembalikan 303 ke URL sementara, lalu **HTTP 200**, `Content-Length` 10.944.265 byte.
- Lisensi: halaman USGS menyatakan **Public Domain**. Atribusi yang disarankan: `NASA/USGS SRTM`.
- Keterbatasan: data tahun 2000, beberapa tile dapat memiliki void (produk void-filled mengurangi void), datum EGM96 berbeda dari Copernicus EGM2008, dan elevasi lebih kasar/lebih lama.

### 5.2 NASADEM (NASADEM_HGT v001)

**Status: VERIFIED untuk katalog dan akses file. Lisensi: NOT VERIFIED eksplisit.**

- Sumber resmi: NASA Earthdata CMR (`short_name=NASADEM_HGT`) dan LP DAAC User Guide V13. DOI `10.5067/MEASURES/NASADEM/NASADEM_HGT.001`.
- Spesifikasi: 1 arcsec (~30 m), HGT, cakupan global 60° LU–56° LS, data dasar SRTM 2000 yang diproses ulang.
- Katalog CMR memuat tile `s06e106`, `s06e107`, `s07e106`, `s07e107`.
- Uji file `NASADEM_HGT_s07e106.zip`: redirect 303, lalu **HTTP 200**, `Content-Length` 10.903.853 byte.
- Lisensi: GDD/TD menyebut NASA CC0. Halaman resmi yang dibaca pada preflight tidak memuat pernyataan lisensi CC0 eksplisit. Status lisensi NASADEM perlu diverifikasi sebelum distribusi, atau gunakan SRTMGL1 yang jelas public domain.
- Keterbatasan sama dengan SRTM (data dasar 2000, EGM96), tetapi versi ini telah diproses ulang dan lebih baik daripada SRTM mentah.

### 5.3 Perbandingan dan aturan fallback

| Aspek | Copernicus GLO-30 Public | SRTMGL1 v003 | NASADEM v001 |
|---|---|---|---|
| Tahun data | 2011–2015 (DSM) | 2000 | 2000 (reprocess) |
| Resolusi | 1 arcsec | 1 arcsec | 1 arcsec |
| Vertikal | EGM2008 | EGM96 | EGM96 |
| Format | GeoTIFF 32-bit float | HGT | HGT |
| Lisensi | Bebas + notis DLR/Airbus | Public Domain | Perlu verifikasi eksplisit |
| Akses file | 200 di bucket publik | 200 setelah redirect | 200 setelah redirect |
| Kualitas permukaan | DSM termasuk bangunan/vegetasi | DSM radar | DSM radar |

Rekomendasi: gunakan Copernicus GLO-30 Public sebagai sumber utama karena sesuai desain dan sudah terverifikasi untuk Jabodetabek. Siapkan SRTMGL1 sebagai fallback utama (lisensi jelas). Jangan mencampur DEM utama dan fallback dalam satu wilayah tanpa mencatat sumber per titik di `sources.json`.

---

## 6. Data Pendukung: OpenStreetMap (Geofabrik)

**Status: VERIFIED untuk ketersediaan; isi dan ukuran ekstrak belum diuji.**

- `https://download.geofabrik.de/asia/indonesia-latest.osm.pbf`: **HTTP 200**, 1.744.699.564 byte (±1,74 GB), `Last-Modified` 18 Desember 2026 23:49:15 GMT.
- `https://download.geofabrik.de/asia/indonesia/java-latest.osm.pbf`: **HTTP 200**, 900.765.742 byte (±900,8 MB), `Last-Modified` 18 Desember 2026 23:50:10 GMT.
- Lisensi ODbL 1.0 dan atribusi `© OpenStreetMap contributors` sudah dicatat di GDD §2.1/TD §12.1. Data turunan tetap ODbL dan harus disimpan terpisah dari data lain.
- Rekomendasi: jangan mengunduh seluruh Indonesia bila tidak perlu. Untuk Jabodetabek, ekstrak Jawa atau potongan lebih kecil lebih hemat. Preflight ini tidak menguji ekstrak kecil atau kualitas fitur.

---

## 7. Kebutuhan Preprocessing dan Penyimpanan Tile

### 7.1 Langkah minimal yang harus dilakukan pipeline Phase 1

1. **Unduh dan cache mentah di luar repositori** (mis. folder cache lokal yang di-gitignore). Jangan commit data mentah besar (TD §12.1: data mentah tidak masuk repo bila terlalu besar).
2. **Catat metadata di `sources.json` per wilayah**: `id`, `nama`, `versi`, `url`, `lisensi`, `teksAtribusi`, `cakupan`, `formatAsli`, `perubahan`, `tanggalUnduh`; tambahkan SHA-256 dan ukuran berkas. Versi data juga dicatat di `meta.json` (`dataVersion`).
3. **GHS-POP**:
   - Ambil `R10_C29` seri `4326_3ss` (atau potongan yang diperlukan).
   - Baca hanya jendela Jabodetabek dari TIFF BigTIFF 12.000×12.000; jangan memuat seluruh raster float64 ke memori.
   - Jumlahkan nilai sel per zona (agregasi), perlakukan NoData `-200` sebagai nol/tidak ada data.
   - Keluaran: bagian populasi pada `zones.json`.
4. **Copernicus DEM**:
   - Ambil empat tile yang diperlukan (`S06E106`, `S06E107`, `S07E106`, `S07E107`).
   - Sampel elevasi untuk titik zona dan titik sampel segmen tiap ±200 m (TD §12.1 langkah 4).
   - Tangani nilai NoData/void; tentukan metode interpolasi (mis. bilinear) dan catat di pipeline.
   - Turunkan kelas medan dengan ambang `[PROPOSED]` yang dicatat di `GAME_BALANCING.md` §12 saat Phase 1.
   - Keluaran: `terrain.json`.
5. **OSM**:
   - Unduh ekstrak Jawa atau ekstrak Jabodetabek yang lebih kecil.
   - Saring fitur, sederhanakan geometri, tulis `base.pmtiles` dan layer GeoJSON.
6. **Keluaran akhir per wilayah** (TD §12.1 langkah 5): `public/data/regions/<id>/base.pmtiles`, `zones.json`, `inheritance.json`, `terrain.json`, `meta.json`, `sources.json`.
7. **Verifikasi build**: jumlah fitur, ukuran berkas, checksum, atribusi tampil di peta dan menu Kredit.

### 7.2 Perkiraan ukuran data dan penyimpanan

| Data | Ukuran unduhan | Catatan penyimpanan |
|---|---:|---|
| GHS `R10_C29` zip | 43,07 MB | Arsip uji penuh; ekstrak TIFF 44,78 MB (terkompresi). |
| GHS TIFF logis | 12.000 × 12.000 × 8 byte = 1,152 GB | Jangan dimuat penuh; gunakan pembacaan per tile/jendela. |
| GHS jendela Jabodetabek (perkiraan) | ±106,0–107,6° BT, −5,8 sampai −6,9° LS ≈ 5.760 × 3.960 piksel × 8 byte ≈ 182 MB | Hanya perkiraan; lebih kecil lagi jika hanya zona yang dibutuhkan. |
| Copernicus 4 tile | 88,94 MB | Tile `S07E106` 45,53 MB dan `S07E107` 41,77 MB adalah yang terbesar. |
| Satu tile Copernicus (logis) | 3.600 × 3.600 × 4 byte = 51,84 MB | Format terkompresi 1,12–45,53 MB per tile. |
| OSM Indonesia | 1,74 GB | Hindari bila ekstrak Jawa (900,8 MB) atau lebih kecil cukup. |
| OSM Jawa | 900,8 MB | Kandidat ekstrak untuk Jabodetabek. |
| Target keluaran Jakarta (TD) | PMTiles ≤ 5 MB; muat pertama ≤ 2,5 MB | Target desain, belum diuji. |
| Target PMTiles seluruh Indonesia (TD) | ≤ 25 MB | Target desain, belum diuji. |

Ruang cache mentah minimal yang wajar: sekitar **1,3 GB** untuk GHS + Copernicus (dengan ekstrak TIFF) atau **±2,2 GB** jika ditambah OSM Jawa; **±3,0 GB** jika memakai OSM Indonesia penuh. Angka ini estimasi penyimpanan, bukan hasil build.

---

## 8. Risiko

| Risiko | Tingkat | Penjelasan | Mitigasi |
|---|---|---|---|
| Ukuran dan format GHS BigTIFF float64 | Sedang | Satu tile logis 1,15 GB; library Node umum perlu dukungan BigTIFF, float64, deflate, dan tile 256×256. Memuat penuh berisiko kehabisan memori. | Gunakan pembaca GeoTIFF yang mendukung BigTIFF; baca per jendela/tile; proses saat build, bukan runtime. |
| Ukuran unduhan dan sumber lambat | Sedang | Unduhan `R10_C29` 43 MB memerlukan waktu beberapa menit; OSM Indonesia 1,74 GB. | Cache di luar repo; unduh sekali; simpan checksum; gunakan ekstrak Jawa/regional. |
| Posisi grid GHS bergeser | Rendah–Sedang | Batas tile dimulai pada 99,992° BT dan −0,900° LS, bukan angka bulat 100°/−0°. Salah pilih tile dapat menghasilkan data kosong. | Tentukan tile dari `ModelTiepoint`/metadata; verifikasi cakupan saat build. |
| Perbedaan DSM dan datum vertikal | Sedang | Copernicus adalah DSM (bangunan/vegetasi) dengan EGM2008; SRTM/NASADEM adalah DSM radar 2000 dengan EGM96. Ambang kelas medan dapat bergeser. | Kalibrasi ambang dengan data utama; catat sumber/datum; jangan campur dalam satu wilayah tanpa koreksi. |
| Atribusi GHS belum lengkap | Rendah | GDD/TD sudah memuat sitasi dataset dan DOI, tetapi belum memuat sitasi Pesaresi dkk. (2024) dan `© European Union` yang diminta halaman GHSL. | Tambahkan ke `sources.json` dan teks Kredit sebelum rilis; tidak menghalangi pipeline. |
| Ketersediaan tile masa depan/wilayah lain | Rendah–Sedang | Empat tile Jabodetabek ada. Wilayah ekspansi lain dan rilis mendatang belum diuji; sebagian tile GLO-30 tidak dirilis publik. | Cek setiap wilayah saat build; siapkan fallback SRTMGL1; catat hasil di `sources.json`. |
| Pembaruan data | Rendah | GHS R2023A dan Copernicus relatif statis, tetapi JRC/Copernicus dapat merilis versi baru. Data berubah dapat mengubah angka zona. | Kunci versi untuk v1.0; pemutakhiran hanya lewat `dataVersion` baru; catat tanggal unduh/checksum. |
| Lisensi NASADEM belum jelas eksplisit | Rendah | Halaman resmi yang dibaca tidak menyatakan CC0 secara eksplisit; SRTM jelas public domain. | Gunakan SRTMGL1 sebagai fallback utama; verifikasi lisensi NASADEM sebelum distribusi. |
| Ukuran keluaran dan performa | Sedang | Target PMTiles Jakarta ≤ 5 MB dan muat ≤ 2,5 MB baru target desain; belum ada uji build/render. | Uji ukuran dan waktu muat saat implementasi Phase 1; sederhanakan geometri dan batasi zoom. |
| Ketergantungan pada pengujian satu jaringan | Rendah | Hasil HTTP dapat berbeda di jaringan lain/waktu lain. | Simpan checksum dan salinan cache; ulangi verifikasi di build. |

---

## 9. Keterbatasan Pengujian

- Tidak ada preprocessing, pembentukan zona, agregasi populasi, sampling elevasi, atau pembuatan PMTiles/GeoJSON.
- Tidak ada Map Engine, tidak ada source code aplikasi, tidak ada build, tidak ada benchmark.
- Copernicus `S06E106` diunduh penuh dan diperiksa; `S07E106` hanya diuji HEAD/range/XML/KML; `S07E107` dan `S06E107` hanya HEAD. Isi biner `S07E106`/`S07E107` belum diunduh penuh.
- GHS `R10_C29` diunduh penuh dan diuji integritasnya, tetapi nilai populasi per zona belum dihitung.
- SRTM/NASADEM hanya diuji katalog dan HEAD file (via redirect); file tidak diunduh penuh.
- OSM hanya HEAD; isi ekstrak dan kualitas fitur belum diuji.
- Tidak ada uji akurasi posisi, kualitas elevasi, atau kecocokan batas administrasi.
- Pengujian tidak mengubah dokumen desain dan tidak menyatakan Phase 1 selesai.

---

## 10. Rekomendasi

1. **Mulai pipeline data Phase 1** dengan sumber utama: GHS-POP R2023A `GHS_POP_E2020_GLOBE_R2023A_4326_3ss_V1_0_R10_C29` dan Copernicus DEM GLO-30 Public tile `S06E106`, `S06E107`, `S07E106`, `S07E107`.
2. **Gunakan pembaca TIFF yang mendukung BigTIFF dan float64**, serta baca per jendela/tile. Jangan memuat seluruh TIFF 12.000×12.000 ke memori.
3. **Simpan cache mentah di luar repo** dan catat URL, versi, ukuran, SHA-256, lisensi, dan tanggal unduh di `sources.json`. Kunci `dataVersion` di `meta.json`.
4. **Lengkapi atribusi GHS**: tambahkan sitasi Pesaresi dkk. (2024), DOI `10.1080/17538947.2024.2390454`, dan `© European Union`; sebutkan perubahan agregasi.
5. **Pakai notis Copernicus yang sudah ada**, dan tambahkan notis “produced using Copernicus WorldDEM-30 …” bila data diolah/diubah.
6. **Jadikan SRTMGL1 fallback utama**, bukan NASADEM, sampai lisensi NASADEM terverifikasi eksplisit. Catat perbedaan datum EGM96 vs EGM2008 dan risiko void.
7. **Untuk OSM**, pertimbangkan ekstrak Jawa atau potongan lebih kecil daripada Indonesia penuh untuk mengurangi ukuran unduhan dan waktu build.
8. **Verifikasi ulang ketersediaan tile dan checksum saat build**, karena pengujian ini hanya potret satu waktu.
9. **Jangan menganggap target ukuran/performance sudah tercapai** sampai ada hasil build dan uji muat nyata di Phase 1.

---

## 11. Keputusan Akhir

Sumber utama untuk Jabodetabek sudah terverifikasi tersedia, dapat diunduh, dapat dibaca, cocok dengan sistem koordinat WGS84 desain, dan lisensi/atribusinya jelas. Cadangan SRTMGL1 juga terverifikasi tersedia. Tidak ada sumber utama yang terblokir.

**DATA READY**
