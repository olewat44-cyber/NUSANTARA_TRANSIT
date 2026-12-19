// NUSANTARA TRANSIT — src/ui/LoadingIndicator.tsx

export function LoadingIndicator({ visible = false, message = 'Memuat peta...' }: { visible?: boolean; message?: string }) {
  if (!visible) return null;
  return (
    <div
      style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: 100,
        background: 'rgba(255,255,255,0.9)',
        color: '#3a4a40',
        fontSize: 13,
        padding: '10px 16px',
        borderRadius: 8,
        border: '1px solid #d8e0d8',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <div style={{ width: 16, height: 16, border: '2px solid #9CCB93', borderTopColor: '#0F4C81', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <div>{message}</div>
      <style>
        {`@keyframes spin { to { transform: rotate(360deg) } }`}
      </style>
    </div>
  );
}
