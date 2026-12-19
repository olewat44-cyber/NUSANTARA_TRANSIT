// Preprocessing: OSM PBF -> GeoJSON layer per layer (roads, railways, buildings,
// waterways, landuse, boundaries). Proses file demi file untuk mengelola memori:
// nodeCoords hanya menahan satu file sekilas; wayGeims menahan semua way.
// Output: public/data/regions/jabodetabek/{roads,railways,buildings,waterways,landuse,boundaries}.json
import fs from 'fs';
import path from 'path';
import parseOSM from 'osm-pbf-parser';

const FILES = [
  '/workspace/app/raw-cache/osm/jakarta.osm.pbf',
  '/workspace/app/raw-cache/osm/west_java.osm.pbf',
  '/workspace/app/raw-cache/osm/banten.osm.pbf',
];
const OUT_DIR = '/workspace/app/public/data/regions/jabodetabek';

// Jabodetabek bbox (filter fitur di luar area ini)
const BBOX = { minLon: 105.9, minLat: -7.2, maxLon: 108.1, maxLat: -5.5 };
function inBBox(lat, lon) {
  return lat >= BBOX.minLat && lat <= BBOX.maxLat && lon >= BBOX.minLon && lon <= BBOX.maxLon;
}

const HIGHWAY_KEEP = new Set(['motorway','trunk','primary','secondary','tertiary','residential','unclassified','service','road','motorway_link','trunk_link','primary_link','secondary_link','tertiary_link']);
const RAILWAY_KEEP = new Set(['rail','light_rail','subway','tram','narrow_gauge','station','halt','disused','abandoned','preserved']);
const WATERWAY_KEEP = new Set(['river','stream','canal','drain','ditch','riverbank']);
const LANDUSE_KEEP = new Set(['forest','residential','commercial','industrial','agricultural','meadow','wetland','water','basin','recreation_ground','park','grass','farmland','orchard','vineyard']);

const MAX_BUILDINGS = 12000;
let buildingCount = 0;
const nodeCoords = new Map();      // id -> [lat,lon], tiap file direset
const wayGeoms = new Map();        // id -> {tags, geometry:[[lon,lat]], layer}
const relations = [];              // boundary relations (raw)

function classifyWay(tags) {
  if (tags.highway && HIGHWAY_KEEP.has(tags.highway)) return 'road';
  if (tags.railway && RAILWAY_KEEP.has(tags.railway)) return 'railway';
  if (tags.building) return 'building';
  if (tags.waterway && WATERWAY_KEEP.has(tags.waterway)) return 'waterway';
  if (tags.landuse && LANDUSE_KEEP.has(tags.landuse)) return 'landuse';
  if (tags.boundary === 'administrative') return 'boundary';
  return null;
}

function buildGeometry(way, coords) {
  const refs = way.refs || [];
  const geom = [];
  let valid = true;
  for (let i = 0; i < refs.length; i++) {
    const c = coords.get(refs[i]);
    if (!c) { valid = false; break; }
    if (!inBBox(c[0], c[1])) { valid = false; break; }
    geom.push([c[1], c[0]]); // GeoJSON: [lon, lat]
  }
  if (!valid || geom.length < 2) return null;
  // Bangun polyline/polygon; jika titik pertama==terakhir dan >=4 titik, jadi polygon
  const first = geom[0], last = geom[geom.length - 1];
  const isClosed = geom.length >= 4 && first[0] === last[0] && first[1] === last[1];
  return { geom, isClosed };
}

function estimateHeight(tags) {
  const h = tags.height ? parseFloat(tags.height) : NaN;
  if (isFinite(h)) return h;
  const l = tags['building:levels'] ? parseFloat(tags['building:levels']) : NaN;
  if (isFinite(l)) return l * 3;
  return 8;
}

function simplify(geom, tolerance) {
  // Douglas-Peucker sederhana
  if (geom.length <= 2) return geom;
  const sq = (a, b) => (a[0]-b[0])*(a[0]-b[0]) + (a[1]-b[1])*(a[1]-b[1]);
  function distToSeg(p, a, b) {
    const x = a[0], y = a[1], dx = b[0]-x, dy = b[1]-y;
    if (dx === 0 && dy === 0) return sq(p, a);
    let t = ((p[0]-x)*dx + (p[1]-y)*dy) / (dx*dx + dy*dy);
    if (t < 0) return sq(p, a);
    if (t > 1) return sq(p, b);
    return sq(p, [x + t*dx, y + t*dy]);
  }
  function douglas(points, start, end, tol, out) {
    if (end - start <= 1) { if (start === 0) out.push(points[0]); out.push(points[end]); return; }
    let max = 0, idx = start;
    for (let i = start + 1; i < end; i++) {
      const d = distToSeg(points[i], points[start], points[end]);
      if (d > max) { max = d; idx = i; }
    }
    if (max > tol) {
      douglas(points, start, idx, tol, out);
      out.pop();
      douglas(points, idx, end, tol, out);
    } else {
      if (start === 0) out.push(points[0]);
      out.push(points[end]);
    }
  }
  const out = [];
  douglas(geom, 0, geom.length - 1, tolerance, out);
  return out;
}

function processFile(file) {
  return new Promise((resolve, reject) => {
    nodeCoords.clear();
    const fileWays = [];
    const stream = fs.createReadStream(file).pipe(parseOSM());
    stream.on('data', items => {
      for (const it of items) {
        if (it.type === 'node' && it.lat && it.lon) {
          nodeCoords.set(it.id, [it.lat, it.lon]);
        } else if (it.type === 'way') {
          fileWays.push(it);
        } else if (it.type === 'relation') {
          const tags = it.tags || {};
          if (tags.boundary === 'administrative') {
            relations.push({ id: it.id, tags: tags, members: (it.members || []).slice() });
          }
        }
      }
    });
    stream.on('end', () => {
      console.log('     File ' + file + ': ' + nodeCoords.size + ' node, ' + fileWays.length + ' way disimpan');
      for (let i = 0; i < fileWays.length; i++) {
        const way = fileWays[i];
        const tags = way.tags || {};
        const layer = classifyWay(tags);
        if (!layer) continue;
        const g = buildGeometry(way, nodeCoords);
        if (!g) continue;
        const tol = layer === 'building' ? 0.00005 : layer === 'boundary' ? 0.0005 : 0.0001; // ~5m / ~10m
        const simple = simplify(g.geom, tol);
        if (simple.length < 2 && layer !== 'building') continue;
        if (layer === 'building') {
          if (buildingCount >= MAX_BUILDINGS) continue;
          const hasName = tags.name && String(tags.name).length > 0;
          if (!hasName && Math.random() > 0.02) continue;
          buildingCount++;
          // Bangunan: titik centroid + tinggi (untuk 3D instanced). Jangan simpan poligon penuh.
          const cx = g.geom.reduce((acc, p) => acc + p[0], 0) / g.geom.length;
          const cy = g.geom.reduce((acc, p) => acc + p[1], 0) / g.geom.length;
          wayGeoms.set(way.id, {
            id: way.id,
            tags: tags,
            geometry: [[cx, cy]],
            isClosed: false,
            layer: 'building',
            heightM: estimateHeight(tags),
            isPoint: true,
          });
        } else {
          wayGeoms.set(way.id, {
            id: way.id,
            tags: tags,
            geometry: simple,
            isClosed: g.isClosed && layer !== 'road' && layer !== 'railway',
            layer: layer,
          });
        }
      }
      fileWays.length = 0;
      resolve();
    });
    stream.on('error', reject);
  });
}

async function main() {
  const t0 = Date.now();
  fs.mkdirSync(OUT_DIR, { recursive: true });

  console.log('[1/3] Membaca 3 file OSM PBF...');
  for (let i = 0; i < FILES.length; i++) {
    console.log('   Memproses ' + FILES[i] + '...');
    await processFile(FILES[i]);
  }
  console.log('     Total way geometri: ' + wayGeoms.size + ', boundary relations: ' + relations.length);

  console.log('[2/5] Bangun GeoJSON per layer...');
  const layers = { road: [], railway: [], building: [], waterway: [], landuse: [], boundary: [] };
  wayGeoms.forEach((w) => {
    layers[w.layer].push(w);
  });

  function toFeature(w, idx) {
    const props = { id: 'osm-' + w.layer + '-' + (w.id || idx) };
    // salin tag penting
    for (const k of ['name','highway','railway','building','waterway','landuse','boundary','admin_level','place']) {
      if (w.tags[k] !== undefined) props[k] = w.tags[k];
    }
    let geom;
    if (w.isPoint) {
      geom = { type: 'Point', coordinates: w.geometry[0] };
      if (typeof w.heightM === 'number' && isFinite(w.heightM)) props.heightM = w.heightM;
    } else {
      geom = w.isClosed ? { type: 'Polygon', coordinates: [w.geometry] } : { type: 'LineString', coordinates: w.geometry };
    }
    return { type: 'Feature', geometry: geom, properties: props };
  }

  const out = {};
  for (const layer of ['road','railway','building','waterway','landuse']) {
    const feats = layers[layer].map((w, i) => toFeature(w, i));
    out[layer] = {
      type: 'FeatureCollection',
      features: feats,
      metadata: { layer: layer, featureCount: feats.length },
    };
  }

  // Boundaries: ambil way boundary=administrative langsung sebagai LineString.
  const boundaryFeats = layers.boundary.map((w, i) => toFeature(w, i));
  out.boundary = {
    type: 'FeatureCollection',
    features: boundaryFeats,
    metadata: { layer: 'boundary', featureCount: boundaryFeats.length, sourceNote: 'Way administrative boundary dari OSM (Jakarta extract); relasi pembentukan poligon belum dirakit' },
  };

  console.log('[3/3] Menulis berkas GeoJSON...');
  const counts = {};
  for (const layer of ['road','railway','building','waterway','landuse','boundary']) {
    const fc = out[layer];
    counts[layer] = fc.features.length;
    fs.writeFileSync(OUT_DIR + '/' + layer + '.json', JSON.stringify(fc));
    console.log('     ' + layer + '.json: ' + fc.features.length + ' fitur');
  }

  console.log('     Selesai OSM (' + ((Date.now()-t0)/1000).toFixed(1) + ' detik). Counts:', JSON.stringify(counts));
}

main().catch((e) => { console.error('FATAL', e); process.exit(1); });
