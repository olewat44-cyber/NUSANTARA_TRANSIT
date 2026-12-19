// NUSANTARA TRANSIT — src/store/mapStore.ts
// Zustand: state UI untuk map engine (snapshot, layer visibility, mode 2D/3D, kamera, error).

import { create } from 'zustand';

export interface LayerVisibility {
  [key: string]: boolean;
}

export interface MapState {
  // Mode
  mode3d: boolean;
  setMode3d: (v: boolean) => void;

  // Layer visibility
  layerVisibility: LayerVisibility;
  setLayerVisibility: (id: string, visible: boolean) => void;
  setLayerVisibilityBatch: (vis: LayerVisibility) => void;
  toggleLayer: (id: string) => void;

  // Kamera
  camera: {
    center: [number, number];
    zoom: number;
    pitch: number;
    bearing: number;
  };
  setCamera: (c: Partial<MapState['camera']>) => void;

  // UI status
  loading: boolean;
  error: string | null;
  setLoading: (v: boolean) => void;
  setError: (v: string | null) => void;

  // Debug
  debug: boolean;
  setDebug: (v: boolean) => void;

  // Region aktif
  activeRegion: string | null;
  setActiveRegion: (id: string | null) => void;

  // WebGL2 / 3D support
  webgl2Supported: boolean | null;
  setWebGL2Supported: (v: boolean) => void;
}

const DEFAULT_VISIBILITY: LayerVisibility = {
  land: true,
  water: true,
  vegetation: true,
  landuse: true,
  urban: true,
  'admin-boundary': true,
  'road-motorway': true,
  'road-trunk': true,
  'road-secondary': true,
  'railway-existing': true,
  'railway-station': true,
  population: false,
  elevation: false,
  'player-track': false,
  'player-station': false,
  'player-laa': false,
};

export const useMapStore = create<MapState>((set) => ({
  mode3d: false,
  setMode3d: (v) => set({ mode3d: v }),

  layerVisibility: { ...DEFAULT_VISIBILITY },
  setLayerVisibility: (id, visible) =>
    set((s) => ({ layerVisibility: { ...s.layerVisibility, [id]: visible } })),
  setLayerVisibilityBatch: (vis) =>
    set((s) => ({ layerVisibility: { ...s.layerVisibility, ...vis } })),
  toggleLayer: (id) =>
    set((s) => ({ layerVisibility: { ...s.layerVisibility, [id]: !s.layerVisibility[id] } })),

  camera: { center: [106.85, -6.25], zoom: 11, pitch: 0, bearing: 0 },
  setCamera: (c) => set((s) => ({ camera: { ...s.camera, ...c } })),

  loading: false,
  error: null,
  setLoading: (v) => set({ loading: v }),
  setError: (v) => set({ error: v }),

  debug: false,
  setDebug: (v) => set({ debug: v }),

  activeRegion: 'jabodetabek',
  setActiveRegion: (id) => set({ activeRegion: id }),

  webgl2Supported: null,
  setWebGL2Supported: (v) => set({ webgl2Supported: v }),
}));
