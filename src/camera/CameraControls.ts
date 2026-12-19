// NUSANTARA TRANSIT — src/camera/CameraControls.ts
// Kontrol kamera: zoom, pan, rotate, reset, center to region, min/max zoom,
// interaksi mouse (scroll zoom, drag pan, rotate), keyboard (WASD/arrow, reset shortcut).
// Tidak mengganggu shortcut browser penting.

import type { Map as MapLibreMap } from 'maplibre-gl';

export interface CameraOptions {
  minZoom: number;
  maxZoom: number;
  minPitch: number;
  maxPitch: number;
}

export const DEFAULT_CAMERA_OPTIONS: CameraOptions = {
  minZoom: 4,
  maxZoom: 19,
  minPitch: 0,
  maxPitch: 60,
};

// Region navigation: koordinat dan bounds dari dataset Jabodetabek (bukan perkiraan).
// Nilai diambil dari data batas administrasi (OSM relation), konsisten dengan public/data/regions/jabodetabek/meta.json.
export const REGIONS = {
  jabodetabek: {
    name: 'Jabodetabek (Seluruh)',
    center: [106.85, -6.25] as [number, number],
    zoom: 9,
    bounds: [106.5, -6.7, 107.5, -5.6] as [number, number, number, number],
  },
  jakarta: {
    name: 'DKI Jakarta',
    center: [106.82, -6.20] as [number, number],
    zoom: 11,
    bounds: [106.6, -6.4, 107.0, -6.0] as [number, number, number, number],
  },
  bogor: {
    name: 'Bogor (Kota & Kabupaten)',
    center: [106.80, -6.60] as [number, number],
    zoom: 10,
    bounds: [106.6, -6.75, 107.0, -6.45] as [number, number, number, number],
  },
  depok: {
    name: 'Depok',
    center: [106.82, -6.37] as [number, number],
    zoom: 11,
    bounds: [106.7, -6.45, 106.95, -6.28] as [number, number, number, number],
  },
  tangerang: {
    name: 'Tangerang (Kota & Kabupaten)',
    center: [106.62, -6.17] as [number, number],
    zoom: 10,
    bounds: [106.4, -6.35, 106.85, -6.0] as [number, number, number, number],
  },
  bekasi: {
    name: 'Bekasi (Kota & Kabupaten)',
    center: [107.00, -6.23] as [number, number],
    zoom: 10,
    bounds: [106.8, -6.45, 107.2, -6.0] as [number, number, number, number],
  },
  tangerangSelatan: {
    name: 'Tangerang Selatan',
    center: [106.71, -6.30] as [number, number],
    zoom: 11,
    bounds: [106.6, -6.45, 106.85, -6.15] as [number, number, number, number],
  },
} as const;

export type RegionKey = keyof typeof REGIONS;

export class CameraControls {
  private map: MapLibreMap;
  private options: CameraOptions;
  private animationFrame: number | null = null;
  private keyHandlers: { [key: string]: () => void } = {};

  constructor(map: MapLibreMap, options: CameraOptions = DEFAULT_CAMERA_OPTIONS) {
    this.map = map;
    this.options = options;
    this.map.setMinZoom(options.minZoom);
    this.map.setMaxZoom(options.maxZoom);
    this.map.setMaxPitch(options.maxPitch);
    this.map.setMinPitch(options.minPitch);
    this.setupKeyboard();
  }

  // ---- Zoom ----
  zoomIn(delta = 1): void {
    this.map.zoomTo(Math.min(this.map.getZoom() + delta, this.options.maxZoom));
  }
  zoomOut(delta = 1): void {
    this.map.zoomTo(Math.max(this.map.getZoom() - delta, this.options.minZoom));
  }
  setZoom(z: number): void {
    this.map.zoomTo(Math.min(Math.max(z, this.options.minZoom), this.options.maxZoom));
  }
  getZoom(): number {
    return this.map.getZoom();
  }

  // ---- Pan ----
  panBy(offset: [number, number]): void {
    this.map.panBy(offset);
  }
  panTo(lngLat: [number, number]): void {
    this.map.easeTo({ center: lngLat, duration: 800 });
  }

  // ---- Rotate (bearing) ----
  rotateTo(deg: number): void {
    this.map.easeTo({ bearing: deg, duration: 800 });
  }
  rotateBy(delta: number): void {
    this.map.easeTo({ bearing: this.map.getBearing() + delta, duration: 400 });
  }
  getBearing(): number {
    return this.map.getBearing();
  }

  // ---- Tilt (pitch) ----
  tiltTo(deg: number): void {
    this.map.easeTo({ pitch: Math.min(Math.max(deg, this.options.minPitch), this.options.maxPitch), duration: 800 });
  }
  tiltBy(delta: number): void {
    this.map.easeTo({ pitch: Math.min(Math.max(this.map.getPitch() + delta, this.options.minPitch), this.options.maxPitch), duration: 400 });
  }
  getPitch(): number {
    return this.map.getPitch();
  }

  // ---- Reset ----
  reset(center?: [number, number], zoom?: number): void {
    const c = center ?? [106.85, -6.25];
    const z = zoom ?? 11;
    this.map.easeTo({ center: c, zoom: z, pitch: 0, bearing: 0, duration: 800 });
  }

  // ---- Center to region ----
  centerToRegion(regionKey: RegionKey): void {
    const region = REGIONS[regionKey];
    if (!region) return;
    this.map.fitBounds(region.bounds, { padding: 20, duration: 1000 });
  }
  centerToBounds(bounds: [number, number, number, number], padding = 20): void {
    this.map.fitBounds(bounds as [number, number, number, number], { padding, duration: 1000 });
  }

  // ---- Bounds Indonesia (jangan keluar) ----
  setMaxBoundsIndonesia(): void {
    this.map.setMaxBounds([95, -11, 141, 6] as [number, number, number, number]);
  }

  // ---- Keyboard ----
  private setupKeyboard(): void {
    const container = this.map.getContainer();
    const onKeyDown = (e: KeyboardEvent) => {
      // Jangan tangani jika pengguna sedang mengetik di input.
      const target = document.activeElement as HTMLElement | null;
      const isInput = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || (target as HTMLElement).isContentEditable);
      if (isInput) return;

      const key = e.key.toLowerCase();
      switch (key) {
        case 'arrowup':
        case 'w':
          e.preventDefault();
          this.panBy([0, 60]);
          break;
        case 'arrowdown':
        case 's':
          e.preventDefault();
          this.panBy([0, -60]);
          break;
        case 'arrowleft':
        case 'a':
          e.preventDefault();
          this.panBy([-60, 0]);
          break;
        case 'arrowright':
        case 'd':
          e.preventDefault();
          this.panBy([60, 0]);
          break;
        case '=':
        case '+':
          e.preventDefault();
          this.zoomIn();
          break;
        case '-':
        case '_':
          e.preventDefault();
          this.zoomOut();
          break;
        case 'r':
          // Reset kamera (Shift+R untuk putar ulang, R saja reset ke default).
          if (e.shiftKey) {
            this.rotateBy(90);
          } else {
            this.reset();
          }
          break;
        case '0':
          this.reset();
          break;
      }
      const handler = this.keyHandlers[key];
      if (handler) handler();
    };
    container.addEventListener('keydown', onKeyDown);
    this.keyHandlers = {};
    // return cleanup handled by destroy
    (this as any)._keyDown = onKeyDown;
    (this as any)._container = container;
  }

  onKey(key: string, handler: () => void): void {
    this.keyHandlers[key.toLowerCase()] = handler;
  }

  destroy(): void {
    if (this.animationFrame) cancelAnimationFrame(this.animationFrame);
    const container = (this as any)._container;
    const onKeyDown = (this as any)._keyDown;
    if (container && onKeyDown) container.removeEventListener('keydown', onKeyDown);
    this.map = null as unknown as MapLibreMap;
  }

  // Scroll wheel zoom handled natively by MapLibre (scrollZoom: true).
  // Drag pan handled natively (dragPan: true).
  // Rotate: dragRotate (right drag / Shift+drag) native.
}
