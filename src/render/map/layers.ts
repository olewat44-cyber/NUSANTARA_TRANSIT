// NUSANTARA TRANSIT — src/render/map/layers.ts
// Definisi layer peta terpisah dengan toggle, visibility, urutan rendering, LOD berdasarkan zoom.
// Setiap layer: bisa diaktifkan/dinonaktifkan, pengaturan visibility, tidak memuat ulang peta saat toggle.

import type { Map as MapLibreMap } from 'maplibre-gl';

export interface LayerDef {
  id: string;
  type: 'fill' | 'line' | 'circle' | 'symbol';
  source: string;
  sourceLayer?: string;
  paint: Record<string, any>;
  filter?: any[];
  minZoom?: number;
  maxZoom?: number;
  visible: boolean;
  zIndex?: number;
}

// Layer vektor peta dasar (dari data asli OSM/GHS/DEM, hasil preprocessing).
export const BASE_LAYERS: LayerDef[] = [
  {
    id: 'land',
    type: 'fill',
    source: 'base',
    sourceLayer: 'land',
    paint: { 'fill-color': '#F7F9F7' },
    visible: true,
  },
  {
    id: 'water',
    type: 'fill',
    source: 'base',
    sourceLayer: 'water',
    paint: { 'fill-color': '#DDEEF5' },
    minZoom: 6,
    visible: true,
  },
  {
    id: 'vegetation',
    type: 'fill',
    source: 'base',
    sourceLayer: 'vegetation',
    paint: { 'fill-color': '#C9E6C4' },
    minZoom: 6,
    visible: true,
  },
  {
    id: 'landuse',
    type: 'fill',
    source: 'base',
    sourceLayer: 'landuse',
    paint: { 'fill-color': '#E8F3E8' },
    minZoom: 8,
    visible: true,
  },
  {
    id: 'urban',
    type: 'fill',
    source: 'base',
    sourceLayer: 'urban',
    paint: { 'fill-color': '#EDEFEA' },
    minZoom: 8,
    visible: true,
  },
  {
    id: 'admin-boundary',
    type: 'line',
    source: 'base',
    sourceLayer: 'boundary',
    paint: {
      'line-color': '#B0B7C0',
      'line-width': 1,
      'line-dasharray': [2, 2],
      'line-opacity': 0.6,
    },
    minZoom: 4,
    visible: true,
  },
  {
    id: 'road-motorway',
    type: 'line',
    source: 'base',
    sourceLayer: 'roads',
    filter: ['==', 'class', 'motorway'],
    paint: { 'line-color': '#9AA0A5', 'line-width': ['interpolate', ['linear'], ['zoom'], 6, 1.5, 14, 3] },
    minZoom: 6,
    visible: true,
  },
  {
    id: 'road-trunk',
    type: 'line',
    source: 'base',
    sourceLayer: 'roads',
    filter: ['in', 'class', 'trunk', 'primary'],
    paint: { 'line-color': '#A9AEB3', 'line-width': ['interpolate', ['linear'], ['zoom'], 6, 1, 14, 2.5] },
    minZoom: 6,
    visible: true,
  },
  {
    id: 'road-secondary',
    type: 'line',
    source: 'base',
    sourceLayer: 'roads',
    filter: ['in', 'class', 'secondary', 'tertiary', 'residential'],
    paint: { 'line-color': '#B8BDC2', 'line-width': ['interpolate', ['linear'], ['zoom'], 8, 0.5, 14, 1.5] },
    minZoom: 8,
    visible: true,
  },
  {
    id: 'railway-existing',
    type: 'line',
    source: 'base',
    sourceLayer: 'railways',
    paint: {
      'line-color': '#6E7B8B',
      'line-width': ['interpolate', ['linear'], ['zoom'], 6, 1, 14, 3],
      'line-dasharray': [4, 2],
    },
    minZoom: 6,
    visible: true,
  },
  {
    id: 'railway-station',
    type: 'circle',
    source: 'base',
    sourceLayer: 'railway_stations',
    paint: {
      'circle-color': '#0F4C81',
      'circle-radius': ['interpolate', ['linear'], ['zoom'], 6, 3, 14, 6],
      'circle-stroke-color': '#FFFFFF',
      'circle-stroke-width': 1,
    },
    minZoom: 8,
    visible: true,
  },
  {
    id: 'population',
    type: 'circle',
    source: 'base',
    sourceLayer: 'population',
    paint: {
      'circle-color': '#7A9E7A',
      'circle-radius': 2,
      'circle-opacity': 0.5,
    },
    minZoom: 10,
    maxZoom: 16,
    visible: false, // default mati, toggle via layer control
  },
  {
    id: 'elevation',
    type: 'fill',
    source: 'base',
    sourceLayer: 'elevation',
    paint: {
      'fill-color': ['interpolate', ['linear'], ['zoom'], 8, '#E8F3E8', 14, '#C9E6C4'],
      'fill-opacity': 0.4,
    },
    minZoom: 8,
    visible: false,
  },
];

// Layer dinamis dari state engine (rel pemain, stasiun, LAA) — ditanam oleh render saat snapshot berubah.
export const DYNAMIC_LAYER_IDS = {
  playerTrack: 'player-track',
  playerStation: 'player-station',
  playerLaa: 'player-laa',
};

// Terapkan visibility semua layer ke peta.
export function applyLayerVisibility(map: MapLibreMap, visibility: Record<string, boolean>): void {
  for (const [id, vis] of Object.entries(visibility)) {
    try {
      if (map.getLayer(id)) {
        map.setLayoutProperty(id, 'visibility', vis ? 'visible' : 'none');
      }
    } catch (err) {
      // Layer mungkin belum ditambahkan; abaikan, akan dicoba lagi saat inisialisasi.
    }
  }
}

// Tambahkan layer dasar yang belum ada ke peta.
export function ensureBaseLayers(map: MapLibreMap): void {
  for (const def of BASE_LAYERS) {
    if (!map.getLayer(def.id)) {
      try {
        map.addLayer(def as any, def.zIndex ? undefined : undefined);
        // Atur visibility awal.
        map.setLayoutProperty(def.id, 'visibility', def.visible ? 'visible' : 'none');
      } catch (err) {
        console.warn(`[MapEngine] Gagal menambahkan layer ${def.id}:`, err);
      }
    }
  }
}
