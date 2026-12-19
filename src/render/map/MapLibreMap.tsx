// NUSANTARA TRANSIT — src/render/map/MapLibreMap.tsx
// Peta vektor 2D dengan MapLibre GL JS: kamera (center/zoom/bearing/pitch),
// layer vektor, region navigation, kontrol interaksi, fallback 2D.

import { useEffect, useRef, useState } from 'react';
import { Map, LngLatBounds } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { baseStyle } from './style';
import { applyLayerVisibility, ensureBaseLayers } from './layers';

export interface MapLibreMapProps {
  bounds: [number, number]; // [lon, lat] awal (Jakarta)
  zoom?: number;
  minZoom?: number;
  maxZoom?: maxZoomType;
  pitch?: number;
  bearing?: number;
  onLoad?: (map: Map) => void;
  onError?: (err: unknown) => void;
  layerVisibility?: Record<string, boolean>;
  enabled?: boolean; // false = nonaktifkan peta (fallback 2D off / error)
}

type maxZoomType = number;

const DEFAULT_BOUNDS_INDONESIA: [number, number, number, number] = [95, -11, 141, 6]; // [minLon, minLat, maxLon, maxLat]
const DEFAULT_CENTER: [number, number] = [106.85, -6.25]; // Jakarta
const DEFAULT_ZOOM = 11;

// Referensi ke instance peta yang aktif (digunakan oleh CameraControls melalui hook).
let currentMapInstance: Map | null = null;

export function MapLibreMap(props: MapLibreMapProps) {
  const mapRef = useRef<Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const {
    bounds = DEFAULT_CENTER,
    zoom = DEFAULT_ZOOM,
    minZoom = 4,
    maxZoom = 19,
    pitch = 0,
    bearing = 0,
    onLoad,
    onError,
    layerVisibility,
    enabled = true,
  } = props;

  useEffect(() => {
    if (!enabled || !containerRef.current) return;
    if (mapRef.current) return; // sudah diinisialisasi

    try {
      const map = new Map({
        container: containerRef.current,
        style: baseStyle(),
        center: bounds as [number, number],
        zoom,
        minZoom,
        maxZoom,
        pitch,
        bearing,
        interactive: true,
        dragRotate: true,
        touchPitch: false,
        touchZoomRotate: false,
        scrollZoom: true,
        dragPan: true,
        keyboard: true,
        attributionControl: true,
        preserveDrawingBuffer: false,
      });

      mapRef.current = map;
      currentMapInstance = map;

      map.once('load', () => {
        setLoadError(null);
        // Batas kamera Indonesia.
        try {
          map.setMaxBounds(new LngLatBounds(DEFAULT_BOUNDS_INDONESIA as [number, number, number, number]));
        } catch (e) {
          console.warn('[MapEngine] setMaxBounds gagal', e);
        }
        // Pastikan layer dasar ada dan visibility diterapkan.
        ensureBaseLayers(map);
        if (layerVisibility) {
          applyLayerVisibility(map, layerVisibility);
        }
        onLoad?.(map);
      });

      map.on('error', (err) => {
        console.error('[MapEngine] MapLibre error:', err);
        setLoadError(err instanceof Error ? err.message : String(err));
        onError?.(err);
      });

      return () => {
        map.remove();
        mapRef.current = null;
        if (currentMapInstance === map) currentMapInstance = null;
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setLoadError(msg);
      onError?.(err);
    }
  }, [enabled, zoom, minZoom, maxZoom, pitch, bearing, onLoad, onError, layerVisibility]);

  // Terapkan visibility layer saat berubah (tidak memuat ulang peta).
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !layerVisibility) return;
    applyLayerVisibility(map, layerVisibility);
  }, [layerVisibility]);

  // Metode publik untuk kontrol kamera dari luar (digunakan via ref oleh CameraControls).
  useEffect(() => {
    if (!mapRef.current) return;
    // Tidak ada yang perlu dilakukan di sini; kontrol lewat ref.
  }, []);

  if (loadError) {
    return (
      <div
        ref={containerRef}
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#F7F9F7',
          color: '#5A6B7A',
          fontFamily: 'system-ui, sans-serif',
          fontSize: 14,
        }}
      >
        Peta gagal dimuat: {loadError}
      </div>
    );
  }

  return <div ref={containerRef} style={{ width: '100%', height: '100%', position: 'relative' }} />;
}

// Hook untuk expose map instance ke CameraControls (via ref callback pattern sederhana).
export function useMapInstance(): Map | null {
  return currentMapInstance;
}

export { DEFAULT_CENTER, DEFAULT_ZOOM, DEFAULT_BOUNDS_INDONESIA };
