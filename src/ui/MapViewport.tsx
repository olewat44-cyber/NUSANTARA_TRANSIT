// NUSANTARA TRANSIT — src/ui/MapViewport.tsx
// Viewport peta utama: gabungkan MapLibre, Three.js, kamera, kontrol UI, layer, atribut, indikator.

import { useEffect, useRef, useState, useCallback } from 'react';
import { MapLibreMap, DEFAULT_CENTER, DEFAULT_ZOOM } from '../render/map/MapLibreMap';
import { applyLayerVisibility, ensureBaseLayers } from '../render/map/layers';
import { ThreeRenderer } from '../render/three/ThreeRenderer';
import { CameraControls } from '../camera/CameraControls';
import { useMapStore } from '../store/mapStore';
import { ZoomControls } from './ZoomControls';
import { CameraControlsUI } from './CameraControls';
import { LayerControl } from './LayerControl';
import { RegionNavigation } from './RegionNavigation';
import { Attribution } from './Attribution';
import { ModeToggle2D3D } from './ModeToggle2D3D';
import { LoadingIndicator } from './LoadingIndicator';
import { ErrorIndicator } from './ErrorIndicator';
import { DebugInfo } from './DebugInfo';

interface MapViewportProps {
  terrainPoints?: any[];
  buildings?: any[];
  origin?: { lat: number; lon: number };
}

export function MapViewport({ terrainPoints, buildings, origin }: MapViewportProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [mapInstance, setMapInstance] = useState<any>(null);
  const [camCtrl, setCamCtrl] = useState<any>(null);
  const [webgl2Supported, setWebgl2Supported] = useState<boolean | null>(null);
  const [fps, setFps] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const mode3d = useMapStore((s) => s.mode3d);
  const setMode3d = useMapStore((s) => s.setMode3d);
  const layerVisibility = useMapStore((s) => s.layerVisibility);
  const camera = useMapStore((s) => s.camera);
  const setCamera = useMapStore((s) => s.setCamera);
  const setError = useMapStore((s) => s.setError);
  const setLoadingStore = useMapStore((s) => s.setLoading);
  const setWebgl2SupportedStore = useMapStore((s) => s.setWebGL2Supported);

  // Deteksi WebGL2.
  useEffect(() => {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    const supported = !!gl;
    setWebgl2Supported(supported);
    setWebgl2SupportedStore(supported);
  }, [setWebgl2SupportedStore]);

  // Inisialisasi kamera kontrol setelah peta siap.
  const handleMapLoad = useCallback((map: any) => {
    setMapInstance(map);
    setLoading(false);
    setLoadingStore(false);
    const ctrl = new CameraControls(map, {
      minZoom: 4,
      maxZoom: 19,
      minPitch: 0,
      maxPitch: mode3d ? 60 : 0,
    });
    setCamCtrl(ctrl);
    // Terapkan visibility awal.
    ensureBaseLayers(map);
    applyLayerVisibility(map, layerVisibility);
    // FPS monitoring sederhana.
    let last = performance.now();
    let frames = 0;
    const tick = (time: number) => {
      frames++;
      if (time - last >= 1000) {
        setFps(frames);
        frames = 0;
        last = time;
      }
      if (mapInstance) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [mode3d, layerVisibility, setLoadingStore, mapInstance]);

  // Sinkronisasi kamera state ke MapLibre saat berubah.
  useEffect(() => {
    if (!mapInstance) return;
    mapInstance.easeTo({
      center: camera.center as [number, number],
      zoom: camera.zoom,
      pitch: mode3d ? camera.pitch : 0,
      bearing: camera.bearing,
      duration: 0,
    });
  }, [mapInstance, camera, mode3d]);

  // Jika mode3d berubah, atur maxPitch dan inisialisasi ulang kamera kontrol.
  useEffect(() => {
    if (!mapInstance || !camCtrl) return;
    mapInstance.setMaxPitch(mode3d ? 60 : 0);
    if (!mode3d) {
      mapInstance.easeTo({ pitch: 0, duration: 400 });
    }
  }, [mapInstance, camCtrl, mode3d]);

  if (!mapInstance) {
    // Tampilkan placeholder sementara peta belum siap.
    return (
      <div
        ref={mapContainerRef}
        style={{
          width: '100%', height: '100%', position: 'relative', background: '#F7F9F7',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >
        <LoadingIndicator visible={loading} message="Memuat peta..." />
      </div>
    );
  }

  return (
    <div
      ref={mapContainerRef}
      style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden', background: '#F7F9F7' }}
    >
      <MapLibreMap
        bounds={camera.center}
        zoom={camera.zoom}
        minZoom={4}
        maxZoom={19}
        pitch={mode3d ? camera.pitch : 0}
        bearing={camera.bearing}
        onLoad={handleMapLoad}
        onError={(err) => {
          setLoadError(err instanceof Error ? err.message : String(err));
          setError(err instanceof Error ? err.message : String(err));
        }}
        layerVisibility={layerVisibility}
        enabled
      />
      {loadError && <ErrorIndicator message={loadError} />}
      <LoadingIndicator visible={loading} message="Memuat peta..." />
      <Attribution compact />
      <ZoomControls />
      <CameraControlsUI
        map={mapInstance}
        cameraControls={camCtrl}
        onReset={() => {
          mapInstance.easeTo({ center: DEFAULT_CENTER as [number, number], zoom: DEFAULT_ZOOM, pitch: 0, bearing: 0, duration: 800 });
          setCamera({ center: DEFAULT_CENTER as [number, number], zoom: DEFAULT_ZOOM, pitch: 0, bearing: 0 });
        }}
        onRotate={(deg) => {
          mapInstance.easeTo({ bearing: (mapInstance.getBearing() || 0) + deg, duration: 400 });
          setCamera({ bearing: (mapInstance.getBearing() || 0) + deg });
        }}
        onTilt={(deg) => {
          const next = Math.min(Math.max((mapInstance.getPitch() || 0) + deg, 0), 60);
          mapInstance.easeTo({ pitch: next, duration: 400 });
          setCamera({ pitch: next });
        }}
      />
      <LayerControl />
      <RegionNavigation map={mapInstance} cameraControls={camCtrl} />
      <ModeToggle2D3D
        onToggle={(v) => {
          setMode3d(v);
          if (mapInstance) {
            mapInstance.setMaxPitch(v ? 60 : 0);
            if (!v) mapInstance.easeTo({ pitch: 0, duration: 400 });
            setCamera({ pitch: v ? (camera.pitch || 0) : 0 });
          }
        }}
        supported={webgl2Supported}
      />
      <ThreeRenderer
        map={mapInstance}
        enabled={mode3d && webgl2Supported !== false}
        terrainPoints={terrainPoints}
        buildings={buildings}
        origin={origin}
        onError={(err) => {
          setError(err instanceof Error ? err.message : String(err));
          // Fallback 2D otomatis.
          setMode3d(false);
          if (mapInstance) mapInstance.setMaxPitch(0);
        }}
      />
      <DebugInfo visible={false} stats={{ fps, layers: Object.keys(layerVisibility).length }} />
    </div>
  );
}
