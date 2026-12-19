// Verifikasi integritas output data Phase 1.
import fs from 'fs';
import path from 'path';

const DIR = '/workspace/app/public/data/regions/jabodetabek';
const files = ['meta.json', 'sources.json', 'zones.json', 'terrain.json', 'road.json', 'railway.json', 'building.json', 'waterway.json', 'landuse.json', 'boundary.json', 'inheritance.json'];

let ok = true;
for (const f of files) {
  const p = path.join(DIR, f);
  if (!fs.existsSync(p)) {
    console.log('MISSING:', f);
    ok = false;
    continue;
  }
  const size = fs.statSync(p).size;
  try {
    const content = fs.readFileSync(p, 'utf8');
    const json = JSON.parse(content);
    let featureCount = 0;
    if (json.features) featureCount = json.features.length;
    console.log(`OK   ${f}  ${(size/1024/1024).toFixed(2)} MB  features=${featureCount}  type=${json.type}`);
  } catch (e) {
    console.log('INVALID JSON:', f, e.message);
    ok = false;
  }
}

// Verifikasi zones.json
const zones = JSON.parse(fs.readFileSync(path.join(DIR, 'zones.json'), 'utf8'));
const zonePops = zones.features.map(f => f.properties.population);
const totalPop = zonePops.reduce((a, b) => a + b, 0);
const withPop = zonePops.filter(p => p > 0).length;
let minLat = Infinity, maxLat = -Infinity, minLon = Infinity, maxLon = -Infinity;
for (const f of zones.features) {
  const p = f.properties;
  if (p.lat < minLat) minLat = p.lat;
  if (p.lat > maxLat) maxLat = p.lat;
  if (p.lon < minLon) minLon = p.lon;
  if (p.lon > maxLon) maxLon = p.lon;
}
console.log('\nZones: total=' + zones.features.length + ', withPop=' + withPop + ', totalPop=' + Math.round(totalPop));
console.log('Zones lat range: ' + minLat.toFixed(4) + ' to ' + maxLat.toFixed(4));
console.log('Zones lon range: ' + minLon.toFixed(4) + ' to ' + maxLon.toFixed(4));

// Verifikasi terrain.json
const terrain = JSON.parse(fs.readFileSync(path.join(DIR, 'terrain.json'), 'utf8'));
const elevs = terrain.features.map(f => f.properties.elevationM).filter(e => e != null);
minLat = Infinity; maxLat = -Infinity; minLon = Infinity; maxLon = -Infinity;
for (const f of terrain.features) {
  const p = f.properties;
  if (p.lat < minLat) minLat = p.lat;
  if (p.lat > maxLat) maxLat = p.lat;
  if (p.lon < minLon) minLon = p.lon;
  if (p.lon > maxLon) maxLon = p.lon;
}
let minE = Infinity, maxE = -Infinity;
for (const e of elevs) { if (e < minE) minE = e; if (e > maxE) maxE = e; }
console.log('\nTerrain: total=' + terrain.features.length + ', elev range=' + minE.toFixed(1) + ' to ' + maxE.toFixed(1) + ' m');
console.log('Terrain lat range: ' + minLat.toFixed(4) + ' to ' + maxLat.toFixed(4));
console.log('Terrain lon range: ' + minLon.toFixed(4) + ' to ' + maxLon.toFixed(4));

// Verifikasi meta.json
const meta = JSON.parse(fs.readFileSync(path.join(DIR, 'meta.json'), 'utf8'));
console.log('\nMeta: id=' + meta.id + ', version=' + meta.dataVersion + ', crs=' + meta.metadata.crs);

// Verifikasi sources.json
const sources = JSON.parse(fs.readFileSync(path.join(DIR, 'sources.json'), 'utf8'));
console.log('Sources: ' + sources.sources.length + ' sumber tercatat');
for (const s of sources.sources) {
  console.log('  - ' + s.id + ': ' + s.license + ', ' + s.files.length + ' file');
}

// Verifikasi sources.json attributi lengkap
const hasAttr = sources.sources.every(s => s.attributionText && s.license && s.url);
console.log('Semua sumber memiliki atribusi/license/url lengkap:', hasAttr);

console.log('\n' + (ok ? 'SEMUA FILE VALID' : 'ADA FILE ERROR'));
