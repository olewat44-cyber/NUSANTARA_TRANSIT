# NUSANTARA TRANSIT — TECHNICAL DESIGN (v1.0)

Arsitektur teknologi dan sistem internal. Pasangan dari `GAME_DESIGN_DOCUMENT.md`.

| Item | Nilai |
|---|---|
| Versi | 1.0 (FINAL) — 18 Desember 2026 |
| Status | Tahap perencanaan (Phase 0). Tidak ada kode yang ditulis. |
| Acuan angka | `GAME_BALANCING.md` (sumber tunggal nilai gameplay) |
| Acuan dependensi | `SYSTEM_DEPENDENCIES.md` |
| Label | `[WAJIB]`, `[OPSIONAL]`, `[FUTURE]`, `[PROPOSED]` |

---

## 1. Prinsip Arsitektur

1. **Simulasi bukan tampilan.** Inti simulasi adalah pustaka TypeScript murni (`engine`) tanpa DOM, React, MapLibre, Three.js, atau IndexedDB. Engine hanya menerima perintah dan waktu, lalu mengembalikan state/snapshot/event.
2. **Engine di Web Worker.** Tick berjalan di Worker `sim.worker.ts`. UI tidak pernah menghitung simulasi dan tidak pernah memodifikasi state engine secara langsung.
3. **Deterministik.** Tick tetap 6 detik permainan, PRNG ber-seed di dalam state, tidak ada `Math.random()` atau `Date.now()` di engine.
4. **Satu arah data.** Perintah: UI → Worker. Snapshot & event: Worker → UI. Engine tidak pernah menunggu UI.
5. **Angka di satu tempat.** Semua konstanta gameplay di `src/engine/balance.ts` (hasil salinan dari `GAME_BALANCING.md`); modul engine lain tidak boleh memuat angka biaya/rasio sendiri.
6. **Data statis dipisah dari state.** Data peta, zona, dan wilayah adalah aset baca-saja yang dimuat sesuai kebutuhan. State game hanya menyimpan perubahan (built, unlocked, dsb.).
7. **Modular per sistem.** Satu berkas/berkas kecil per `SYS-xx`. Sistem berkomunikasi lewat antarmuka TypeScript dan event internal, bukan saling memanggil langsung ke data privat.

---

## 2. Tumpukan Teknologi Final

### 2.1 Tumpukan Inti

| Lapisan | Teknologi | Peran | Status |
|---|---|---|---|
| Bahasa | TypeScript (strict) | Semua kode | Wajib |
| UI | React 18+ | Panel, form, tabel, grafik non-peta | Wajib |
| State UI | Zustand | Menyimpan snapshot dan status panel | Rekomendasi |
| Build | Vite | Dev server, build, code splitting, worker bundling | Wajib |
| Peta | MapLibre GL JS | Peta vektor 2D/2.5D, layer rel, stasiun, kamera | Wajib |
| 3D | Three.js | Kereta low-poly, bangunan stasiun 3D saat tilt | Wajib (fallback 2D) |
| Data peta | OpenStreetMap (Geofabrik) + GHS-POP R2023A + Copernicus DEM GLO-30 → GeoJSON/PMTiles statis | Peta, medan, zona, jalan, daratan | Wajib |
| Simpan | IndexedDB (`idb`) | Save, autosave, ekspor | Wajib |
| Tes | Vitest + Playwright | Uji engine dan alur UI | Wajib |

### 2.2 Evaluasi Tumpukan (Keputusan)

| Pertanyaan | Keputusan | Alasan |
|---|---|---|
| Apakah React cocok? | Ya | Kompleksitas UI tinggi (14 layar/panel) dan banyak tabel/form; React tidak dipakai di loop render peta/3D. |
| Apakah MapLibre cocok untuk peta Indonesia datar? | Ya | Vektor ringan, mendukung pitch/bearing, layer custom WebGL, tidak bergantung vendor. |
| Apakah Three.js perlu, atau cukup 2D? | Perlu untuk kereta 3D low-poly saat tilt; 2D tetap wajib sebagai mode default | Kebutuhan GDD §2.3. Three.js dimuat lazily hanya bila 3D aktif. |
| Apakah OSM boleh dipakai langsung sebagai tile? | Tidak | Kebijakan tile publik OSM melarang pemakaian berat seperti game. Data diolah saat build dan dilayani dari aset statis. Wajib atribusi ODbL. Sumber populasi dan elevasi dicatat terpisah beserta lisensinya (§12.1, Q-05). |
| Apakah IndexedDB cukup? | Ya | Save beberapa MB per slot ada di IndexedDB (`saves`, `settings`, `meta`). `localStorage` hanya untuk penanda sesi `sessionActive` dan fallback preferensi UI ringan (≤ 4 KB) bila IndexedDB tidak tersedia. State simulasi dan save tidak pernah disimpan di `localStorage`. |
| Apakah perlu state library besar (Redux)? | Tidak | Snapshot datang dari Worker; Zustand cukup untuk menyimpan referensi snapshot dan state panel. |
| Apakah perlu server backend? | Tidak untuk v1.0 | Semua lokal di browser. Backend hanya untuk [FUTURE] cloud save/leaderboard. |
| Apakah perlu framerate-independent loop? | Ya | Akumulator di Worker; `requestAnimationFrame` hanya untuk interpolasi tampilan. |

### 2.3 Teknologi yang Ditolak [FUTURE]

- **Leaflet** — tidak ada tilt/bearing.
- **deck.gl** — memungkinkan, tetapi menambah lapisan belajar tanpa keuntungan jelas di luar Three.js.
- **Babylon.js** — lebih berat dari Three.js untuk kebutuhan balok low-poly.
- **PixiJS/Canvas 2D manual** — tidak cocok untuk peta geografis + tilt; MapLibre lebih lengkap.

---

## 3. Struktur Proyek dan Modul

```
/src
  /app                  # bootstrap React, router layar, error boundary
  /engine               # TANPA DOM/React/MapLibre/Three
    /time               # SYS-01: jam, kalender, akumulator, kecepatan
    /world              # SYS-02: antarmuka data statis wilayah, zona, medan
    /network            # SYS-03: graf rel, segmen, snapping, validasi, biaya
    /electrification    # SYS-04: LAA, gardu, validasi
    /stations           # SYS-05: stasiun, jalur, fasilitas, kapasitas
    /signaling          # SYS-06: blok, sinyal, rute, interlocking
    /fleet              # SYS-07: rangkaian, kondisi, perawatan, pasar
    /services           # SYS-08: layanan, jadwal, penugasan
    /passengers         # SYS-09: zona, bangkitan, rute, antrean, kepuasan
    /economy            # SYS-10: kas, buku besar, bulanan, utang, kontrak
    /events             # SYS-11: bencana, gangguan, mitigasi
    /regions            # SYS-12: ekspansi, stasiun warisan
    /save               # SYS-13: serialisasi, migrasi, checksum, invariant
    /balance.ts         # SEMUA angka gameplay
    /types.ts           # tipe domain bersama
    /commands.ts        # definisi perintah UI → engine
    /snapshot.ts        # definisi snapshot engine → UI
    /engine.ts          # fasade: createEngine(), applyCommand(), tick()
  /worker
    sim.worker.ts       # menjalankan engine, loop tetap, pesan terstruktur
  /render
    map/                # style MapLibre, layer rel/LAA/stasiun/zona/wilayah
    three/              # custom layer Three.js, model kereta low-poly, kamera
    camera/             # sinkronisasi kamera, batas zoom/pitch, mode 2D/3D
    picking/            # klik peta → objek (stasiun, segmen, kereta)
  /ui                   # React: HUD, 14 layar/panel, komponen, format angka
  /store                # Zustand: snapshot terbaru, event, pilihan UI
  /data
    /regions/<id>/      # GeoJSON/PMTiles per wilayah, zona, medan (hasil build)
  /workers-build        # skrip build data peta (OSM, GHS-POP, DEM) → GeoJSON/PMTiles + sources.json (Node, waktu build)
/tests
  /engine               # uji unit + properti + determinisme
  /fixtures             # skenario uji kecil, save contoh
```

Aturan impor (ditegakkan dengan lint `dependency-cruiser` atau `eslint-plugin-boundaries` pada Phase 1):
- `engine/**` tidak boleh mengimpor `ui`, `render`, `app`, `worker`, `three`, `maplibre-gl`, `react`.
- `render/**` tidak boleh mengimpor `engine/**` kecuali tipe (`types.ts`, `snapshot.ts`).
- `ui/**` tidak boleh mengimpor `render/**` langsung (hanya lewat `app`/controller).
- `balance.ts` tidak mengimpor modul engine lain.

---

## 4. Model Data Inti (Engine)

Semua ID berupa string pendek berurutan (`"seg-1042"`, `"st-12"`, `"tr-7"`). Koordinat disimpan sebagai `lat`, `lon` (WGS84); geometri segmen sebagai array datar `[lat0, lon0, lat1, lon1, ...]`. Jarak dihitung dengan fungsi haversine (akurasi cukup untuk Indonesia) atau proyeksi lokal ekuirektangular untuk perhitungan dalam satu wilayah.

### 4.1 Tipe Utama (ringkas)

```ts
type GameTime = { totalTick: number };            // 1 tick = 6 detik permainan
type Money = number;                              // rupiah penuh (integer, aman < 2^53)

interface Segment {
  id: string;
  a: NodeId; b: NodeId;
  geom: number[];            // lat/lon berselang
  lengthM: number;
  tracks: 1 | 2;
  construction: 'atGrade'|'embankment'|'bridge'|'elevated'|'tunnel';
  terrain: 'flat'|'hilly'|'mountain'|'swamp'|'dense';
  buildCost: Money;          // nilai aset
  condition: number;         // 0..100
  speedLimitKmh: number;
  electrified: boolean;      // LAA aktif penuh
  electrificationCost: Money;
  blocksFwd: BlockId[]; blocksBwd: BlockId[]; // cache turunan milik SYS-06 (satu blok per arah untuk double, satu blok bersama untuk single)
  builtAtTick: number;
  status: 'active'|'constructing'|'upgrading';
}

interface Station {
  id: string; name: string; lat: number; lon: number;
  mode: 'KRL'|'KAJJ'; regionId: string;
  platformTracks: number;    // 2..6
  sidings: number;           // 0..4
  facilities: Record<FacilityId, boolean>;
  buildCost: Money; condition: number;
  platformPolicy: 'auto'|'prefer-1'|'prefer-2'|...;
  inheritance?: boolean;     // stasiun warisan yang diakuisisi
}

interface TrainSet {
  id: string; type: 'KRL_BJ'|'KRL_LOKAL'|'KAJJ';
  cars: number;                 // 4..12 / 6..10
  ageYears: number; techCondition: number; // 0..100
  status: 'delivered'|'idle'|'reserve'|'active'|'maintenance'|'sold';
  depotId?: string; serviceId?: string;
  position?: { blockId: BlockId; offsetM: number; dir: 1|-1 };
  passengers: PassengerLoad;    // agregat per tujuan turun
  onBoardSince?: number;
}
```

### 4.2 State Game (root)

```ts
interface GameState {
  schemaVersion: number; seed: number; rng: RngState;
  meta: { mode: 'sandbox'|'normal'; difficulty: 'easy'|'normal'|'hard'; company: string; };
  sandbox: SandboxOptions;
  time: { totalTick: number; speed: number; paused: boolean; accumulatorGameSec: number };
  network: { nodes: Node[]; segments: Segment[]; switches: Switch[]; blocks: Block[] };
  electrification: { gardu: Gardu[]; segmentsLaa: SegLaa[]; sensors: Sensor[] };
  stations: Station[]; depots: Depot[];
  fleet: TrainSet[];
  services: Service[];
  signaling: { routes: Route[]; routeQueue: RouteRequest[]; degradedAreas: string[] };
  passengers: { queues: StationQueue[]; zoneStats: ZoneStat[]; satisfaction: Record<RegionId, number>; history: ... };
  economy: { cash: Money; debt: Money; loans: Loan[]; ledgerMonth: Ledger; history: MonthlyReport[]; budgetEnvelope: ...; contracts: Contract[]; tariffPolicy: ... };
  events: { active: ActiveEvent[]; history: EventRecord[]; mitigation: Mitigation[] };
  regions: { unlocked: RegionId[]; inheritance: ... };
  construction: { projects: Project[] };
}
```

- Array besar (snapshot posisi kereta, antrean) tidak disimpan di state tersimpan kecuali yang diperlukan untuk melanjutkan simulasi. Lihat aturan serialisasi §11.
- Snapshot ke UI dibentuk oleh `buildSnapshot(state, viewport)` dan hanya memuat data yang berubah + ringkasan agregat.

### 4.3 Tipe Pendukung (ringkas)

Tipe yang dirujuk TD §7 dan `SYSTEM_DEPENDENCIES.md` §7 tetapi belum didefinisikan di §4.1–4.2 (F-22). Semua tinggal di `engine/types.ts`; angka parameter berasal dari `balance.ts`.

```ts
interface Depot { id: string; lat: number; lon: number; kind: 'small'|'large'; slots: number; condition: number; buildCost: Money; }
interface Route { id: RouteId; trainId: TrainId; blocks: BlockId[]; switches: { id: SwitchId; pos: 'normal'|'reverse' }[]; reservedAtTick: number; }
interface RouteRequest { trainId: TrainId; targetStationIdx: number; priority: number; waitSinceTick: number; }
interface StopTime { stationId: string; platformTrack: number; arrTick: number; depTick: number; }
interface Trip { id: TripId; serviceId: ServiceId; trainId: TrainId; direction: 0|1; stopTimes: StopTime[]; status: 'scheduled'|'running'|'done'|'cancelled'; }
interface Service { id: ServiceId; mode: 'KRL'|'KAJJ'; lineName: string; stations: string[]; headwayMin: number; startHour: number; endHour: number; tariffMultiplier: number; trainsetIds: TrainId[]; }
interface Contract { id: ContractId; kind: 'government'|'operator'; regionId: string; requirement: string; monthlyPayment: Money; penalty: Money; startMonth: number; endMonth: number; status: 'offered'|'active'|'fulfilled'|'breached'|'expired'; }
type MitigationType = 'drainageSegment'|'drainageStation'|'slopeReinforce'|'structuralReinforce'|'sensor'|'earlyWarning'|'alternateRoute';
interface Mitigation { id: string; type: MitigationType; targetId: string; builtAtTick: number; }
interface ConstructionProject { id: ProjectId; kind: 'track'|'laa'|'station'|'upgrade'|'demolish'|'upgradeStation'|'upgradeDepot'; targetId: string; startTick: number; endTick: number; cost: Money; status: 'active'|'paused'|'done'; }
interface Gardu { id: string; lat: number; lon: number; active: boolean; radiusM: number; condition: number; }
interface StationQueue { stationId: string; entries: { destStationId: string; count: number; waitSumMin: number }[]; }
interface SpatialSensor { id: string; segmentId: string; installedAtTick: number; }
interface ActiveEvent { id: EventId; type: EventType; targetId: string; startTick: number; endTick: number; regionId: string; magnitude: number; }
interface Ledger { revenue: Record<string, Money>; expense: Record<string, Money>; }
```

- Field boleh disesuaikan saat implementasi selama kontrak `SYSTEM_DEPENDENCIES.md` §7 tetap terpenuhi. Tipe `EventType` mencakup semua kejadian BAL §8.1, termasuk gangguan stasiun.

---

## 5. Protokol Worker

### 5.1 Pesan UI → Worker (`Command`)

| Tipe | Contoh isi | Kapan berlaku |
|---|---|---|
| `setSpeed` | `{ speed: 1|2|4|8|number }` | Tick berikutnya |
| `setPaused` | `{ paused: boolean }` | Segera di antara tick |
| `buildTrack` | `{ type, construction, points[], expectedCost }` | Tick berikutnya (validasi ulang) |
| `buildLaa` | `{ segmentIds[], garduPoints[] }` | Tick berikutnya |
| `buildStation` / `upgradeStation` / `demolish` | objek rencana | Tick berikutnya |
| `buyTrainSet` / `sellTrainSet` / `setComposition` / `assignService` / `sendMaintenance` | — | Tick berikutnya |
| `createService` / `updateService` / `deleteService` | — | Tick berikutnya |
| `setPolicy` | prioritas, persilangan, platform, tarif | Tick berikutnya |
| `takeLoan` / `repayLoan` / `acceptContract` | — | Tick berikutnya |
| `unlockRegion` / `acquireInheritance` / `buildMitigation` | — | Tick berikutnya |
| `loadState` | `{ stateJson, source }` | Mengganti seluruh state |
| `requestSave` | `{ slot }` | Worker mengembalikan blob serialisasi |

Setiap perintah membawa `cmdId`. Worker membalas `commandResult { cmdId, ok, error? }` setelah perintah diterapkan atau ditolak. UI menonaktifkan tombol selama menunggu (maks 2 tick; timeout 500 ms nyata).

### 5.2 Pesan Worker → UI

| Tipe | Isi | Frekuensi |
|---|---|---|
| `snapshot` | Data tampilan: waktu, kas ringkas, posisi kereta (ringkas, hanya yang berubah), status blok/rute, antrean stasiun, event aktif, proyek konstruksi | Setiap 100 ms nyata (10 Hz) saat berjalan; saat dijeda hanya saat ada perubahan |
| `events` | Daftar event domain sejak snapshot terakhir (notifikasi, bencana, konflik rute, dll.) | Bersamaan snapshot |
| `commandResult` | Hasil perintah | Per perintah |
| `saveData` | JSON save (belum terkompresi; checksum dan kompresi dihitung main thread, §9.2) | Atas permintaan |
| `stats` | Metrik debug: tick/detik, waktu tick, jumlah entitas | Opsional, mode debug |

- Snapshot dikirim dengan struktur yang siap digambar; tidak ada objek kelas/Map di dalamnya (hanya data biasa). Transfer menggunakan structured clone; untuk array besar (posisi kereta) gunakan `Float32Array` yang dipindahkan (transferable).
- Interpolasi posisi kereta di main thread: setiap kereta membawa `blockId`, `offsetM`, `speedKmh`, `tickOfSnapshot`. Main thread menghitung posisi tampilan dengan `offset + speed × (waktuGameSekarang − waktuSnapshot)`, dijepit agar tidak melewati blok berikutnya. Saat tick baru datang, posisi di-reset ke nilai otoritatif.
- Worker tidak pernah membaca DOM, localStorage, atau jaringan; semua data peta statis dimuat dari `/data` oleh main thread lalu dikirim ke Worker sebagai objek siap pakai (atau Worker memuatnya lewat `fetch` jika tersedia — pilihan: main thread memuat dan mengirim `init` dengan region data).

### 5.3 Loop Waktu di Worker

```ts
// ideal: setiap 100 ms nyata (atau lebih rapat saat speed tinggi)
onTimer(dtRealMs: number) {
  const dt = Math.min(dtRealMs, 250) / 1000;      // batas 250 ms
  if (state.time.paused) return;
  state.time.accumulatorGameSec += dt * state.time.speed * 60;
  let ticks = 0;
  while (state.time.accumulatorGameSec >= 6 && ticks < 64) {
    engine.tick(state);                           // tepat 6 detik permainan
    state.time.accumulatorGameSec -= 6;
    ticks++;
  }
  // sisa akumulator < 6 detik; tidak ada waktu dibuang kecuali melewati batas 64 tick (pengaman)
}
```

- Timer: `setInterval` 25–50 ms di Worker atau `requestAnimationFrame`-driven ping dari main thread; `dt` diukur dengan `performance.now()`. Saat kecepatan 8×, 80 tick/detik = 1 tick per 12,5 ms; loop memproses beberapa tick per pemanggilan.
- Saat dijeda: `paused = true`; akumulator tidak bertambah; sisa akumulator dipertahankan (tidak dibuang) agar posisi waktu tidak bergeser.
- Saat tab tidak aktif: main thread mengirim `setPaused { paused: true, reason: 'hidden' }` (bila auto-pause aktif); atau bila tidak, `dt` tetap dibatasi 250 ms dan catch-up total maksimum 2 detik nyata (lihat GDD §3.3).
- Perubahan kecepatan hanya mengubah pengali; tick tetap 6 detik.

---

## 6. Mesin Simulasi: Urutan Tick

Satu tick = 6 detik permainan. Urutan tetap (tidak boleh diubah tanpa memperbarui uji determinisme):

1. **Terapkan perintah** yang dijadwalkan untuk tick ini (antrean `commands`). Validasi ulang; bila gagal, tolak dan catat hasil.
2. **Waktu**: `totalTick++`; tentukan jam, hari, apakah pergantian hari/bulan.
3. **Proyek konstruksi** (SYS-03/04/05): kurangi sisa waktu proyek; proyek yang selesai aktivasi segmen/stasiun/LAA; perbarui status `upgrading`.
4. **Jaringan & LAA**: perbarui kondisi rel/LAA (harian), cek gangguan terjadwal.
5. **Persinyalan** (SYS-06): untuk setiap kereta, perbarui posisi di blok (offset += kecepatan × 6 dtk); tangani permintaan rute, reservasi, pelepasan rute, perubahan sinyal. Involved sub-step: gerakan kereta dihitung per blok; bila melewati batas blok, hanya boleh bila rute ke blok berikut sudah aktif (dijamin interlocking).
6. **Stasiun & layanan** (SYS-05/08): kereta yang mencapai titik berhenti stasiun memulai dwell; hitung waktu naik-turun (dari snapshot penumpang tick sebelumnya + antrean saat ini); jadwal/simpangan jadwal dihitung.
7. **Armada** (SYS-07): perawatan selesai, pengiriman tiba, degradasi kondisi teknis (akumulasi per km dan per hari), keputusan penggantian kereta mogok.
8. **Penumpang** (SYS-09): setiap 10 tick (1 menit permainan): bangkitan zona, pilihan rute (cache), pemindahan antrean→kereta, kepuasan, statistik jam. Di setiap tick: hanya akumulasi naik-turun saat dwell (dihitung saat penumpang naik/turun oleh SYS-08 memakai antrean yang ada).
9. **Gangguan & bencana** (SYS-11): undian kejadian per tick (PRNG), mulai/akhiri kejadian, terapkan dampak (penutupan segmen, LAA mati, kereta mogok, lonjakan permintaan).
10. **Ekonomi** (SYS-10): catat pendapatan tiket/subsidi/iklan/sewa per tick ke buku besar berjalan; biaya kejadian; bila penutupan bulan: jumlahkan, bunga, laporan, evaluasi krisis/bangkrut, pembayaran subsidi.
11. **Ekspansi & kontrak** (SYS-12): penjadwalan tawaran kontrak, akuisisi warisan (instan pada tick).
12. **Autosave & statistik**: harian (2 hari), penutupan bulan; bangun snapshot bila sudah waktunya (dikirim oleh worker, bukan bagian dari state).

**Aturan penting:**
- Setiap subsistem hanya menulis ke bagian state miliknya atau melalui fungsi domain (mis. SYS-09 mengubah `queues`, SYS-08 memanggil `boardAlight()` untuk mengurangi antrean).
- Tidak ada alokasi besar per tick (hindari GC): gunakan array yang dipakai ulang untuk snapshot dan hasil antara.
- Semua keputusan acak lewat `rng.next()`; state PRNG (mis. mulberry32/PCG32 64-bit dengan dua word) disimpan di `state.rng`. Seed disimpan di `state.seed`.
- Satu-satunya sumber waktu adalah `totalTick`. Tidak ada `Date.now()` di engine.

---

## 7. Implementasi Sub-sistem Kunci

### 7.1 Jaringan Rel (SYS-03)

- **Graf**: adjacency list `Map<NodeId, EdgeRef[]>`; node memiliki tipe (`station`, `junction`, `buffer`, `signal`, `geometry`).
- **Operasi graf**: `addSegment` (membuat node baru bila perlu, menggabungkan bila menempel), `splitSegmentAt`, `connectToStation`, `removeSegment` (hapus node yatim, jaga validitas graf), `findComponents` (validasi konektivitas).
- **Snapping** di UI dilakukan di modul geometri bersama (`network/geometry.ts`) yang juga dipakai engine untuk validasi ulang. Fungsi: `snapPoint(world, cursor, snapshot)` mengembalikan kandidat snap (node/segmen/kelurusan) dalam radius 120 m (dalam meter proyeksi ekuirektangular lokal).
- **Validasi** (fungsi murni `validateTrackPlan(state, plan) -> ValidationResult`): daftar aturan GDD §7.6; dipakai di UI (pratinjau) dan engine (sah). Kode alasan error berupa enum (`CURVE_TOO_TIGHT`, `GRADE_TOO_STEEP`, ...) agar mudah ditampilkan.
- **Biaya**: `computeTrackCost(plan, difficulty) -> { total, breakdown, durationDays }` — murni, diuji unit. Durasi = `panjangKm / 4 × faktorWaktuJenis × faktorMedan × faktorKesulitan` (BAL §3.1; GDD §7.3).
- **Batas kecepatan**: `speedLimitKmh` = min(kelas jalur 100 km/jam, batas radius: R ≥ 500 m → 120; 300 ≤ R < 500 → 100; 150 ≤ R < 300 → 60 km/jam, batas rangkaian) (GDD §7.6) [PROPOSED].
- **Konstruksi**: proyek menyimpan `remainingTicks`; selesai di tick tertentu. Selama `constructing`, segmen ada di graf tetapi `usable=false` untuk perencanaan rute.

### 7.2 Elektrifikasi LAA (SYS-04)

- `SegLaa` per segmen rel: `{ segmentId, active, garduId, condition, buildCost }` (satu segmen direlektrifikasi penuh atau belum).
- Gardu: `{ id, lat, lon, active, radiusM=12000, condition }`. Validasi: setiap `SegLaa.active` harus terjangkau gardu aktif melalui lintasan graf ≤ 12 km; dihitung dengan BFS tertimbang pada graf rel.
- `validateServiceElectrification(service)`: menelusuri semua segmen layanan (termasuk jalur siding yang dipakai) dan mengembalikan daftar segmen tanpa LAA.
- Gangguan: kejadian per segmen; status `powerOut` per segmen dengan timer tick; SYS-06 menolak reservasi rute KRL yang melewati segmen `powerOut`; KRL yang belum masuk berhenti di blok/stasiun sebelumnya. KRL yang sudah berada di segmen `powerOut` berhenti di tempat (kecepatan 0) dan menunggu sampai daya pulih; blok tetap dimiliki rutenya sehingga kereta di belakang tertahan (sama dengan GDD §8.6).

### 7.3 Stasiun (SYS-05)

- `platformTracks` 2..6; setiap platform track adalah node tersendiri (`station:st-12:p1`) yang terhubung ke jalur utama melalui wesel dalam blok stasiun. Rute SYS-06 memilih platform track sesuai kebijakan.
- Kapasitas: `capacityPaxPerHour = platformTracks * 4000 * (facilities.automatedGate ? 1.05 : 1)`; `queueCapacity = platformTracks * 1000 * (facilities.platformUpgrade ? 1.5 : 1)`.
- Dwell dihitung saat kereta berhenti: `dwellSec = base(mode) + 10 * ceil(boardingTotal / 500)`, dikurangi 15% bila gerbang otomatis; dihitung dalam waktu permainan. Kapasitas lintas = `platformTracks * 3600 / (dwellSec + entryExitSec)`, dengan `entryExitSec` 60–120 detik (default 90) (GDD §9.4).
- Antrean: `StationQueue { stationId, entries: { destStationId, count, waitSumMin, ... }[] }` dan antrean peron (total) untuk kapasitas.

### 7.4 Persinyalan dan Interlocking (SYS-06)

- **Pembentukan blok** saat segmen selesai: jalur terbuka dipecah setiap 800 m (600 m kawasan padat, 1.200 m luar kota); satu blok arah per lajur; untuk single track satu blok bersama untuk dua arah. Blok menyimpan `ownerRouteId | null`, `trainId | null`.
- **Struktur rute**: sebagian rute lengkap dari sinyal awal ke sinyal tujuan melalui daftar blok dan daftar wesel. `Route { id, trainId, blocks: BlockId[], switches: {id, pos}[], reservedAtTick }`.
- **Interlocking**: fungsi `canReserve(state, request) -> { ok, conflicts[] }` memeriksa (a) semua blok tidak dimiliki rute lain dan tidak terisi, (b) semua wesel tidak dikunci rute lain, (c) jalur platform tujuan bebas, (d) tidak melanggar kebijakan single track / mode degradasi. Reservasi menulis `ownerRouteId` dan kunci wesel.
- **Sinyal**: aspek adalah fungsi murni dari status blok dan rute (B1 = blok yang dilindungi sinyal; B2 = blok berikutnya sesudah B1). **Merah**: B1 terisi, dimiliki rute lain, atau tidak termasuk rute kereta ini. **Kuning**: B1 tersedia untuk rute kereta ini, tetapi B2 tidak tersedia. **Hijau**: B1 dan B2 tersedia untuk rute kereta ini (GDD §10.3). Sinyal bukan state terpisah (kecuali mode degradasi).
- **Manajer rute otomatis**: setiap tick, untuk setiap kereta yang membutuhkan rute (mendekati sinyal permintaan), buat `RouteRequest { trainId, targetServiceStationIdx, priority, waitSinceTick }`, urutkan deterministik, coba reservasi berurutan. Rute dilepas per blok saat ekor kereta melewati blok (posisi ekor = `offsetM − trainLengthM`).
- **Anti-deadlock**: batas reservasi hanya sampai blok keluar stasiun tujuan (bukan lintasan penuh); deteksi siklus tunggu dengan penanda `waitingForBlock`; bila siklus, batalkan permintaan dengan prioritas terendah dan catat event.
- **Mode degradasi**: area (kumpulan blok) ditandai; heading dibatasi 10 menit; kecepatan 40 km/jam; hanya satu kereta aktif di area ( lainnya menunggu di batas area).
- **Kurva kecepatan**: kereta mengerem dengan perlambatan 0,8 m/s² (KRL) / 0,6 m/s² (KAJJ) [PROPOSED] menuju titik berhenti sinyal merah/kuning; kecepatan izin = min(batas segmen, batas rangkaian, batas kurva sinyal).
- **Invarian keselamatan** diuji dengan properti: setelah N tick acak, tidak ada dua kereta menempati blok yang sama; tidak ada dua rute aktif yang berbagi blok/wesel.

### 7.5 Layanan, Jadwal, dan Gerak Kereta (SYS-08, SYS-04, SYS-06)

- **Jadwal**: dibuat saat layanan dibuat/diubah: kereta berangkat dari stasiun awal tiap `headway` dalam jam operasi; waktu tempuh antarsegmen = panjang / kecepatan izin + dwell stasiun. Disimpan sebagai `ServiceSchedule { departures: { tripId, trainIndex, plannedStartTick }[] }` — bukan per kereta individual (kereta ditugaskan ke trip).
- **Trip**: `{ id, serviceId, dir, plannedDepartTick, trainId | null, stops: { stationId, arriveTick, departTick, actualArrive?, actualDepart? }[] }`. Simpangan jadwal = `actualDepartTick − plannedDepartTick`.
- **Kereta aktif**: saat trip dimulai dan rangkaian tersedia di stasiun awal (atau dari depo lewat rel sebelum jam operasi), rangkaian berangkat.
- **KAJJ dimalamkan**: tidak ada layanan di luar jam operasi; rangkaian kembali ke depo (perjalanan kosong) atau disimpan di siding.

### 7.6 Armada (SYS-07)

- Statistik rangkaian dihitung dari tabel `TRAIN_TYPES` di `balance.ts` (GDD §11.2): kapasitas, kecepatan, harga per kereta, perawatan, energi, reliability, umur, kenyamanan.
- `techCondition` turun berkelanjutan: per km tempuh (akumulasi `kmSinceMaint`) dan per hari (perubahan harian pada pergantian hari). Perawatan di depo: 2 hari, menambah +25; tidak ada biaya tambahan karena sudah tercakup tarif perawatan bulanan (BAL §5.3). Validasi `totalTrainsets ≤ totalDepotSlots`; pembelian ditolak bila slot kurang (GDD §11.1).
- `reliabilityEffective = base * (0.5 + 0.5 * techCondition/100)`; laju mogok per 1.000 km tempuh = `(100 - reliabilityEffective) * 0.005` (BALANCING §8.1).
- Pasar armada: `KRL_BJ` stok maksimum 40 per game (counter di state). Pengiriman: `deliveryTicks = 0` untuk KRL-BJ; 3 hari untuk Lokal/KAJJ.

### 7.7 Penumpang (SYS-09)

- Data statis wilayah: `zones` (array) dengan `id, lat, lon, population, jobs, schools, retail, densityClass, regionId`. Untuk Jakarta Raya ≤ 1.200 zona.
- **Cache rute**: untuk setiap pasangan stasiun (i,j) yang punya permintaan, simpan `RouteChoice { path: legs[], generalizedCost }`; hitung ulang bila ada perubahan jaringan/layanan/headway/tarif (invalidasi versi `networkVersion`).
- **Bangkitan** per menit permainan: jumlah perjalanan zona → stasiun asal (pilih stasiun akses dengan biaya umum terkecil) dan tujuan. Implementasi: untuk setiap zona asal, distribusikan `trips(zona, jam)` ke tujuan potensial berbobot (top-K tujuan per zona, mis. 20, agar O(zona×K)).
- **Antrean**: `Map<stationId, Map<destStationId, number>>` + `avgWaitMin` (agregat). Satu entri per stasiun tujuan (GDD §13.1); penumpang pindah masuk antrean stasiun pindah dengan tujuan akhir (maks 1 pindah).
- **Kalender**: akhir pekan = hari dengan `hari mod 7 ∈ {6, 0}` (Hari 6, 7, 13, 14, 20, 21, 27, 28 setiap bulan; Hari 29–30 hari kerja); musim hujan = bulan ≥ 11 atau bulan ≤ 3 (GDD §14.1). Naik/turun saat dwell: `board = min(trainCapacity − onboard, queue[dest for this train's remaining stops])`. Penumpang yang naik menuju stasiun yang dilalui kereta; pemilihan tujuan di antrean tidak individual.
- **Kapasitas kereta**: `capacity = f(type, cars) * loadFactorLimit(1.0)`; penumpang berdiri dihitung dalam kapasitas (KRL 1.000 untuk 8 kereta sudah termasuk berdiri).
- **Kepuasan**: dihitung per wilayah setiap jam dari agregat (rumus BALANCING §6.4); disimpan `satisfaction[regionId]`.

### 7.8 Ekonomi (SYS-10)

- `Ledger` berjalan: `{ revenue: { ticket, subsidy, ads, rent, contract }, expense: { trainMaint, trackMaint, laaMaint, stationMaint, depotMaint, wages, energy, stationOps, admin, events } }` dalam rupiah.
- Setiap tick: transaksi dicatat langsung di ledger (integer rupiah; pembulatan di akhir bulan untuk tampilan).
- Penutupan bulan dijalankan sekali saat `totalTick % 432.000 == 0` dan `totalTick > 0` (00:00 Hari 1 bulan berikutnya; GDD §3.4): administrasi variabel = 2% × pendapatan kotor; bunga = debt × rate/12; laba = pendapatan − pengeluaran; laporan disimpan di `history` (maks 120; lebih lama diringkas per tahun); evaluasi krisis/bangkrut; subsidi dihitung dari total penumpang bulan itu × tarif subsidi × pengali kinerja.
- **Aset bersih** = kas + nilai buku aset (rel, LAA, stasiun, depo, rangkaian) − utang. Batas utang = persentase × aset bersih (BALANCING §9), minimal Rp5 T.

### 7.9 Bencana (SYS-11)

- Undian per tick dengan peluang `lajuBulanan × (6 / 2.592.000) × pengali`; laju disesuaikan musim dan profil risiko wilayah (tabel di BALANCING §8.1).
- Kejadian aktif menyimpan `type, regionId, segmentIds/stationIds, startTick, endTick, phase`. Efek diterapkan dengan menandai segmen `closed` / `speedLimit` / `powerOut` / `stasiun tergenang`, dan mengubah laju permintaan untuk lonjakan.
- Mitigasi menurunkan peluang/durasi/biaya sesuai tabel BALANCING §8.3; dihitung saat kejadian dibuat.

### 7.10 Ekspansi Wilayah (SYS-12)

- `unlockRegion(regionId)` memeriksa kas dan harga izin; mengurangi kas; menambah `regions.unlocked`; memicu main thread memuat data wilayah (GeoJSON/PMTiles) lewat pesan `regionLoaded` (data zona dikirim ke Worker).
- Stasiun warisan didefinisikan di data wilayah (`inheritanceStations`); belum ada di `state.stations` sampai diakuisisi.

### 7.11 Save/Load (SYS-13)

- Serialisasi: `serialize(state) -> SaveData` (objek JSON, versi skema, checksum dihitung main thread dengan `crypto.subtle.digest('SHA-256')`; bila `crypto.subtle` tidak tersedia, checksum fallback FNV-1a 64-bit [PROPOSED]).
- Deserialisasi: `deserialize(json) -> { ok, state | errors }` di engine: cek `schemaVersion` → migrasi berurutan (`migrations[v]`) → validasi invariant (`validateState`) → bangun kembali indeks/Map yang tidak disimpan.
- **Yang tidak disimpan** (dibangun ulang saat load): cache rute penumpang, adjacency list (dibangun dari segmen), aspek sinyal turunan, snapshot tampilan. Semua data yang mempengaruhi hasil simulasi **disimpan** (termasuk state PRNG dan timer).
- Save size check: target ≤ 3 MB gzip; gunakan array datar untuk grid/segmen.

---

## 8. Rendering: MapLibre GL JS + Three.js

### 8.1 Peta Dasar (MapLibre)

- Style MapLibre kustom `flat-white-green` memuat source vektor dari aset statis:
  - `land`, `water`, `green`, `urban`, `roads` (kelas: motorway/trunk/primary/secondary/local), `admin` (provinsi/kota), `rail_existing` (referensi).
- Data disiapkan saat build oleh skrip Node (sumber, lisensi, dan metadata: §12.1): unduh ekstrak Geofabrik Indonesia (atau per pulau), saring fitur, sederhanakan geometri (Douglas-Peucker, toleransi ±20–50 m), proyeksi ke Web Mercator (bawaan MVT/PMTiles), tulis PMTiles per wilayah atau GeoJSON.
- Ukuran target: PMTiles seluruh Indonesia ≤ 25 MB; Jakarta Raya ≤ 5 MB; muat pertama (Jakarta) ≤ 2,5 MB (hanya zoom yang dibutuhkan dimuat lewat range request oleh protokol PMTiles).
- Layer dinamis dari state engine (rel pemain, stasiun, LAA, wilayah) memakai GeoJSON source yang diperbarui saat snapshot berubah (diff sederhana: hanya bila `networkVersion`/`stationVersion` berubah).
  - Rel single: layer `line` biru muda; double: dua garis offset (atau satu garis tebal dengan garis putih di tengah); LAA: garis putus-putus kuning di atasnya; segmen konstruksi: garis putus-putus abu.
  - Stasiun: `symbol` layer dengan ikon SVG khusus (ukuran tetap di layar); kepadatan ditampilkan sebagai warna cincin.
  - Area terdampak (banjir/longsor): layer polygon/line merah transparan.
- Klik objek: `map.on('click', ...)` + `queryRenderedFeatures` untuk layer vektor; untuk kereta (Three.js) pakai picking sendiri (§8.4).

### 8.2 Kamera

- MapLibre adalah pemilik state kamera: `center`, `zoom`, `bearing` (rotate), `pitch` (tilt 0–60°).
- Kontrol: `NavigationControl` plus tombol kustom rotate/tilt/reset; `dragRotate`, `touchPitch` (desktop tidak dipakai); `maxPitch: 60`, `minZoom: 4`, `maxZoom: 19`.
- `maxBounds` Indonesia; kamera awal: `center [106.85, -6.25]`, zoom 11, pitch 0, bearing 0.

### 8.3 Three.js sebagai Custom Layer [WAJIB]

- MapLibre `CustomLayerInterface` dengan `id: 'three-trains'`, `type: 'custom'`, `renderingMode: '3d'`:
  - `onAdd(map, gl)`: buat `THREE.WebGLRenderer({ canvas: map.getCanvas(), context: gl, antialias: true, ... })` dan scene.
  - `render(gl, matrix)`: ikuti pola resmi MapLibre "Add a 3D model with three.js". Kamera Three.js memakai matriks identitas (`matrixAutoUpdate = false`, tanpa mengatur `matrixWorldInverse`). Matriks proyeksi dihitung dengan `const m = new THREE.Matrix4().fromArray(matrix); const l = new THREE.Matrix4().makeRotationX(-Math.PI / 2).multiply(new THREE.Matrix4().makeScale(1, 1, -1)); camera.projectionMatrix = m.multiply(l);` lalu render scene. Model ditempatkan dengan `MercatorCoordinate.fromLngLat(lngLat, altitudeMeters)`: `translateX/Y/Z` dari koordinat Mercator kereta, `rotateX = Math.PI/2`, dan `scale = mercatorCoordinate.meterInMercatorCoordinateUnits()` (ukuran model dalam meter). Posisi instance diperbarui lewat `instanceMatrix.needsUpdate = true` saat posisi kereta berubah.
  - Model kereta: `InstancedMesh` per jenis (3 draw call) dengan balok low-poly (badan, kepala, jendela sebagai warna vertex). Kapasitas instance 512; hanya kereta di viewport yang diisi.
  - Stasiun 3D: instanced box/atap sederhana (opsional, kualitas Sedang/Tinggi).
  - Posisi kereta: konversi `(lat, lon)` → `MercatorCoordinate` → koordinat meter lokal untuk scene; gunakan ketinggian kecil (mis. 2 m) agar tampak di atas peta.
- **Sinkronisasi kamera**: karena custom layer menerima `matrix` MapLibre setiap frame, tidak ada drift kamera. Tidak ada kamera terpisah.
- **LOD dan batas**: saat pitch < 10° (2D), tiga-layer tidak merender kereta 3D (kereta tampil sebagai layer symbol/rect 2D MapLibre). Saat pitch ≥ 10°, layer 2D kereta disembunyikan dan Three.js aktif (histeresis 5°/10° untuk mencegah kedip).
- **Fallback**: bila `WebGL2` tidak tersedia atau pembuatan custom layer gagal (mis. batas konteks), aplikasi tetap berjalan dalam mode 3D-off; tombol tilt dinonaktifkan dan kereta tampil 2D. Tidak ada crash.

### 8.4 Picking dan Interaksi 3D

- Klik/tap di mode 3D: proyeksikan posisi kereta (lat/lon) ke piksel layar dengan `map.project(lngLat)`, lalu pilih kereta terdekat dalam radius 12 px. Raycast Three.js tidak dipakai. Klik kereta membuka panel detail kereta; klik stasiun membuka Station Management.
- Saat menggambar rel, snapping dihitung dalam koordinat geografis (bukan 3D); preview mengikuti kamera apa pun.
- Kursor/hover: highlight kereta terdekat dalam radius 12 px.

### 8.5 Performa Tampilan

| Pengaturan | Rendah | Sedang | Tinggi |
|---|---|---|---|
| Kereta 3D | 1 instanced mesh sederhana, tanpa bayangan | + bayangan arah | + bayangan penuh |
| Bayangan | nonaktif | 1 directional light | 1 directional light, PCF |
| Kereta 2D fallback | aktif terus saat pitch rendah | saat pitch rendah | saat pitch rendah |
| Partikel cuaca | nonaktif | nonaktif | ringan (hujan saat banjir) |
| devicePixelRatio maksimum | 1 | 1,5 | 2 |
| Jumlah kereta 3D dirender | hanya di viewport | viewport | viewport |

- Render loop: MapLibre memanggil custom layer `render` hanya saat frame digambar; Three.js tidak memiliki loop `requestAnimationFrame` sendiri.
- Gunakan `map.triggerRepaint()` dari main thread saat snapshot baru tiba dan saat animasi interpolasi kereta (jika ada kereta bergerak di viewport), bukan render terus-menerus saat dijeda.

---

## 9. Penyimpanan (IndexedDB)

### 9.1 Skema Database

Nama database: `nusantara-transit`, versi 1.

| Object store | Key | Isi |
|---|---|---|
| `saves` | `slot` (string) | `{ slot, kind: 'manual'|'auto'|'quick', name, createdAt, updatedAt, gameDate, mode, difficulty, playTimeSec, schemaVersion, checksum, sizeBytes, blob: Blob (gzip JSON) }` |
| `settings` | `key` | preferensi UI: kualitas grafis, kecepatan maksimum default, auto-pause, auto-resume, kontrol, bahasa, volume |
| `meta` | `key` | `lastSlot`, `sessionActive`, `installedVersion` |

- Slot: `auto-1`, `auto-2`, `auto-3`, `slot-1`..`slot-6`, `quick`. Rotasi autosave: `auto-3 ← auto-2 ← auto-1 ← baru` dalam satu transaksi.
- Aturan batas penyimpanan (F-27, N-06):
  - **IndexedDB (wajib untuk state):** save game (`saves`: manual, autosave, quick), preferensi UI utama (`settings`), metadata (`meta`). State simulasi dan seluruh data save hanya ada di IndexedDB.
  - **`localStorage` (boleh, ukuran kecil):** penanda sesi `sessionActive`; fallback preferensi UI non-kritis bila IndexedDB gagal atau tidak tersedia (kualitas grafis, kecepatan maksimum default, auto-pause, auto-resume, kontrol, bahasa, volume) dengan kunci `nt.uiPrefsFallback`, ukuran ≤ 4 KB.
  - **Dilarang di `localStorage`:** state simulasi, save game, antrean/statistik, data peta, data besar (> 4 KB), dan data sensitif/kredensial. v1.0 tidak menyimpan data sensitif (tanpa token, kunci API, atau telemetri).

### 9.2 Alur Simpan

1. UI meminta Worker `requestSave { slot }` pada batas tick (Worker menjeda tick selama serialisasi < 50 ms).
2. Worker → `saveData { json, schemaVersion }` (tanpa checksum); main thread menghitung checksum SHA-256 dari JSON tak terkompresi (`crypto.subtle.digest`, fallback FNV-1a), mengompres dengan `CompressionStream('gzip')` (fallback: simpan JSON tanpa kompresi), lalu menulis ke `saves` dalam transaksi `readwrite`. Dengan begitu main thread adalah satu-satunya pemilik penulisan save, checksum, dan kompresi (SYS-13, GDD §16.3).
3. Setelah transaksi selesai, main thread membaca metadata untuk konfirmasi; UI menampilkan "Tersimpan".

### 9.3 Alur Muat, Validasi, Pemulihan

1. Baca record → dekompresi (`DecompressionStream('gzip')`) → parse JSON.
2. Cek `schemaVersion`: lebih baru → tolak; lebih lama → jalankan migrasi berurutan di engine.
3. Hitung ulang checksum dari JSON → bandingkan dengan `record.checksum`.
4. `deserialize` menjalankan `validateState` (daftar invariant ada di `SYSTEM_DEPENDENCIES.md` §5).
5. Gagal di langkah mana pun → tawarkan pemulihan: `auto-1`, `auto-2`, `auto-3` (yang valid) atau impor berkas. Record rusak tidak dihapus otomatis.
6. Sukses → main thread memuat data wilayah yang diperlukan (bila belum), mengirim `init/loadState` ke Worker, lalu pindah ke Map View.

### 9.4 Ekspor/Impor

- Ekspor: unduh `<nama>-<tanggal>.ntsave.json` berisi `{ format: 'nusantara-transit-save', schemaVersion, checksum, data }`.
- Impor: validasi format, versi, checksum, lalu simpan ke slot kosong (pilihan pemain) sebelum dimuat.

---

## 10. Kinerja dan Anggaran Memori

### 10.1 Target (Komputer Acuan Kelas Rendah)

Spesifikasi acuan: CPU 4 inti 2,0 GHz (2018+), RAM 8 GB, GPU terintegrasi, browser Chrome/Edge terbaru, 1366×768.

| Metrik | Target | Ambang gagal |
|---|---|---|
| Tick engine (200 rangkaian, 300 segmen, 1.200 zona) | Rata-rata ≤ 2,5 ms (tick dasar ≤ 2 ms; tick penumpang ≤ 5 ms per menit permainan); p95 ≤ 8 ms | p95 > 8 ms atau rata-rata > 2,5 ms |
| Tick pada 8× (80 tick/dtk) | pemakaian CPU Worker < 35% satu inti | > 60% |
| FPS tampilan (tilt, 200 kereta) | 30 fps minimum | < 25 fps 5 detik berturut-turut |
| Snapshot message | ≤ 60 KB; ≤ 10 ms serialisasi | > 150 KB |
| Muat awal aplikasi + peta Jakarta | ≤ 5 detik (broadband 10 Mbps) | > 10 detik |
| Memori tab | ≤ 500 MB | > 800 MB |
| Ukuran save (jaringan dewasa) | ≤ 3 MB gzip | > 8 MB |
| Tick penumpang (1 dari 10 tick; 1 menit permainan) | ≤ 5 ms | > 10 ms |

- Definisi pengukuran: dari 10 tick per menit permainan, 9 tick adalah tick dasar (≤ 2 ms) dan 1 tick adalah tick penumpang (≤ 5 ms). Rata-rata tertimbang = 0,9 × 2 + 0,1 × 5 = 2,3 ms ≤ 2,5 ms. Batas rata-rata ≤ 2,5 ms, p95 ≤ 8 ms, dan ambang gagal tick penumpang > 10 ms diukur pada skenario acuan yang sama (200 rangkaian, 300 segmen, 1.200 zona). Angka-angka ini tidak saling bertentangan.

### 10.2 Teknik Penghematan

- **Engine**: struktur data array datar + indeks; hindari objek per penumpang; cache rute; simulasi penumpang 1 Hz permainan; event undian per tick tanpa alokasi.
- **Komunikasi**: snapshot delta/ringkas; `Float32Array` transferable untuk posisi kereta; kirim 10 Hz, bukan per frame.
- **Render**: MapLibre menangani peta; Three.js hanya `InstancedMesh` 3 draw call; hanya kereta yang terlihat; tanpa shadow map di kualitas Rendah; `devicePixelRatio` dibatasi.
- **Data**: PMTiles/GeoJSON disederhanakan; wilayah dimuat sesuai kebutuhan; `URL.revokeObjectURL` setelah impor; blob save di IndexedDB tidak disimpan di memori.
- **Startup**: code splitting React panel (lazy) dan Three.js (dimuat saat pertama kali 3D aktif).

---

## 11. Pengujian dan Kualitas

| Level | Alat | Cakupan | Kapan |
|---|---|---|---|
| Unit | Vitest | Semua fungsi murni: waktu, biaya, validasi rel, LAA, kapasitas stasiun, rute/interlocking, ekonomi bulanan, save | Setiap fase, CI |
| Properti/determinisme | Vitest + fast-check (opsional) | Invarian keselamatan sinyal; hasil sama untuk seed sama (replay 10.000 tick) | Phase 3, 4, 6 |
| Skenario ekonomi | Vitest (skrip bot) | Skenario §7.4 BALANCING; simulasi 30 tahun (dijalankan cepat pada 1× tick loop tanpa render) | Phase 5, 6 |
| Beban | Vitest bench / skrip | 200 rangkaian, 1.200 zona, 300 segmen; ukur waktu tick | Phase 4, 6 |
| Integrasi Worker | Vitest (browser mode) / Playwright | Perintah → snapshot → load state | Phase 4+ |
| E2E UI | Playwright (wajib sebelum rilis v1.0) | Alur: New Game → gambar rel → stasiun → LAA → beli kereta → layanan → simpan/muat | Phase 7 |
| Regresi visual | Manual + screenshot terpilih | Peta, gaya datar, ikon stasiun, 3D saat tilt | Phase 1, 4 |

- Semua uji engine berjalan **tanpa browser** (Node), karena engine murni.
- Kriteria kualitas: TypeScript strict tanpa `any` yang tidak beralasan; ESLint + Prettier; batas modul ditegakkan; tidak ada `console.log` di rilis; error boundary React untuk panel.

---

## 12. Build, Data Peta, dan Deployment

### 12.1 Skrip Build Data (Node, waktu build — bukan runtime)

Sumber data (Q-05; tabel lengkap dan aturan pakai di GDD §2.1):

| Data | Sumber | Format asli | Lisensi |
|---|---|---|---|
| Peta dasar | OpenStreetMap (ekstrak Geofabrik) | PBF | ODbL 1.0 |
| Populasi | GHS-POP R2023A (`GHS_POP_GLOBE_R2023A`), EC JRC, epoch 2020 | GeoTIFF (100 m Mollweide atau 3 detik busur WGS84) | CC BY 4.0 |
| Elevasi | Copernicus DEM GLO-30 Public (ESA/Copernicus); cadangan SRTM 1 arc-second/NASADEM (NASA/USGS) | GeoTIFF | Lisensi Copernicus DEM GLO-30 Public (notis © DLR/Airbus); SRTM: NASA CC0 |

Langkah build:

1. `npm run data:prepare` (nama skrip usulan) mengunduh ekstrak OSM (Geofabrik), GHS-POP R2023A epoch 2020, dan tile Copernicus DEM GLO-30 Public untuk wilayah target. Bila tile GLO-30 Public tidak tersedia, pakai cadangan SRTM/NASADEM. Lisensi dan ketersediaan dicek di langkah ini.
2. Saring fitur OSM: jalan, rel referensi, perairan, lahan hijau, permukiman, batas administrasi, titik nama tempat.
3. Sederhanakan geometri; bangun PMTiles per wilayah.
4. Zona grid 500 m: populasi = jumlah nilai sel GHS-POP yang beririsan dengan zona; bobot perkotaan/pekerjaan/sekolah/ritel dari data OSM (POI, bangunan) + tabel gameplay `GAME_BALANCING.md` §6.1. Elevasi titik zona dan titik sampel segmen (setiap ±200 m) dari DEM; kelas medan (datar/perbukitan/pegunungan/rawa) diturunkan dari elevasi sampel dengan ambang [PROPOSED] yang dicatat di `GAME_BALANCING.md` §12 saat Phase 1.
5. Keluaran per wilayah: `public/data/regions/<id>/base.pmtiles`, `zones.json`, `inheritance.json`, `terrain.json`, `meta.json`, `sources.json`.
6. `sources.json` (wajib, satu per wilayah) mencatat tiap sumber: `id`, `nama`, `versi`, `url`, `lisensi`, `teksAtribusi`, `cakupan`, `formatAsli`, `perubahan`, `tanggalUnduh`. Sumber tanpa lisensi jelas ditolak oleh skrip build.
7. Verifikasi: jumlah fitur, ukuran berkas, atribusi OSM/DEM/GHS-POP tampil di peta dan menu Kredit.

- Atribusi wajib: "© OpenStreetMap contributors" + tautan lisensi (ODbL); sitasi GHS-POP: Schiavina M., Freire S., Carioli A., MacManus K. (2023), GHS-POP R2023A, European Commission JRC, DOI 10.2905/2FF68A52-5B5B-4A22-8F40-C41DA8332CFE, sebutkan perubahan (agregasi ke zona); notis Copernicus DEM: "© DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved" (tambah "produced using Copernicus WorldDEM-30 …" bila diubah); SRTM: "NASA/USGS SRTM".
- Format data: terstruktur, modular per wilayah, dapat diperbarui (Q-06). Versi data per wilayah dicatat di `meta.json` (`dataVersion`) dan dicocokkan dengan `schemaVersion` save.
- Data mentah tidak masuk repositori bila terlalu besar; simpan hash/versi sumber di `sources.json`.

### 12.2 Build Aplikasi

- Vite: `build` menghasilkan aset statis (`dist/`). Worker dibundel terpisah (`new Worker(new URL('./worker/sim.worker.ts', import.meta.url), { type: 'module' })`).
- Target browser (Q-15): Chrome ≥ 110 dan Edge ≥ 110 (versi modern; dua versi stabil terakhir). Firefox dan Safari bukan target resmi v1.0. WebGL2 wajib untuk mode 3D; perangkat lemah atau tanpa WebGL2 memakai fallback 2D otomatis. Tanpa dukungan IE/legacy.
- Deployment v1.0 [PROPOSED]: hosting statis (CDN/objek storage) melayani `dist/` + `/data`; tidak ada server dinamis.
- PWA/offline [FUTURE/OPSIONAL]: service worker menyimpan aset setelah kunjungan pertama.

---

## 13. Risiko Teknis dan Mitigasi

| # | Risiko | Kemungkinan | Dampak | Mitigasi |
|---|---|---|---|---|
| T-01 | Sinkronisasi kamera Three.js custom layer meleset | Sedang | Tinggi | Uji awal Phase 1 dengan prototipe spike (diizinkan setelah Phase 0 ditutup); ikuti pola `CustomLayerInterface`; fallback 2D |
| T-02 | Tick melambat pada 8× dengan banyak kereta | Sedang | Tinggi | Profiling per tick; array datar; batas 64 tick/pemanggilan; target rata-rata ≤ 2,5 ms (TD §10.1); uji beban mulai Phase 4 |
| T-03 | Data OSM Indonesia terlalu besar untuk jaringan lambat | Tinggi | Sedang | PMTiles per wilayah, zoom terbatas, simplifikasi, lazy load, ukuran awal ≤ 5 MB |
| T-04 | Konflik rute/deadlock pada persinyalan | Sedang | Tinggi | Invarian formal, uji properti, reservasi terbatas, deteksi siklus, mode degradasi |
| T-05 | Save membesar/rusak setelah versi baru | Sedang | Sedang | `schemaVersion` + migrasi berurutan; checksum; 3 autosave; ekspor |
| T-06 | Determinisme pecah karena iterasi Map tidak stabil atau RNG bocor | Sedang | Tinggi | Larangan `Math.random()`/`Date.now()`; urutkan iterasi; uji replay |
| T-07 | Kompleksitas layanan/penumpang melebihi waktu | Sedang | Tinggi | Batas zona; cache rute; scope P0/P1; tunda fitur FUTURE |
| T-08 | Batas perangkat: RAM 8 GB, GPU terintegrasi | Tinggi | Sedang | Kualitas Rendah default di perangkat lemah; deteksi `hardwareConcurrency`, `deviceMemory`, renderer GPU |
| T-09 | Picking 3D tidak akurat saat tilt | Sedang | Rendah | Picking lewat `map.project(lat, lon)` + radius 12 px; kalau gagal, klik lewat ikon stasiun 2D |
| T-10 | Kepatuhan lisensi data | Rendah | Sedang | Atribusi terlihat (peta + menu Kredit), `sources.json` per wilayah mencatat lisensi tiap sumber, data turunan disimpan, tidak memakai tile server publik |

---

## 14. Keputusan Teknis (ADR Ringkas)

| ID | Keputusan | Alasan | Konsekuensi |
|---|---|---|---|
| ADR-01 | Engine TypeScript murni di Web Worker | Pemisahan simulasi–tampilan, determinisme, UI tetap responsif | Perlu protokol pesan dan serialisasi; tidak bisa akses DOM langsung |
| ADR-02 | MapLibre sebagai peta dasar | Tilt/rotate, vektor ringan, custom layer | Gaya harus dibuat kustom; data harus disiapkan saat build |
| ADR-03 | Three.js custom layer, bukan overlay canvas terpisah | Kamera otomatis sinkron lewat `matrix` MapLibre | Picking dan event harus ditangani manual |
| ADR-04 | IndexedDB + gzip + checksum + skema berversi | Save besar aman, migrasi terkendali | Perlu kode migrasi di setiap perubahan skema |
| ADR-05 | PMTiles/GeoJSON statis, bukan tile server publik | Kinerja, kepatuhan, offline-friendly | Data harus diproses saat build; berkas data ikut dideploy |
| ADR-06 | Simulasi penumpang agregat per menit permainan | Kinerja di kelas rendah | Detail per individu tidak ada |
| ADR-07 | Tick tetap 6 detik permainan, kecepatan 0,5×–8× | Determinisme dan konsistensi waktu | 80 tick/dtk di 8×; Worker harus ringan |
| ADR-08 | Vitest untuk engine, Playwright untuk E2E alur utama | Uji cepat tanpa browser untuk inti | E2E alur utama wajib lulus sebelum rilis v1.0 (Phase 7) |

---

## 15. Catatan Kesiapan Implementasi

- Dokumen ini cukup untuk memulai Phase 1 (Map Engine) **setelah** disetujui pemilik proyek.
- Sudah diputuskan (Q-03, Q-05, Q-06, Q-15) dan diterapkan di dokumen: wilayah awal Jabodetabek; OSM dengan atribusi dan kepatuhan lisensi, lisensi sumber tambahan dicatat terpisah; format data terstruktur, modular, dapat diperbarui; Chrome/Edge modern dengan fallback 2D. Rincian di GDD §2.1 dan TD §12.1.
- Prasyarat sebelum Phase 3: Q-01 (propulsi KAJJ). Lihat `OPEN_QUESTIONS.md`.
- Prasyarat Phase 1 sudah tertutup setelah koreksi Phase 0 (lihat `PHASE0_CORRECTION_REPORT.md`). Ketersediaan tile Copernicus DEM GLO-30 dan data GHS-POP untuk wilayah target diverifikasi saat build data Phase 1.
- Tidak ada kode yang ditulis dalam Phase 0. Tidak ada dependency yang diinstal.
