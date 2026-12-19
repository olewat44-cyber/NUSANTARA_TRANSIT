// NUSANTARA TRANSIT — engine/world/index.ts (SYS-02, dasar)
// Antarmuka data statis wilayah, zona, medan, batas administrasi.
// Data dimuat dari public/data/ (asset statis), bukan tile server publik.

import type { RegionData, Zone, TerrainPoint, InheritanceStation } from '../types';

export interface WorldData {
  region: RegionData | null;
  loading: boolean;
  error: string | null;
}

export const DEFAULT_REGION_ID = 'jabodetabek';

// Muat data wilayah dari file JSON statis.
// Fungsi ini dikembalikan promise agar bisa dipakai main thread atau worker (fetch tersedia di main).
export async function loadRegionData(
  regionId: string,
  basePath = '/data/regions',
): Promise<WorldData> {
  try {
    const res = await fetch(`${basePath}/${regionId}/meta.json`);
    if (!res.ok) {
      throw new Error(`Gagal memuat meta wilayah ${regionId}: ${res.status}`);
    }
    const meta = await res.json();

    const [zonesRes, terrainRes, inheritanceRes] = await Promise.all([
      fetch(`${basePath}/${regionId}/zones.json`),
      fetch(`${basePath}/${regionId}/terrain.json`),
      fetch(`${basePath}/${regionId}/inheritance.json`).catch(() =>
        new Response(JSON.stringify({ features: [] })),
      ),
    ]);

    const zones: Zone[] = (await zonesRes.json()).features ?? [];
    const terrain: TerrainPoint[] = (await terrainRes.json()).features ?? [];
    const inheritance: InheritanceStation[] =
      (await inheritanceRes.json()).features ?? [];

    const region: RegionData = {
      id: regionId,
      name: meta.name ?? regionId,
      bounds: meta.bounds,
      center: meta.center,
      zones,
      terrainPoints: terrain,
      inheritanceStations: inheritance,
      metadata: {
        populationSource: meta.populationSource ?? '-',
        elevationSource: meta.elevationSource ?? '-',
        osmSource: meta.osmSource ?? '-',
        dataVersion: meta.dataVersion ?? '1.0.0',
        processedAt: meta.processedAt ?? new Date().toISOString(),
      },
    };

    return { region, loading: false, error: null };
  } catch (err) {
    return {
      region: null,
      loading: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

// Hitung bounding box gabungan dari zona.
export function boundsOfZones(zones: Zone[]): { minLat: number; minLon: number; maxLat: number; maxLon: number } | null {
  if (zones.length === 0) return null;
  let minLat = Infinity, minLon = Infinity, maxLat = -Infinity, maxLon = -Infinity;
  for (const z of zones) {
    if (z.lat < minLat) minLat = z.lat;
    if (z.lon < minLon) minLon = z.lon;
    if (z.lat > maxLat) maxLat = z.lat;
    if (z.lon > maxLon) maxLon = z.lon;
  }
  return { minLat, minLon, maxLat, maxLon };
}

// Cari zona terdekat ke titik (haversine sederhana).
export function nearestZone(zones: Zone[], lat: number, lon: number): Zone | null {
  if (zones.length === 0) return null;
  let best: Zone | null = null;
  let bestD = Infinity;
  for (const z of zones) {
    const d = Math.hypot(z.lat - lat, z.lon - lon);
    if (d < bestD) {
      bestD = d;
      best = z;
    }
  }
  return best;
}
