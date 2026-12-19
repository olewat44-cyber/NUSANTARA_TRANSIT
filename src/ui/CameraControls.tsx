// NUSANTARA TRANSIT — src/ui/CameraControls.tsx
// Kontrol kamera React: reset, rotate, tilt, region navigation shortcuts.

import { useMapStore } from '../store/mapStore';

interface CameraControlsProps {
  map: any;
  cameraControls: any; // instance CameraControls dari src/camera/CameraControls
  onReset: () => void;
  onRotate: (deg: number) => void;
  onTilt: (deg: number) => void;
}

export function CameraControlsUI({
  map: _map,
  cameraControls: _cameraControls,
  onReset,
  onRotate,
  onTilt,
}: CameraControlsProps) {
  const mode3d = useMapStore((s) => s.mode3d);

  return (
    <div
      style={{
        position: 'absolute',
        top: 10,
        right: 10,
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
        onClick={onReset}
        title="Reset kamera (R / 0)"
        style={{
          width: 34, height: 32, border: '1px solid #b8c4c0', background: '#fff', borderRadius: 4,
          cursor: 'pointer', fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >
        ↺
      </button>
      <div style={{ display: 'flex', gap: 4 }}>
        <button
          onClick={() => onRotate(90)}
          title="Putar kanan 90°"
          style={{ width: 28, height: 28, border: '1px solid #b8c4c0', background: '#fff', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}
        >
          ↻
        </button>
        <button
          onClick={() => onRotate(-90)}
          title="Putar kiri 90°"
          style={{ width: 28, height: 28, border: '1px solid #b8c4c0', background: '#fff', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}
        >
          ↺
        </button>
      </div>
      {mode3d ? (
        <div style={{ display: 'flex', gap: 4 }}>
          <button
            onClick={() => onTilt(15)}
            title="Tilt naik"
            style={{ width: 28, height: 28, border: '1px solid #b8c4c0', background: '#fff', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}
          >
            ▲
          </button>
          <button
            onClick={() => onTilt(-15)}
            title="Tilt turun"
            style={{ width: 28, height: 28, border: '1px solid #b8c4c0', background: '#fff', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}
          >
            ▼
          </button>
        </div>
      ) : null}
    </div>
  );
}
