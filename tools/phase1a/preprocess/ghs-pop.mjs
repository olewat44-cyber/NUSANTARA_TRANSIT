// Preprocessing: GHS-POP R2023A BigTIFF -> zones.json (populasi per zona 500m)
// Baca citra penuh (readRastas abaikan opsi window di geotiff v3.0.5),
// ekstrak window Jabodetabek, gabung sel per zona 500 m.
// NoData -200 treated as 0/tidak ada data.
import { fromFile } from 'geotiff';
import fs from 'fs';
import path from 'path';

const TIFF = '/workspace/app/raw-cache/ghs/extracted/GHS_POP_E2020_GLOBE_R2023A_4326_3ss_V1_0_R10_C29.tif';
const OUT_DIR = '/workspace/app/public/data/regions/jabodetabek';
const OUT = `${OUT_DIR}/zones.json`;

// Kotak pembatas Jabodetabek (konsisten preflight: 106-108 BT, -7 s.d. -5.6 LS)
const BBOX = { minLon: 105.9, minLat: -7.2, maxLon: 108.1, maxLat: -5.5 };

// Georeferensi raster (terverifikasi dari inspect-tiff)
const ORIGIN_LON = 99.99208295968086; // lon kolom 0 (tepi kiri/barat)
const ORIGIN_LAT = -0.9004164601411873; // lat baris 0 (tepi atas/utara)
const PX = 0.00083333333; // 3 arcsec per piksel
const WIDTH = 12000;
const HEIGHT = 12000;
const NODATA = -200;

// Zona grid 500 m
const ZONE_M = 500;
const LAT_DEG_PER_M = 1 / 111320;
const CENTER_LAT = (BBOX.minLat + BBOX.maxLat) / 2;
const zoneHeightDeg = ZONE_M * LAT_DEG_PER_M; // ~0.004492 deg
const zoneWidthDeg = ZONE_M * LAT_DEG_PER_M / Math.cos(CENTER_LAT * Math.PI / 180);

function lonToPx(lon) { return (lon - ORIGIN_LON) / PX; }
function latToPy(lat) { return (ORIGIN_LAT - lat) / PX; } // baris 0 = utara

async function main() {
  const t0 = Date.now();
  console.log('[1/4] Membuka BigTIFF...');
  const tiff = await fromFile(TIFF);
  const image = await tiff.getImage();

  console.log('[2/4] Membaca raster penuh (float64, 12000x12000)...');
  const rasters = await image.readRasters({});
  const data = rasters[0]; // Float64Array, 144M elemen
  console.log(`     Dibaca ${data.length} piksel dalam ${((Date.now()-t0)/1000).toFixed(1)} detik`);

  // Window piksel untuk Jabodetabek
  const x1 = Math.max(0, Math.floor(lonToPx(BBOX.minLon)));
  const x2 = Math.min(WIDTH, Math.ceil(lonToPx(BBOX.maxLon)));
  const y1 = Math.max(0, Math.floor(latToPy(BBOX.maxLat)));
  const y2 = Math.min(HEIGHT, Math.ceil(latToPy(BBOX.minLat)));
  const winW = x2 - x1;
  const winH = y2 - y1;
  console.log(`     Window Jabodetabek: [${x1},${y1}]-[${x2},${y2}] = ${winW}x${winH} piksel`);

  const zoneWidthPx = zoneWidthDeg / PX;
  const zoneHeightPx = zoneHeightDeg / PX;
  console.log(`     Ukuran zona: ${zoneWidthPx.toFixed(1)} x ${zoneHeightPx.toFixed(1)} piksel (${ZONE_M} m)`);

  console.log('[3/4] Gabung populasi per zona...');
  const zones = [];
  let zoneId = 1;
  let totalPop = 0;
  let zonesWithPop = 0;

  for (let zoneY = y1; zoneY < y2; zoneY += zoneHeightPx) {
    const zy1 = Math.floor(zoneY);
    const zy2 = Math.ceil(Math.min(zoneY + zoneHeightPx, y2));
    for (let zoneX = x1; zoneX < x2; zoneX += zoneWidthPx) {
      const zx1 = Math.floor(zoneX);
      const zx2 = Math.ceil(Math.min(zoneX + zoneWidthPx, x2));

      let pop = 0;
      let count = 0;
      for (let yy = zy1; yy < zy2; yy++) {
        const rowOff = yy * WIDTH;
        for (let xx = zx1; xx < zx2; xx++) {
          const v = data[rowOff + xx];
          if (isFinite(v) && v !== NODATA && v > 0) {
            pop += v;
            count++;
          }
        }
      }

      const zoneLat = ORIGIN_LAT - (zoneY + zoneHeightPx / 2) * PX;
      const zoneLon = ORIGIN_LON + (zoneX + zoneWidthPx / 2) * PX;
      totalPop += pop;
      if (pop > 0) zonesWithPop++;

      zones.push({
        id: `z-${zoneId}`,
        lat: Number(zoneLat.toFixed(6)),
        lon: Number(zoneLon.toFixed(6)),
        population: Math.round(pop),
        jobs: 0,
        schools: 0,
        retail: 0,
        densityClass: pop > 5000 ? 'high' : pop > 1000 ? 'medium' : 'low',
        regionId: 'jabodetabek',
        cellCount: count,
      });
      zoneId++;
    }
  }

  console.log(`     Zona total: ${zones.length}, dengan populasi>0: ${zonesWithPop}, total populasi: ${totalPop.toLocaleString()}`);

  console.log('[4/4] Menulis zones.json...');
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const output = {
    type: 'FeatureCollection',
    features: zones.map(z => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [z.lon, z.lat] },
      properties: z,
    })),
    metadata: {
      layer: 'population',
      source: 'GHS-POP R2023A (EC JRC)',
      sourceUrl: 'https://jeodpp.jrc.ec.europa.eu/ftp/jrc-opendata/GHSL/GHS_POP_GLOBE_R2023A/GHS_POP_E2020_GLOBE_R2023A_4326_3ss/V1-0/tiles/GHS_POP_E2020_GLOBE_R2023A_4326_3ss_V1_0_R10_C29.zip',
      license: 'CC BY 4.0',
      attribution: 'Schiavina M., Freire S., Carioli A., MacManus K. (2023), GHS-POP R2023A, European Commission JRC, DOI 10.2905/2FF68A52-5B5B-4A22-8F40-C41DA8332CFE; Pesaresi dkk. (2024), DOI 10.1080/17538947.2024.2390454. © European Union. Perubahan: agregasi sel ke zona 500 m.',
      crs: 'EPSG:4326',
      originalFormat: 'BigTIFF float64, 3 arcsec, tiled 256x256',
      zoneSizeM: ZONE_M,
      bbox: BBOX,
      totalZones: zones.length,
      totalPopulation: Math.round(totalPop),
      processedAt: new Date().toISOString(),
    },
  };
  fs.writeFileSync(OUT, JSON.stringify(output));
  console.log(`     Selesai: ${OUT} (${((Date.now()-t0)/1000).toFixed(1)} detik total)`);
}

main().catch((e) => { console.error('FATAL', e); process.exit(1); });
