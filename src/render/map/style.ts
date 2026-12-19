// NUSANTARA TRANSIT — src/render/map/style.ts
// Gaya peta MapLibre: flat, bersih, dominan putih dan hijau (GDD §2.2).
// Referensi visual: Google Maps gaya clean map (bukan satelit, bukan aset proprietari).
// Tidak ada citra satelit sebagai tampilan utama.

// Palet warna (token desain, satu tempat).
export const PALETTE = {
  land: '#F7F9F7', // latar daratan putih
  landAlt: '#FFFFFF',
  vegetationLight: '#C9E6C4', // vegetasi hijau muda
  vegetation: '#9CCB93', // vegetasi hijau sedang
  water: '#DDEEF5', // perairan biru sangat muda
  urban: '#EDEFEA', // kawasan perkotaan putih keabu-abuan
  road: '#B8BDC2', // jalan abu-abu
  roadMajor: '#A9AEB3', // jalan utama lebih gelap
  motorway: '#9AA0A5', // tol lebih tebal/gelap
  railway: '#6E7B8B', // rel existing (abu kebiruan, mudah dibedakan dari jalan)
  railwayStation: '#0F4C81', // titik stasiun rel existing (biru tua)
  boundary: '#B0B7C0', // batas administratif (garis putus-putus)
  landuse: '#E8F3E8', // lahan hijau
  adminLabel: '#5A6B7A',
  attributionBg: 'rgba(255, 255, 255, 0.85)',
};

// ID layer (urutan rendering, bawah ke atas).
export const LAYER_IDS = {
  land: 'land',
  water: 'water',
  vegetation: 'vegetation',
  landuse: 'landuse',
  urban: 'urban',
  boundary: 'admin-boundary',
  roadMotorway: 'road-motorway',
  roadTrunk: 'road-trunk',
  roadPrimary: 'road-primary',
  roadSecondary: 'road-secondary',
  roadLocal: 'road-local',
  railway: 'railway-existing',
  railwayStation: 'railway-station',
  population: 'population',
  elevation: 'elevation',
  // Layer dinamis dari state engine (ditanam nanti oleh render):
  playerTrack: 'player-track',
  playerStation: 'player-station',
  playerLaa: 'player-laa',
};

// Batas zoom per layer (LOD sederhana).
export const ZOOM = {
  min: 4,
  max: 19,
  boundaryMin: 4,
  roadMin: 6,
  railwayMin: 6,
  buildingMin: 12,
  waterMin: 6,
  vegetationMin: 6,
  populationMin: 8,
  elevationMin: 8,
};

// Style JSON MapLibre (kustom, flat-white-green).
// Source vektor akan diisi oleh render saat inisialisasi (dari public/data).
export function baseStyle(): any {
  return {
    version: 8,
    sources: {},
    sprite: '',
    glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
    layers: [
      // Daratan
      {
        id: LAYER_IDS.land,
        type: 'fill',
        source: 'base',
        'source-layer': 'land',
        paint: { 'fill-color': PALETTE.land },
      },
      // Perairan
      {
        id: LAYER_IDS.water,
        type: 'fill',
        source: 'base',
        'source-layer': 'water',
        paint: { 'fill-color': PALETTE.water },
      },
      // Vegetasi / lahan hijau
      {
        id: LAYER_IDS.vegetation,
        type: 'fill',
        source: 'base',
        'source-layer': 'vegetation',
        paint: { 'fill-color': PALETTE.vegetationLight },
      },
      {
        id: LAYER_IDS.landuse,
        type: 'fill',
        source: 'base',
        'source-layer': 'landuse',
        paint: { 'fill-color': PALETTE.landuse },
      },
      // Kawasan perkotaan
      {
        id: LAYER_IDS.urban,
        type: 'fill',
        source: 'base',
        'source-layer': 'urban',
        paint: { 'fill-color': PALETTE.urban },
      },
      // Batas administratif
      {
        id: LAYER_IDS.boundary,
        type: 'line',
        source: 'base',
        'source-layer': 'boundary',
        filter: ['>=', 'zoom', ZOOM.boundaryMin],
        paint: {
          'line-color': PALETTE.boundary,
          'line-width': 1,
          'line-dasharray': [2, 2],
          'line-opacity': 0.6,
        },
      },
      // Jalan tol
      {
        id: LAYER_IDS.roadMotorway,
        type: 'line',
        source: 'base',
        'source-layer': 'roads',
        filter: ['all', ['==', 'class', 'motorway'], ['>=', 'zoom', ZOOM.roadMin]],
        paint: {
          'line-color': PALETTE.motorway,
          'line-width': [
            'interpolate',
            ['linear'],
            ['zoom'],
            6, 1.5,
            12, 3,
            16, 5,
          ],
        },
      },
      // Jalan utama
      {
        id: LAYER_IDS.roadTrunk,
        type: 'line',
        source: 'base',
        'source-layer': 'roads',
        filter: ['all', ['in', 'class', 'trunk', 'primary'], ['>=', 'zoom', ZOOM.roadMin]],
        paint: {
          'line-color': PALETTE.roadMajor,
          'line-width': [
            'interpolate',
            ['linear'],
            ['zoom'],
            6, 1,
            12, 2,
            16, 3.5,
          ],
        },
      },
      // Jalan sekunder/lokal
      {
        id: LAYER_IDS.roadSecondary,
        type: 'line',
        source: 'base',
        'source-layer': 'roads',
        filter: ['all', ['in', 'class', 'secondary', 'tertiary', 'residential'], ['>=', 'zoom', ZOOM.roadMin]],
        paint: {
          'line-color': PALETTE.road,
          'line-width': [
            'interpolate',
            ['linear'],
            ['zoom'],
            8, 0.5,
            12, 1,
            16, 1.5,
          ],
        },
      },
      // Rel existing (referensi, bukan milik pemain)
      {
        id: LAYER_IDS.railway,
        type: 'line',
        source: 'base',
        'source-layer': 'railways',
        filter: ['>=', 'zoom', ZOOM.railwayMin],
        paint: {
          'line-color': PALETTE.railway,
          'line-width': [
            'interpolate',
            ['linear'],
            ['zoom'],
            6, 1,
            12, 2,
            16, 3,
          ],
          'line-dasharray': [4, 2],
        },
      },
      // Stasiun rel existing
      {
        id: LAYER_IDS.railwayStation,
        type: 'circle',
        source: 'base',
        'source-layer': 'railway_stations',
        filter: ['>=', 'zoom', ZOOM.railwayMin],
        paint: {
          'circle-color': PALETTE.railwayStation,
          'circle-radius': [
            'interpolate',
            ['linear'],
            ['zoom'],
            6, 3,
            12, 5,
            16, 7,
          ],
          'circle-stroke-color': '#FFFFFF',
          'circle-stroke-width': 1,
        },
      },
    ],
  };
}
