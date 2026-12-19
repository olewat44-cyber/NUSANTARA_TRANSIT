// Preprocessing: Copernicus DEM GLO-30 Public COG -> terrain.json (titik elevasi)
// Baca 4 tile COG (S06E106, S06E107, S07E106, S07E107), susun menjadi grid,
// sampling elevasi pada grid reguler 200 m.
// NoData/void di-handle, interpolasi bilinear untuk sampling antar piksel.
import { fromFile } from 'geotiff';
import fs from 'fs';
import path from 'path';

const TILES = [
  { file: '/workspace/app/raw-cache/copernicus/Copernicus_DSM_COG_10_S06_00_E106_00_DEM.tif', name: 'S06E106' },
  { file: '/workspace/app/raw-cache/copernicus/Copernicus_DSM_COG_10_S06_00_E107_00_DEM.tif', name: 'S06E107' },
  { file: '/workspace/app/raw-cache/copernicus/Copernicus_DSM_COG_10_S07_00_E106_00_DEM.tif', name: 'S07E106' },
  { file: '/workspace/app/raw-cache/copernicus/Copernicus_DSM_COG_10_S07_00_E107_00_DEM.tif', name: 'S07E107' },
];
const OUT_DIR = '/workspace/app/public/data/regions/jabodetabek';
const OUT = OUT_DIR + '/terrain.json';

const BBOX = { minLon: 105.9, minLat: -7.2, maxLon: 108.1, maxLat: -5.5 };

const SAMPLE_M = 500;
const LAT_DEG_PER_M = 1 / 111320;
const CENTER_LAT = (BBOX.minLat + BBOX.maxLat) / 2;
const sampleLatDeg = SAMPLE_M * LAT_DEG_PER_M;
const sampleLonDeg = SAMPLE_M * LAT_DEG_PER_M / Math.cos(CENTER_LAT * Math.PI / 180);

let merged = null;

async function readTile(tile) {
  const tiff = await fromFile(tile.file);
  const image = await tiff.getImage();
  const rasters = await image.readRasters({});
  const data = rasters[0];
  const fd = image.fileDirectory;
  const fields = fd.actualizedFields || new Map();
  const width = fields.get(256);
  const height = fields.get(257);
  const tie = fields.get(33922);
  const scale = fields.get(33550);
  const originLon = tie[3];
  const originLat = tie[4];
  const px = scale[0];
  console.log('     ' + tile.name + ': ' + width + 'x' + height + ', origin (' + originLon.toFixed(4) + ',' + originLat.toFixed(4) + '), px ' + px.toFixed(6) + ' deg, data len ' + data.length);
  return { name: tile.name, width: width, height: height, originLon: originLon, originLat: originLat, px: px, data: data };
}

function sampleElevation(lon, lat) {
  if (!merged) return null;
  var px = (lon - merged.originLon) / merged.px;
  var py = (merged.originLat - lat) / merged.px;
  var x0 = Math.floor(px);
  var y0 = Math.floor(py);
  var fx = px - x0;
  var fy = py - y0;
  if (x0 < 0 || x0 >= merged.width - 1 || y0 < 0 || y0 >= merged.height - 1) return null;
  var width = merged.width;
  var data = merged.data;
  function g(y, x) { return data[y * width + x]; }
  var v00 = g(y0, x0);
  var v01 = g(y0, x0 + 1);
  var v10 = g(y0 + 1, x0);
  var v11 = g(y0 + 1, x0 + 1);
  var vals = [v00, v01, v10, v11].filter(function (v) { return isFinite(v) && v !== -9999 && v !== -32768; });
  if (vals.length === 0) return null;
  if (vals.length === 4) {
    var v0 = v00 * (1 - fx) + v01 * fx;
    var v1 = v10 * (1 - fx) + v11 * fx;
    return v0 * (1 - fy) + v1 * fy;
  }
  var sum = 0;
  for (var i = 0; i < vals.length; i++) sum += vals[i];
  return sum / vals.length;
}

async function main() {
  var t0 = Date.now();

  console.log('[1/5] Membaca 4 tile Copernicus DEM...');
  var tiles = [];
  for (var i = 0; i < TILES.length; i++) {
    tiles.push(await readTile(TILES[i]));
  }

  console.log('[2/5] Menyusun grid gabungan...');
  var refPx = tiles[0].px;
  var minLon = tiles[0].originLon;
  var maxLat = tiles[0].originLat;
  var maxLon = -Infinity;
  var minLat = Infinity;
  for (var i = 0; i < tiles.length; i++) {
    var t = tiles[i];
    if (t.originLon < minLon) minLon = t.originLon;
    if (t.originLat > maxLat) maxLat = t.originLat;
    var tMaxLon = t.originLon + t.px * t.width;
    var tMinLat = t.originLat - t.px * t.height;
    if (tMaxLon > maxLon) maxLon = tMaxLon;
    if (tMinLat < minLat) minLat = tMinLat;
  }
  var mWidth = Math.round((maxLon - minLon) / refPx);
  var mHeight = Math.round((maxLat - minLat) / refPx);
  console.log('     Grid gabungan: ' + mWidth + 'x' + mHeight + ', origin (' + minLon.toFixed(4) + ',' + maxLat.toFixed(4) + '), px ' + refPx);
  var mergedData = new Float32Array(mWidth * mHeight);
  for (var i = 0; i < mergedData.length; i++) mergedData[i] = NaN;
  for (var ti = 0; ti < tiles.length; ti++) {
    var t = tiles[ti];
    var ox = Math.round((t.originLon - minLon) / refPx);
    var oy = Math.round((maxLat - t.originLat) / refPx);
    for (var yy = 0; yy < t.height; yy++) {
      for (var xx = 0; xx < t.width; xx++) {
        var v = t.data[yy * t.width + xx];
        if (isFinite(v) && v !== -9999 && v !== -32768) {
          mergedData[(oy + yy) * mWidth + (ox + xx)] = v;
        }
      }
    }
    t.data = null;
  }
  merged = { width: mWidth, height: mHeight, originLon: minLon, originLat: maxLat, px: refPx, data: mergedData };

  console.log('[3/5] Sampling elevasi pada grid reguler 200 m...');
  var points = [];
  var nNull = 0;
  for (var lat = BBOX.maxLat; lat >= BBOX.minLat; lat -= sampleLatDeg) {
    for (var lon = BBOX.minLon; lon <= BBOX.maxLon; lon += sampleLonDeg) {
      var elev = sampleElevation(lon, lat);
      if (elev == null) {
        nNull++;
        continue;
      }
      points.push({
        id: 'p-' + points.length,
        lat: Number(lat.toFixed(6)),
        lon: Number(lon.toFixed(6)),
        elevationM: Number(elev.toFixed(1)),
        source: 'copernicus',
      });
    }
  }
  console.log('     Titik sampling: ' + points.length + ', tidak tersedia (null): ' + nNull);

  console.log('[4/5] Menulis terrain.json...');
  fs.mkdirSync(OUT_DIR, { recursive: true });
  var output = {
    type: 'FeatureCollection',
    features: points.map(function (p) {
      return {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [p.lon, p.lat] },
        properties: p,
      };
    }),
    metadata: {
      layer: 'elevation',
      source: 'Copernicus DEM GLO-30 Public (ESA/Copernicus)',
      sourceUrl: 'https://copernicus-dem-30m.s3.amazonaws.com/',
      license: 'Copernicus DEM GLO-30 Public',
      attribution: '© DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Produced using Copernicus WorldDEM-30.',
      crs: 'EPSG:4326',
      verticalDatum: 'EGM2008',
      originalFormat: 'GeoTIFF COG 32-bit float, 1 arcsec, tile 1x1 deg',
      sampleIntervalM: SAMPLE_M,
      bbox: BBOX,
      totalPoints: points.length,
      processedAt: new Date().toISOString(),
    },
  };
  fs.writeFileSync(OUT, JSON.stringify(output));
  console.log('     Selesai: ' + OUT + ' (' + ((Date.now() - t0) / 1000).toFixed(1) + ' detik total)');
}

main().catch(function (e) { console.error('FATAL', e); process.exit(1); });
