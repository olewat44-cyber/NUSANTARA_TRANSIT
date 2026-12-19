// NUSANTARA TRANSIT — src/ui/ZoomControls.tsx

import { useMapStore } from '../store/mapStore';

export function ZoomControls() {
  const zoom = useMapStore((s) => s.camera.zoom);
  const setCamera = useMapStore((s) => s.setCamera);

  return (
    <div
      style={{
        position: 'absolute',
        top: 10,
        left: 10,
        zIndex: 40,
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        background: 'rgba(255,255,255,0.9)',
        borderRadius: 6,
        border: '1px solid #d8e0d8',
        padding: 6,
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <button
        onClick={() => setCamera({ zoom: Math.min(zoom + 1, 19) })}
        title="Zoom in (+)"
        style={{
          width: 32, height: 32, border: '1px solid #b8c4c0', background: '#fff', borderRadius: 4,
          cursor: 'pointer', fontWeight: 700, fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >
        +
      </button>
      <button
        onClick={() => setCamera({ zoom: Math.max(zoom - 1, 4) })}
        title="Zoom out (-)"
        style={{
          width: 32, height: 32, border: '1px solid #b8c4c0', background: '#fff', borderRadius: 4,
          cursor: 'pointer', fontWeight: 700, fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >
        −
      </button>
      <div style={{ fontSize: 10, color: '#5a6b7a', textAlign: 'center', userSelect: 'none' }}>{zoom.toFixed(1)}</div>
    </div>
  );
}
