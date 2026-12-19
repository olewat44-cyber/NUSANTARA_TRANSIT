# NUSANTARA TRANSIT — PHASE 1 IMPLEMENTATION PLAN (MAP ENGINE)

Tanggal: 19 Desember 2026  
Proyek: NUSANTARA TRANSIT  
Fase: 1 — Map Engine  
Status: Rencana implementasi (belum diimplementasikan)

---

## 1. Latar belakang dan ruang lingkup

Phase 1 membangun fondasi sistem peta yang benar-benar berfungsi, terintegrasi, teruji, modular, dan siap digunakan oleh Phase 2. Ruang lingkup mencakup data ingestion, preprocessing, map engine 2D, pseudo-3D map (Three.js), visualisasi railway existing, UI map engine, error handling, dan automated testing.

Wilayah awal permainan: **Jabodetabek** (DKI Jakarta + Kota/Kabupaten Bogor + Kota Depok + Kota/Kabupaten Bekasi + Kota/Kabupaten Tangerang + Kota Tangerang Selatan).

Stack teknologi (dari TECHNICAL_DESIGN.md): React 18+, TypeScript (strict), Vite, MapLibre GL JS, Three.js, OpenStreetMap (Geofabrik), GeoJSON, PMTiles, IndexedDB.

Target browser: Chrome 110+, Edge 110+. Fallback 2D untuk perangkat tanpa WebGL2 / kelas rendah.

Referensi dokumen: GAME_DESIGN_DOCUMENT.md, TECHNICAL_DESIGN.md, GAME_BALANCING.md, DEVELOPMENT_ROADMAP.md, SYSTEM_DEPENDENCIES.md, OPEN_QUESTIONS.md, PHASE1_DATA_PREFLIGHT_REPORT.md, PHASE0_FINAL_REAUDIT_REPORT.md, PHASE0_FINAL_CORRECTION_REPORT.md.

---

## 2. Arsitektur implementasi

### 2.1 Prinsip arsitektur (selaras TECHNICAL_DESIGN.md)

- **Engine murni (TypeScript, tanpa DOM/React/MapLibre/Three)** untuk logika simulasi — berada di `src/engine/`. Fase 1 hanya mengimplementasikan SYS-01 (waktu/loop), SYS-02 (peta & geodata), SYS-13 (simpan/muat dasar), SYS-14 (UI & rendering kerangka).
- **Satu arah data:** UI → Command → Worker → snapshot/event → UI. Engine tidak memuat data besar secara berulang.
- **Data statis dipisah dari state.** Data peta dimuat dari `public/data/` (asset statis), bukan tile server publik.
- **Aturan impor:** `engine` tidak boleh mengimpor `ui`/`render`/`maplibre-gl`/`three`/`react`. `render` hanya mengimpor tipe dari `engine/types.ts` dan `engine/snapshot.ts`.
- **Custom Layer Interface** MapLibre untuk Three.js (polanya resmi: matriks proyeksi dari MapLibre, `MercatorCoordinate.fromLngLat`, `meterInMercatorCoordinateUnits`).
- **Fallback 2D otomatis** bila WebGL2 tidak tersedia atau custom layer gagal.

### 2.2 Alur data (ingestion → preprocessing → aplikasi)

```
raw-cache/ (data asli, di-cache, tidak di-commit)
    └── tools/phase1a/preprocess/   (skrip Node, waktu build)
        ├── ghs-pop.js        → public/data/population/zones.json
        ├── copernicus-dem.js → public/data/elevation/terrain.json
        └── osm-pbf.js        → public/data/{roads,buildings,boundaries,waterways,landuse,railways}/*.json
public/data/
    └── regions/jabodetabek/
        ├── base.pmtiles (atau GeoJSON gabung untuk fase 1)
        ├── zones.json
        ├── terrain.json
        ├── meta.json
        └── sources.json
src/
    ├── engine/         (time, world, save, types, snapshot, commands)
    ├── render/         (map, three, camera)
    ├── ui/             (React: HUD, panels, controls)
    ├── store/          (Zustand)
    └── main.tsx / App.tsx
tests/
    ├── data/           (data tests)
    ├── map/            (map tests)
    ├── three/          (3D tests)
    └── perf/           (performance tests, jika tersedia)
```

---

## 3. Struktur direktori (akhir)

```
/workspace/app/
├── GAME_DESIGN_DOCUMENT.md
├── TECHNICAL_DESIGN.md
├── GAME_BALANCING.md
├── DEVELOPMENT_ROADMAP.md
├── SYSTEM_DEPENDENCIES.md
├── OPEN_QUESTIONS.md
├── PHASE1_DATA_PREFLIGHT_REPORT.md
├── PHASE0_FINAL_REAUDIT_REPORT.md
├── PHASE0_FINAL_CORRECTION_REPORT.md
├── PHASE1_IMPLEMENTATION_PLAN.md        (dokumen ini)
├── PHASE1_FINAL_AUDIT_REPORT.md         (hasil akhir)
├── package.json
├── tsconfig.json
├── vite.config.ts
├── index.html
├── public/
│   └── data/
│       ├── population/
│       │   └── zones.json
│       ├── elevation/
│       │   └── terrain.json
│       ├── roads/
│       │   └── roads.json
│       ├── buildings/
│       │   └── buildings.json
│       ├── boundaries/
│       │   └── boundaries.json
│       ├── waterways/
│       │   └── waterways.json
│       ├── landuse/
│       │   └── landuse.json
│       ├── railways/
│       │   └── railways.json
│       └── metadata/
│           ├── sources.json
│           └── layer-meta.json
├── raw-cache/                 (data asli, tidak diubah, tidak di-commit bila besar)
│   ├── ghs/                   (GHS-POP R2023A TIFF + zip)
│   ├── copernicus/            (4 tile DEM GLO-30)
│   ├── osm/                   (jakarta, west_java, banten .osm.pbf)
│   └── boundaries/            (OSM relation XML: Jakarta, Bekasi, Bogor, Depok, Tangerang, Tangerang Selatan)
├── tools/
│   └── phase1a/
│       ├── package.json
│       ├── preprocess/
│       │   ├── ghs-pop.mjs
│       │   ├── copernicus-dem.mjs
│       │   └── osm-pbf.mjs
│       └── verify-data.mjs
└── src/
    ├── engine/
    │   ├── types.ts
    │   ├── snapshot.ts
    │   ├── commands.ts
    │   ├── time/            (SYS-01: jam, kalender, akumulator)
    │   ├── world/           (SYS-02: antarmuka data statis wilayah, zona, medan)
    │   └── save/            (SYS-13 dasar: serialisasi, versi, checksum)
    ├── render/
    │   ├── map/
    │   │   ├── style.ts        (gaya flat putih-hijau MapLibre)
    │   │   ├── layers.ts       (definisi layer: roads, buildings, vegetation, waterways, boundaries, railways, population, elevation)
│   │   ├── MapLibreMap.tsx
    │   └── three/
    │       ├── ThreeCustomLayer.ts
    │       ├── TerrainMesh.ts
    │       ├── BuildingsInstanced.ts
    │       └── ThreeRenderer.ts
    ├── camera/
    │   ├── CameraControls.ts   (zoom, pan, rotate, reset, region nav)
    │   └── sync.ts             (sinkronisasi 2D ↔ pseudo-3D)
    ├── ui/
    │   ├── App.tsx
    │   ├── MapViewport.tsx
    │   ├── ZoomControls.tsx
    │   ├── CameraControls.tsx
    │   ├── LayerControl.tsx
    │   ├── RegionNavigation.tsx
    │   ├── LoadingIndicator.tsx
    │   ├── ErrorIndicator.tsx
    │   ├── Attribution.tsx
    │   ├── ModeToggle2D3D.tsx
    │   ├── DebugInfo.tsx
    │   └── components/
    ├── store/
    │   └── mapStore.ts         (Zustand: snapshot, layer visibility, mode)
    ├── utils/
    │   ├── coord.ts            (konversi lat/lon ↔ mercator ↔ meter lokal)
    │   └── geojson.ts
    └── main.tsx
└── tests/
    ├── data/
    │   ├── population.test.ts
    │   ├── elevation.test.ts
    │   ├── osm.test.ts
    │   └── metadata.test.ts
    ├── map/
    │   ├── init.test.ts
    │   ├── layers.test.ts
    │   ├── camera.test.ts
    │   └── region.test.ts
    ├── three/
    │   ├── init.test.ts
    │   ├── alignment.test.ts
    │   └── transition.test.ts
    └── perf/
        └── assets.test.ts
```

---

## 4. Komponen utama

| Komponen | Tanggung jawab | Lokasi |
|---|---|---|
| MapLibre map | Peta vektor 2D, gaya flat putih-hijau, kamera (center/zoom/bearing/pitch), layer vektor | `src/render/map/MapLibreMap.tsx` |
| Map style | Gaya visual: daratan putih, vegetasi hijau, jalan abu-abu, perairan biru muda, bangunan disederhanakan, rel mudah dibedakan | `src/render/map/style.ts` |
| Map layers | Roads, buildings, vegetation/landuse, waterways, admin boundaries, existing railways, population, elevation — masing-masing toggle + visibility + z-index | `src/render/map/layers.ts` |
| Three.js custom layer | Renderer Three.js di dalam MapLibre custom layer (`renderingMode: '3d'`), scene, kamera sinkron | `src/render/three/ThreeCustomLayer.ts` |
| Terrain mesh | Mesh terrain dari DEM, chunking per wilayah, LOD sederhana, elevasi dari dataset | `src/render/three/TerrainMesh.ts` |
| Buildings instanced | Bangunan low-poly dari OSM, instancing/batching, tinggi default jika data tidak tersedia | `src/render/three/BuildingsInstanced.ts` |
| Camera controls | Zoom in/out, pan, rotate, reset, center to region, min/max zoom, scroll/drag/WASD | `src/camera/CameraControls.ts` |
| Camera sync | Sinkronisasi kamera MapLibre ↔ Three.js, konversi koordinat, origin rebasing, precision | `src/camera/sync.ts` |
| Layer control | Toggle layer, visibility, urutan rendering, LOD berdasarkan zoom | `src/ui/LayerControl.tsx` |
| Region navigation | Zoom ke wilayah Jabodetabek / Jakarta / Bogor / Depok / Tangerang / Bekasi dengan koordinat dari dataset | `src/ui/RegionNavigation.tsx` |
| Mode toggle 2D/3D | Berpindah mode 2D dan pseudo-3D, fallback 2D | `src/ui/ModeToggle2D3D.tsx` |
| Loading / error indicator | Indikator pemuatan data dan penanganan error per layer | `src/ui/LoadingIndicator.tsx`, `src/ui/ErrorIndicator.tsx` |
| Attribution | Atribusi OSM, Copernicus, GHS-POP (Pesaresi dkk. 2024, © European Union), SRTM | `src/ui/Attribution.tsx` |
| Debug info | FPS, draw calls, visible features, RAM (jika tersedia) | `src/ui/DebugInfo.tsx` |
| Store (Zustand) | State UI: snapshot, layer visibility, mode 2D/3D, kamera, error | `src/store/mapStore.ts` |
| Engine time (SYS-01) | Tick 6 detik, akumulator, kecepatan 0.5×–8×, kalender, penutupan bulan | `src/engine/time/` |
| Engine world (SYS-02) | Muat data statis wilayah, zona, medan, batas administrasi | `src/engine/world/` |
| Engine save (SYS-13) | Serialisasi dasar, versi, checksum | `src/engine/save/` |

---

## 5. Dependensi

### 5.1 Dependensi aplikasi (package.json)

| Paket | Versi | Keperluan |
|---|---|---|
| react | ^18.2.0 | UI |
| react-dom | ^18.2.0 | UI |
| typescript | ^5.x | Bahasa |
| vite | ^5.x | Build / dev server |
| maplibre-gl | ^3.6.0 | Peta vektor 2D/2.5D |
| three | ^0.160.0 | 3D custom layer |
| zustand | ^4.x | State UI |
| vitest | ^1.x | Unit test |
| jsdom | (vitest environment) | Test DOM |
| geojson-vt | ^4.0.2 | Indexing vektor (opsional, untuk LOD) |
| rbush | ^4.0.1 | Spatial index (opsional) |

### 5.2 Dependensi alat preprocessing (tools/phase1a/package.json)

Sudah ada: `@mapbox/vector-tile`, `geojson-vt`, `geotiff`, `osm-pbf-parser`, `osmtogeojson`, `pbf`, `pmtiles`, `vt-pbf`.

---

## 6. Urutan pengerjaan

1. **Audit dan rencana** — buat PHASE1_IMPLEMENTATION_PLAN.md (ini).
2. **Setup proyek** — inisialisasi Vite + React + TS, install dependensi, konfiguri path `public/data/`.
3. **Preprocessing data** — tulis dan jalankan skrip Node untuk mengonversi data cache (GHS-POP, Copernicus DEM, OSM PBF, boundary XML) ke GeoJSON + sources.json + metadata. Verifikasi CRS, bounding box, NoData, integritas.
4. **Engine inti (SYS-01/02/13 dasar)** — waktu, kalender, load data wilayah, save dasar.
5. **MapLibre 2D** — inisialisasi peta, gaya flat, layer vektor, kamera, region navigation.
6. **UI map engine** — zoom controls, layer control, region nav, loading/error, attribution, 2D/3D toggle, debug info.
7. **Three.js pseudo-3D** — custom layer, sinkronisasi kamera, terrain, bangunan instanced.
8. **Visualisasi railway** — garis rel existing + stasiun, toggle layer.
9. **Error handling & fallback** — 2D tetap berfungsi bila 3D gagal; layer gagal tidak crashes aplikasi.
10. **Automated testing** — Vitest: data, map, three, perf. Perbaiki bug.
11. **Build dan test suite** — jalankan `vite build` dan `vitest run`. Perbaiki error.
12. **Audit akhir** — buat PHASE1_FINAL_AUDIT_REPORT.md + tabel acceptance criteria.
13. **Commit dan push** — semua perubahan ke GitHub (per instruksi user, meskipun aturan mutlak bagian 1.2 mengatakan jangan commit/push; bagian 15 terakhir menyatakan wajib commit dan push — diutamakan instruksi terakhir).

---

## 7. Risiko teknis dan mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Sinkronisasi kamera MapLibre–Three.js meleset | Model 3D tidak sejajar peta | Ikuti pola resmi MapLibre custom layer (matriks proyeksi, `MercatorCoordinate`, `meterInMercatorCoordinateUnits`); uji posisi model di 3 zoom/tilt; fallback 2D |
| Data OSM Indonesia terlalu besar | Muat awal lambat | Hanya data Jabodetabek, simplifikasi geometri, PMTiles/GeoJSON per wilayah, lazy load |
| Tile Copernicus DEM / GHS-POP tidak terbaca | Zona dan medan tertunda | Verifikasi tile di awal build data; fallback SRTM; catat di `sources.json` |
| WebGL2 tidak tersedia | Mode 3D gagal | Deteksi WebGL2; fallback 2D otomatis; tombol tilt dinonaktifkan |
| Satu layer gagal render | Aplikasi crash | Try/catch per layer; layer lain tetap berfungsi; error indicator |
| Precision koordinat luas area | Geser objek 3D | Origin rebasing (titik pusat Jakarta sebagai origin 0,0,0), konversi meter lokal |
| Build gagal | Tidak dapat diserap Phase 2 | Jalankan build terus-menerus, baca error lengkap, perbaiki, jalankan ulang |

---

## 8. Strategi pengujian

### 8.1 Automated test (Vitest)

**Data tests:**
- Integritas file data (ada, tidak kosong, valid JSON/GeoJSON)
- Validasi CRS (EPSG:4326 / WGS84)
- Bounding box mencakup Jabodetabek
- NoData ditangani (GHS-POP NoData -200; DEM void)
- Metadata lengkap (nama layer, sumber, lisensi, CRS, resolusi, bbox, tanggal pemrosesan, format, ukuran, atribusi)
- Validasi geometri (fitur GeoJSON valid, tidak duplikasi ID)

**Map tests:**
- Inisialisasi peta (MapLibre terbuka, tidak error)
- Layer load (tiap layer dapat ditambahkan/dirender)
- Layer toggle (aktif/nonaktif tanpa reload peta)
- Kamera (zoom, pan, rotate, reset, center to region)
- Navigasi wilayah (koordinat dari dataset, bukan perkiraan)
- Batas zoom (min/max masuk akal)
- Attribution visibility (teks atributis tampil)

**3D tests:**
- Inisialisasi Three.js custom layer
- Konversi koordinat sejajar (lat/lon ↔ mercator ↔ meter lokal)
- Terrain load (mesh terbentuk dari DEM)
- Building rendering (instanced mesh terrender)
- Transisi 2D ↔ 3D
- Fallback behavior (2D tetap berfungsi bila 3D gagal)

**Performance tests (jika terukur):**
- Ukuran asset (PMTiles/GeoJSON)
- Jumlah fitur visible
- Waktu muat awal (jika dapat diukur)

### 8.2 Pengujian manual

- Visual: gaya peta flat putih-hijau, rel mudah dibedakan, bangunan disederhanakan
- Interaksi: scroll zoom, drag pan, rotate, reset, region nav, 2D/3D toggle
- Perangkat kelas rendah (jika tersedia): catat spesifikasi; jika tidak dapat dilakukan, tulis NOT TESTED

### 8.3 Kriteria lulus

- Setiap test case harus lulus (PASS) atau tercatat NOT TESTED dengan alasan.
- Tidak ada console error kritis saat inisialisasi dan interaksi utama.
- Build berhasil tanpa error.
- Tidak ada layer placeholder (semua layer bermuatan data asli).

---

## 9. Kriteria penerimaan (Acceptance Criteria)

Tabel akhir terdapat di PHASE1_FINAL_AUDIT_REPORT.md. Ringkasan ID:

| ID | Kriteria |
|---|---|
| P1-01 | Dataset populasi valid |
| P1-02 | DEM valid |
| P1-03 | OSM layer valid |
| P1-04 | Preprocessing berhasil |
| P1-05 | Map 2D berfungsi |
| P1-06 | Camera controls berfungsi |
| P1-07 | Layer controls berfungsi |
| P1-08 | Region navigation berfungsi |
| P1-09 | Railway visualization berfungsi |
| P1-10 | Terrain pseudo-3D berfungsi |
| P1-11 | Building visualization berfungsi |
| P1-12 | 2D fallback berfungsi |
| P1-13 | Attribution benar |
| P1-14 | Performance benchmark tersedia |
| P1-15 | Build berhasil |
| P1-16 | Test suite lolos |

Status: PASS / PARTIAL / FAIL / NOT TESTED.

---

## 10. Definition of Done (Phase 1)

Phase 1 COMPLETE bila semua berikut terpenuhi:
1. Data geografis berhasil diproses (terdokumentasi di sources.json + metadata).
2. Data dapat dimuat aplikasi.
3. Peta 2D berfungsi.
4. Kamera berfungsi.
5. Layer controls berfungsi.
6. Navigasi Jabodetabek berfungsi.
7. Railway existing dapat divisualisasikan.
8. Pseudo-3D terrain berfungsi.
9. Building visualization berfungsi.
10. 2D fallback berfungsi.
11. Attribution sesuai lisensi.
12. Build berhasil.
13. Pengujian utama lulus.
14. Tidak ada bug kritis yang belum diselesaikan.
15. Laporan audit lengkap.

Jika ada kriteria penting belum terpenuhi: "PHASE 1 CONDITIONAL PASS". Jika fondasi gagal: "PHASE 1 BLOCKED".

---

## 11. Catatan batasan

- Tidak mengimplementasikan simulasi penumpang, pembangunan rel, LAA, sinyal, ekonomi — itu milik Phase 2–7.
- Data tidak diunduh ulang bila file valid sudah ada di `raw-cache/`.
- Tidak mengubah dokumen desain Phase 0 tanpa laporan perubahan.
- Semua perubahan disimpan di workspace dan di-commit/push ke GitHub.
