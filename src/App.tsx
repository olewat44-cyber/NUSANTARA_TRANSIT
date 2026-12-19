// NUSANTARA TRANSIT — src/App.tsx
// Shell utama aplikasi Phase 1: viewport peta + lapisan kontrol.

import { useState, useEffect } from 'react';
import { MapViewport } from './ui/MapViewport';
import { ErrorIndicator } from './ui/ErrorIndicator';

export function App() {
  const [error, setError] = useState<string | null>(null);

  // Data simulasi awal (placeholder untuk Phase 1: dikosongkan, diisi oleh data preprocessing).
  // Terrain points dan buildings akan diisi dari public/data setelah preprocessing selesai.
  const [terrainPoints, setTerrainPoints] = useState<any[]>([]);
  const [buildings, setBuildings] = useState<any[]>([]);
  const [origin, setOrigin] = useState<{ lat: number; lon: number } | undefined>({ lat: -6.25, lon: 106.85 });

  useEffect(() => {
    // Muat data wilayah statis jika tersedia (best-effort, tidak mem-block render).
    fetch('/data/regions/jabodetabek/meta.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((meta) => {
        if (meta?.center) {
          setOrigin({ lat: meta.center.lat, lon: meta.center.lon });
        }
      })
      .catch(() => {
        // Data belum tersedia (belum preprocessing) — tidak fatal.
      });

    // Muat terrain & buildings jika tersedia.
    Promise.all([
      fetch('/data/regions/jabodetabek/terrain.json')
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      fetch('/data/regions/jabodetabek/building.json')
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ]).then(([terrain, bld]) => {
      if (terrain?.features) {
        setTerrainPoints(
          terrain.features.map((f: any) => ({
            lat: f.properties.lat,
            lon: f.properties.lon,
            elevationM: f.properties.elevationM,
            source: f.properties.source,
          }))
        );
      }
      if (bld?.features) {
        setBuildings(
          bld.features.map((f: any) => ({
            id: f.properties.id,
            lat: f.geometry.coordinates[1],
            lon: f.geometry.coordinates[0],
            heightM: f.properties.heightM,
          }))
        );
      }
    }).catch(() => {});
  }, []);

  return (
    <div style={{ width: '100vw', height: '100vh', margin: 0, background: '#F7F9F7', fontFamily: 'system-ui, sans-serif' }}>
      <MapViewport
        terrainPoints={terrainPoints}
        buildings={buildings}
        origin={origin}
      />
      {error && <ErrorIndicator message={error} onRetry={() => setError(null)} />}
    </div>
  );
}

export default App;
