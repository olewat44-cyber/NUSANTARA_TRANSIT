// NUSANTARA TRANSIT — src/ui/DebugInfo.tsx
// Informasi performa/debug untuk development (FPS, draw calls, visible features, RAM).

export function DebugInfo({ visible = false, stats }: { visible?: boolean; stats?: Record<string, number | string> }) {
  if (!visible) return null;
  const rows = stats ? Object.entries(stats).map(([k, v]) => (
    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
      <span>{k}</span>
      <span>{String(v)}</span>
    </div>
  )) : [<div key="none">Tidak ada statistik tersedia</div>];
  return (
    <div
      style={{
        position: 'absolute',
        top: 10,
        right: 10,
        zIndex: 60,
        background: 'rgba(255,255,255,0.9)',
        color: '#3a4a40',
        fontSize: 11,
        padding: '8px 10px',
        borderRadius: 4,
        border: '1px solid #d8e0d8',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        fontFamily: 'ui-monospace, SFMono-Regular, monospace',
        lineHeight: 1.5,
        maxWidth: 300,
        overflow: 'hidden',
      }}
    >
      <div style={{ fontWeight: 700, marginBottom: 4, color: '#0F4C81' }}>Debug (development)</div>
      {rows}
    </div>
  );
}
