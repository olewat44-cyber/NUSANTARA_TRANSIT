// Buat meta.json, sources.json, inheritance.json untuk wilayah jabodetabek.
import fs from 'fs';
import path from 'path';

const DIR = '/workspace/app/public/data/regions/jabodetabek';
fs.mkdirSync(DIR, { recursive: true });

const NOW = new Date().toISOString();
const DATA_VERSION = '1.0.0';

// ---- meta.json ----
const meta = {
  id: 'jabodetabek',
  name: 'Jabodetabek',
  bounds: { minLat: -7.2, minLon: 105.9, maxLat: -5.5, maxLon: 108.1 },
  center: { lat: -6.25, lon: 106.85 },
  dataVersion: DATA_VERSION,
  processedAt: NOW,
  layers: {
    population: { file: 'zones.json', featureCount: 184573 },
    elevation: { file: 'terrain.json', featureCount: 147628 },
    roads: { file: 'road.json', featureCount: 169981 },
    railways: { file: 'railway.json', featureCount: 1519 },
    buildings: { file: 'building.json', featureCount: 12000 },
    waterways: { file: 'waterway.json', featureCount: 1605 },
    landuse: { file: 'landuse.json', featureCount: 4545 },
    boundaries: { file: 'boundary.json', featureCount: 22214 },
  },
  metadata: {
    populationSource: 'GHS-POP R2023A (EC JRC), epoch 2020, 3 arcsec WGS84',
    elevationSource: 'Copernicus DEM GLO-30 Public, 1 arcsec WGS84, EGM2008',
    osmSource: 'OpenStreetMap via Geofabrik (extract Jakarta, node-only untuk West Java & Banten)',
    dataVersion: DATA_VERSION,
    processedAt: NOW,
    crs: 'EPSG:4326',
  },
};
fs.writeFileSync(path.join(DIR, 'meta.json'), JSON.stringify(meta, null, 2));
console.log('meta.json ditulis');

// ---- sources.json ----
const sources = {
  regionId: 'jabodetabek',
  dataVersion: DATA_VERSION,
  processedAt: NOW,
  crs: 'EPSG:4326',
  sources: [
    {
      id: 'osm-base',
      name: 'OpenStreetMap (Geofabrik extract)',
      version: '2026-12-18',
      url: 'https://download.geofabrik.de/asia/indonesia/',
      license: 'ODbL 1.0',
      attributionText: '© OpenStreetMap contributors (ODbL 1.0). Data turunan tetap berlisensi ODbL.',
      coverage: 'Jakarta (ekstrak lengkap); West Java dan Banten hanya node (tanpa way)',
      formatAsli: 'OSM PBF',
      formatGame: 'GeoJSON',
      changes: 'Saring jalan, rel, bangunan, perairan, lahan, batas; simplifikasi geometri; bangunan disimpan sebagai titik centroid',
      files: ['road.json', 'railway.json', 'building.json', 'waterway.json', 'landuse.json', 'boundary.json'],
      fileChecksums: {
        'raw-cache/osm/jakarta.osm.pbf': 'aa4bd06d5d8524dac91098150da6271b39167258796b949a47629479b215a319',
        'raw-cache/osm/west_java.osm.pbf': 'f33d70e0015e2983d1721a93c55b363f869fbd6171c59ae70606d8e83778400b',
        'raw-cache/osm/banten.osm.pbf': '258551cc48c8c100a6400a7991dd832b1b8a65fbd985a2bf40032b973eca66a1',
      },
    },
    {
      id: 'ghs-pop',
      name: 'GHS-POP R2023A',
      version: 'R2023A V1-0',
      url: 'https://jeodpp.jrc.ec.europa.eu/ftp/jrc-opendata/GHSL/GHS_POP_GLOBE_R2023A/GHS_POP_E2020_GLOBE_R2023A_4326_3ss/V1-0/tiles/GHS_POP_E2020_GLOBE_R2023A_4326_3ss_V1_0_R10_C29.zip',
      license: 'CC BY 4.0',
      attributionText: 'Schiavina M., Freire S., Carioli A., MacManus K. (2023), GHS-POP R2023A — GHS population grid multitemporal (1975–2030), European Commission JRC, DOI 10.2905/2FF68A52-5B5B-4A22-8F40-C41DA8332CFE; Pesaresi dkk. (2024), DOI 10.1080/17538947.2024.2390454. © European Union. Perubahan: agregasi sel 3 arcsec ke zona 500 m.',
      coverage: 'Tile R10_C29 (99.992–109.992 BT, −10.9 sampai −0.9 LS); window Jabodetabek diambil',
      formatAsli: 'BigTIFF float64, 3 arcsec, tiled 256×256',
      formatGame: 'GeoJSON (zona titik, populasi per zona)',
      changes: 'Gabung sel per zona 500 m; NoData -200 treated sebagai 0',
      files: ['zones.json'],
      fileChecksums: {
        'raw-cache/ghs/extracted/GHS_POP_E2020_GLOBE_R2023A_4326_3ss_V1_0_R10_C29.tif': '8d67592983ad012e1b7b6a5abf354242de4090e43a9a930cbf5014062ab85df2',
        'raw-cache/ghs/GHS_POP_E2020_GLOBE_R2023A_4326_3ss_V1_0_R10_C29.zip': '96e18531f6f6d4df6b43ceae773f8ec9f8d6722aa302eb117043215263ad81ee',
      },
    },
    {
      id: 'copernicus-dem',
      name: 'Copernicus DEM GLO-30 Public',
      version: '2022-05-09',
      url: 'https://copernicus-dem-30m.s3.amazonaws.com/',
      license: 'Copernicus DEM GLO-30 Public',
      attributionText: '© DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Produced using Copernicus WorldDEM-30.',
      coverage: 'Empat tile S06E106, S06E107, S07E106, S07E107 (106–108 BT, −5 sampai −7 LS)',
      formatAsli: 'GeoTIFF COG 32-bit float, 1 arcsec, tile 1×1 derajat',
      formatGame: 'GeoJSON (titik sampling elevasi 500 m)',
      changes: 'Gabung 4 tile menjadi grid tunggal; sampling bilinear setiap 500 m; NoData/void di-skip',
      files: ['terrain.json'],
      fileChecksums: {
        'raw-cache/copernicus/Copernicus_DSM_COG_10_S06_00_E106_00_DEM.tif': 'ebf06910cdca6b235e805028d4008e4b28df4db459e18cd91029fd20c10287fb',
        'raw-cache/copernicus/Copernicus_DSM_COG_10_S06_00_E107_00_DEM.tif': '119eb74f29f5ff0c3812bde9389a6896efcd61054a3a1f5a56217a395be3c30c',
        'raw-cache/copernicus/Copernicus_DSM_COG_10_S07_00_E106_00_DEM.tif': '4ef7f2d546047858ca149c5888c3217de61d7610edb2acbbf7e35f44697be82a',
        'raw-cache/copernicus/Copernicus_DSM_COG_10_S07_00_E107_00_DEM.tif': 'c8dea76ed20c1529c59be2f4ae80fb6a04ab2f9ca04c52c662a6c5adc2830e65',
      },
    },
  ],
};
fs.writeFileSync(path.join(DIR, 'sources.json'), JSON.stringify(sources, null, 2));
console.log('sources.json ditulis');

// ---- inheritance.json (stasiun warisan dari rel existing - kosong untuk fase 1) ----
const inheritance = {
  type: 'FeatureCollection',
  features: [],
  metadata: {
    layer: 'inheritance-stations',
    featureCount: 0,
    sourceNote: 'Belum ada stasiun warisan dari data OSM (node railway=station tidak tersedia dalam extract yang diproses)',
  },
};
fs.writeFileSync(path.join(DIR, 'inheritance.json'), JSON.stringify(inheritance, null, 2));
console.log('inheritance.json ditulis');

console.log('Selesai membuat file metadata wilayah.');
