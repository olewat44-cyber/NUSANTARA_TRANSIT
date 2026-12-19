// NUSANTARA TRANSIT — tests/data.test.ts
// Verifikasi integritas data hasil preprocessing (fase 1).
// Tidak memerlukan DOM, MapLibre, atau Three.js.
import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

const DIR = path.join(__dirname, '../public/data/regions/jabodetabek');

function readJson<T>(file: string): T {
  const full = path.join(DIR, file);
  expect(fs.existsSync(full), `${file} harus ada`).toBe(true);
  const content = fs.readFileSync(full, 'utf8');
  return JSON.parse(content) as T;
}

describe('Data preprocessing output', () => {
  it('meta.json valid dan lengkap', () => {
    const meta = readJson<any>('meta.json');
    expect(meta.id).toBe('jabodetabek');
    expect(meta.dataVersion).toBe('1.0.0');
    expect(meta.metadata.crs).toBe('EPSG:4326');
    expect(meta.bounds).toBeDefined();
    expect(meta.center).toBeDefined();
    expect(meta.layers).toBeDefined();
    // Semua layer terdaftar
    for (const layer of ['population', 'elevation', 'roads', 'railways', 'buildings', 'waterways', 'landuse', 'boundaries']) {
      expect(meta.layers[layer]).toBeDefined();
      expect(meta.layers[layer].file).toBeDefined();
      expect(meta.layers[layer].featureCount).toBeGreaterThan(0);
    }
  });

  it('sources.json memiliki atribusi lengkap untuk semua sumber', () => {
    const sources = readJson<any>('sources.json');
    expect(Array.isArray(sources.sources)).toBe(true);
    expect(sources.sources.length).toBeGreaterThan(0);
    for (const src of sources.sources) {
      expect(src.id).toBeDefined();
      expect(src.name).toBeDefined();
      expect(src.license).toBeDefined();
      expect(src.attributionText).toBeDefined();
      expect(src.url).toBeDefined();
      expect(Array.isArray(src.files)).toBe(true);
    }
    // Harus mencakup OSM, GHS-POP, Copernicus DEM
    const ids = sources.sources.map((s: any) => s.id);
    expect(ids).toContain('osm-base');
    expect(ids).toContain('ghs-pop');
    expect(ids).toContain('copernicus-dem');
  });

  it('inheritance.json valid (kosong untuk fase 1)', () => {
    const inh = readJson<any>('inheritance.json');
    expect(inh.type).toBe('FeatureCollection');
    expect(inh.features).toEqual([]);
  });

  it('zones.json (populasi): valid GeoJSON, CRS 4326, bbox Jabodetabek', () => {
    const zones = readJson<any>('zones.json');
    expect(zones.type).toBe('FeatureCollection');
    expect(zones.features.length).toBeGreaterThan(100000);
    const pops = zones.features.map((f: any) => f.properties.population);
    const totalPop = pops.reduce((a: number, b: number) => a + b, 0);
    expect(totalPop).toBeGreaterThan(80000000);
    const withPop = pops.filter((p: number) => p > 0).length;
    expect(withPop).toBeGreaterThan(10000);
    // Setiap zona memiliki lat/lon dan CRS EPSG:4326 (koordinat dalam range Jabodetabek)
    for (const f of zones.features) {
      expect(f.geometry.type).toBe('Point');
      expect(f.geometry.coordinates.length).toBe(2);
      expect(f.properties.lat).toBeGreaterThanOrEqual(-7.2);
      expect(f.properties.lat).toBeLessThanOrEqual(-5.5);
      expect(f.properties.lon).toBeGreaterThanOrEqual(105.9);
      expect(f.properties.lon).toBeLessThanOrEqual(108.1);
    }
  });

  it('terrain.json (elevasi): valid GeoJSON, elevasi wajar untuk Jabodetabek', () => {
    const terrain = readJson<any>('terrain.json');
    expect(terrain.type).toBe('FeatureCollection');
    expect(terrain.features.length).toBeGreaterThan(10000);
    const elevs = terrain.features.map((f: any) => f.properties.elevationM).filter((e: number) => e != null);
    expect(elevs.length).toBeGreaterThan(0);
    const minE = Math.min(...elevs);
    const maxE = Math.max(...elevs);
    expect(minE).toBeGreaterThan(-100);
    expect(maxE).toBeLessThan(5000); // Gunung Gede ~2958 m
    for (const f of terrain.features) {
      expect(f.geometry.type).toBe('Point');
      expect(f.properties.lat).toBeGreaterThanOrEqual(-7.2);
      expect(f.properties.lat).toBeLessThanOrEqual(-5.5);
      expect(f.properties.lon).toBeGreaterThanOrEqual(105.9);
      expect(f.properties.lon).toBeLessThanOrEqual(108.1);
      expect(f.properties.source).toBe('copernicus');
    }
  });

  it('road.json: valid GeoJSON, fitur jalan banyak', () => {
    const roads = readJson<any>('road.json');
    expect(roads.type).toBe('FeatureCollection');
    expect(roads.features.length).toBeGreaterThan(10000);
    for (const f of roads.features) {
      expect(f.geometry.type).toBe('LineString');
      expect(f.geometry.coordinates.length).toBeGreaterThanOrEqual(2);
      expect(f.properties.highway).toBeDefined();
    }
  });

  it('railway.json: rel existing terlihat, valid GeoJSON', () => {
    const railways = readJson<any>('railway.json');
    expect(railways.type).toBe('FeatureCollection');
    expect(railways.features.length).toBeGreaterThan(100);
    for (const f of railways.features) {
      expect(f.geometry.type).toBe('LineString');
      expect(f.properties.railway).toBeDefined();
    }
  });

  it('building.json: bangunan sebagai titik (centroid) dengan tinggi', () => {
    const buildings = readJson<any>('building.json');
    expect(buildings.type).toBe('FeatureCollection');
    expect(buildings.features.length).toBeGreaterThan(0);
    expect(buildings.features.length).toBeLessThanOrEqual(15000); // dibatasi untuk performa
    for (const f of buildings.features) {
      expect(f.geometry.type).toBe('Point');
      expect(f.geometry.coordinates.length).toBe(2);
      expect(f.properties.heightM).toBeDefined();
      expect(typeof f.properties.heightM).toBe('number');
    }
  });

  it('waterway.json dan landuse.json valid', () => {
    const waterways = readJson<any>('waterway.json');
    expect(waterways.type).toBe('FeatureCollection');
    expect(waterways.features.length).toBeGreaterThan(0);

    const landuse = readJson<any>('landuse.json');
    expect(landuse.type).toBe('FeatureCollection');
    expect(landuse.features.length).toBeGreaterThan(0);
  });

  it('boundary.json: batas administratif valid', () => {
    const boundaries = readJson<any>('boundary.json');
    expect(boundaries.type).toBe('FeatureCollection');
    expect(boundaries.features.length).toBeGreaterThan(0);
  });

  it('Semua file data valid JSON dan dapat dibaca', () => {
    const files = ['meta.json', 'sources.json', 'zones.json', 'terrain.json', 'road.json', 'railway.json', 'building.json', 'waterway.json', 'landuse.json', 'boundary.json', 'inheritance.json'];
    for (const f of files) {
      const full = path.join(DIR, f);
      expect(fs.existsSync(full), `${f} harus ada`).toBe(true);
      expect(() => JSON.parse(fs.readFileSync(full, 'utf8')), `${f} harus valid JSON`).not.toThrow();
    }
  });
});
