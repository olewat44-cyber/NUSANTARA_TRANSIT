// NUSANTARA TRANSIT — src/ui/RegionNavigation.tsx
// Navigasi wilayah: zoom ke Jabodetabek / Jakarta / Bogor / Depok / Tangerang / Bekasi.
// Koordinat dan bounds dari dataset, bukan koordinat perkiraan.

import { useMapStore } from '../store/mapStore';
import { REGIONS, type RegionKey } from '../camera/CameraControls';

const REGION_LABELS: Record<RegionKey, string> = {
  jabodetabek: 'Jabodetabek (Seluruh)',
  jakarta: 'DKI Jakarta',
  bogor: 'Bogor',
  depok: 'Depok',
  tangerang: 'Tangerang',
  bekasi: 'Bekasi',
  tangerangSelatan: 'Tangerang Selatan',
};

interface RegionNavigationProps {
  map: any;
  cameraControls: any;
}

export function RegionNavigation({ map: _map, cameraControls }: RegionNavigationProps) {
  const activeRegion = useMapStore((s) => s.activeRegion);
  const setActiveRegion = useMapStore((s) => s.setActiveRegion);

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 10,
        left: 10,
        zIndex: 40,
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <div
        style={{
          background: 'rgba(255,255,255,0.95)', border: '1px solid #b8c4c0', borderRadius: 6,
          padding: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)', display: 'inline-block',
        }}
      >
        <div style={{ fontWeight: 700, fontSize: 12, marginBottom: 6, color: '#3a4a40' }}>
          Navigasi Wilayah
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1px)', gap: 4 }}>
          {Object.entries(REGIONS).map(([key]) => {
            const active = activeRegion === key;
            return (
              <button
                key={key}
                onClick={() => {
                  setActiveRegion(key as RegionKey);
                  cameraControls.centerToRegion(key as RegionKey);
                }}
                style={{
                  width: '100%', padding: '6px 8px', borderRadius: 4,
                  background: active ? '#0F4C81' : '#fff', color: active ? '#fff' : '#3a4a40',
                  fontSize: 11, cursor: 'pointer', textAlign: 'left',
                  border: active ? '1px solid #0F4C81' : '1px solid #d8e0d8',
                }}
              >
                {REGION_LABELS[key as RegionKey]}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
