// NUSANTARA TRANSIT — src/ui/LayerControl.tsx
// Kontrol layer: toggle visibility per layer, panel dapat dibuka/ditutup.

import React from 'react';
import { useMapStore } from '../store/mapStore';

interface LayerItem {
  id: string;
  label: string;
}

const LAYERS: LayerItem[] = [
  { id: 'land', label: 'Daratan' },
  { id: 'water', label: 'Perairan' },
  { id: 'vegetation', label: 'Vegetasi' },
  { id: 'landuse', label: 'Lahan Hijau' },
  { id: 'urban', label: 'Kawasan Perkotaan' },
  { id: 'admin-boundary', label: 'Batas Administratif' },
  { id: 'road-motorway', label: 'Jalan Tol' },
  { id: 'road-trunk', label: 'Jalan Utama' },
  { id: 'road-secondary', label: 'Jalan Sekunder' },
  { id: 'railway-existing', label: 'Rel Existing' },
  { id: 'railway-station', label: 'Stasiun Rel' },
  { id: 'population', label: 'Populasi (zona)' },
  { id: 'elevation', label: 'Elevasi' },
];

export function LayerControl() {
  const layerVisibility = useMapStore((s) => s.layerVisibility);
  const toggleLayer = useMapStore((s) => s.toggleLayer);
  const setLayerVisibility = useMapStore((s) => s.setLayerVisibility);

  const [open, setOpen] = React.useState(false);

  return (
    <div
      style={{
        position: 'absolute',
        top: 50,
        left: 10,
        zIndex: 40,
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <button
        onClick={() => setOpen(!open)}
        title="Kontrol layer"
        style={{
          background: '#fff', border: '1px solid #b8c4c0', borderRadius: 4, padding: '6px 10px',
          cursor: 'pointer', fontSize: 12, color: '#3a4a40', display: 'flex', alignItems: 'center', gap: 6,
        }}
      >
        {open ? '▲' : '▼'} Layer
      </button>
      {open && (
        <div
          style={{
            background: 'rgba(255,255,255,0.95)', border: '1px solid #b8c4c0', borderRadius: 6,
            marginTop: 6, padding: 10, boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
            maxHeight: 360, overflowY: 'auto', width: 220,
          }}
        >
          <div style={{ fontWeight: 700, fontSize: 12, marginBottom: 8, color: '#3a4a40', borderBottom: '1px solid #e2e8e2', paddingBottom: 4 }}>
            Visibilitas Layer
          </div>
          {LAYERS.map((l) => {
            const vis = layerVisibility[l.id] ?? true;
            return (
              <div
                key={l.id}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '4px 6px', borderRadius: 4, cursor: 'pointer', fontSize: 12,
                  color: '#3a4a40', marginBottom: 4,
                  background: vis ? 'transparent' : '#f2f6f2',
                  userSelect: 'none',
                }}
                onClick={() => toggleLayer(l.id)}
                title={l.label}
              >
                <span>{l.label}</span>
                <span style={{ fontWeight: 700, color: vis ? '#0F4C81' : '#b8c4c0' }}>{vis ? 'ON' : 'OFF'}</span>
              </div>
            );
          })}
          <div style={{ marginTop: 8, borderTop: '1px solid #e2e8e2', paddingTop: 6, display: 'flex', gap: 6 }}>
            <button
              onClick={() => {
                LAYERS.forEach((l) => setLayerVisibility(l.id, true));
              }}
              style={{ flex: 1, padding: '4px 6px', fontSize: 11, border: '1px solid #b8c4c0', background: '#fff', borderRadius: 3, cursor: 'pointer' }}
            >
              Semua ON
            </button>
            <button
              onClick={() => {
                LAYERS.forEach((l) => setLayerVisibility(l.id, false));
              }}
              style={{ flex: 1, padding: '4px 6px', fontSize: 11, border: '1px solid #b8c4c0', background: '#fff', borderRadius: 3, cursor: 'pointer' }}
            >
              Semua OFF
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
