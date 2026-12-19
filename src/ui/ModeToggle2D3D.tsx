// NUSANTARA TRANSIT — src/ui/ModeToggle2D3D.tsx
// Tombol berpindah mode 2D dan pseudo-3D. Fallback 2D otomatis bila WebGL2 tidak tersedia.

import { useMapStore } from '../store/mapStore';

interface ModeToggleProps {
  onToggle: (mode3d: boolean) => void;
  supported: boolean | null; // null = belum diketahui
}

export function ModeToggle2D3D({ onToggle, supported }: ModeToggleProps) {
  const mode3d = useMapStore((s) => s.mode3d);
  const setMode3d = useMapStore((s) => s.setMode3d);

  const handleClick = () => {
    if (supported === false) return; // tidak dapat aktifkan 3D
    const next = !mode3d;
    setMode3d(next);
    onToggle(next);
  };

  return (
    <div
      style={{
        position: 'absolute',
        top: 10,
        right: 10,
        zIndex: 40,
      }}
    >
      <div
        style={{
          display: 'flex', background: 'rgba(255,255,255,0.95)', border: '1px solid #b8c4c0', borderRadius: 6,
          overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', fontFamily: 'system-ui, sans-serif',
        }}
      >
        <button
          onClick={() => { setMode3d(false); onToggle(false); }}
          title="Mode 2D (datar)"
          style={{
            flex: 1, padding: '8px 12px', border: 'none', background: mode3d ? '#fff' : '#e8f3e8',
            color: mode3d ? '#3a4a40' : '#0F4C81', fontWeight: 700, fontSize: 12, cursor: 'pointer',
            borderRight: '1px solid #d8e0d8',
          }}
        >
          2D
        </button>
        <button
          onClick={handleClick}
          title="Mode pseudo-3D"
          disabled={supported === false}
          style={{
            flex: 1, padding: '8px 12px', border: 'none', background: mode3d ? '#e8f3e8' : '#fff',
            color: mode3d ? '#0F4C81' : '#3a4a40', fontWeight: 700, fontSize: 12,
            cursor: supported === false ? 'not-allowed' : 'pointer',
            opacity: supported === false ? 0.5 : 1,
          }}
        >
          3D{potentiallyNotSupported(supported)}
        </button>
      </div>
      {supported === false && (
        <div style={{ marginTop: 4, fontSize: 10, color: '#8b1a1a', textAlign: 'center' }}>
          3D tidak didukung (fallback 2D aktif)
        </div>
      )}
    </div>
  );
}

function potentiallyNotSupported(supported: boolean | null): string {
  if (supported === false) return ' (tidak didukung)';
  if (supported === null) return ' (memeriksa...)';
  return '';
}
