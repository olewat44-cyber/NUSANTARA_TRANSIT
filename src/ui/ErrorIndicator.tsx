// NUSANTARA TRANSIT — src/ui/ErrorIndicator.tsx

export function ErrorIndicator({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div
      style={{
        position: 'absolute',
        top: 10,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 60,
        background: '#fdecea',
        color: '#8b1a1a',
        fontSize: 12,
        padding: '8px 12px',
        borderRadius: 4,
        border: '1px solid #f4c2c2',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        fontFamily: 'system-ui, sans-serif',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        maxWidth: 420,
        overflow: 'hidden',
      }}
    >
      <span style={{ fontWeight: 700 }}>Error:</span> {message}
      {onRetry && (
        <button
          onClick={onRetry}
          style={{
            background: '#8b1a1a',
            color: '#fff',
            border: 'none',
            borderRadius: 3,
            padding: '2px 8px',
            fontSize: 11,
            cursor: 'pointer',
            marginLeft: 8,
          }}
        >
          Coba lagi
        </button>
      )}
    </div>
  );
}
