// NUSANTARA TRANSIT — src/ui/Attribution.tsx
// Atribusi sumber data dengan benar (GDD §2.1, TD §12.1).
// Minimal: OSM contributors, Copernicus (notis © DLR/Airbus), GHS-POP (Pesaresi dkk. 2024, © European Union).

export function Attribution({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className="nt-attribution"
      style={{
        position: 'absolute',
        bottom: compact ? 8 : 10,
        left: compact ? 8 : 10,
        zIndex: 50,
        background: 'rgba(255,255,255,0.85)',
        color: '#5a6b7a',
        fontSize: compact ? 10 : 11,
        padding: compact ? '4px 6px' : '6px 8px',
        borderRadius: 4,
        border: '1px solid #d8e0d8',
        boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
        lineHeight: 1.35,
        maxWidth: compact ? 260 : 340,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}
    >
      <div style={{ fontWeight: 700, marginBottom: 2, color: '#3a4a40' }}>{compact ? 'Sumber data' : 'Sumber data peta'}</div>
      <div style={{ fontSize: compact ? 9.5 : 10.5 }}>&copy; OpenStreetMap contributors (ODbL 1.0)</div>
      <div style={{ fontSize: compact ? 9.5 : 10.5, marginTop: 2 }}>
        &copy; DLR e.V. 2010-2014 and &copy; Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA
      </div>
      <div style={{ fontSize: compact ? 9.5 : 10.5, marginTop: 2 }}>
        GHS-POP R2023A &copy; European Union (EC JRC, CC BY 4.0); Pesaresi dkk. (2024), DOI 10.1080/17538947.2024.2390454
      </div>
    </div>
  );
}
