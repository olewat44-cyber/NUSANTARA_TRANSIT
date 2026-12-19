// NUSANTARA TRANSIT — src/render/three/ThreeCustomLayer.ts
// Three.js sebagai custom layer MapLibre (CustomLayerInterface, renderingMode: '3d').
// Pola resmi MapLibre: kamera Three.js memakai matriks identitas, proyeksi dari matriks MapLibre.
// Tidak ada loop requestAnimationFrame sendiri; MapLibre memanggil render per frame.
// Fallback 2D otomatis bila WebGL2 tidak tersedia atau inisialisasi gagal.

import * as THREE from 'three';
import type { Map as MapLibreMap } from 'maplibre-gl';
import { syncCameraFromMaplibre, positionFromLngLat, meterInMercatorUnits } from '../../camera/sync';

export interface ThreeCustomLayerOptions {
  map: MapLibreMap;
  onError?: (err: unknown) => void;
  onInit?: (renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) => void;
}

export class ThreeCustomLayer {
  private map: MapLibreMap;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.Camera;
  private initialized = false;
  private destroyed = false;
  private onError?: (err: unknown) => void;
  private onInit?: (renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) => void;
  private objects: Map<string, THREE.Object3D> = new Map();

  constructor(options: ThreeCustomLayerOptions) {
    this.map = options.map;
    this.onError = options.onError;
    this.onInit = options.onInit;
    this.init();
  }

  private init(): void {
    try {
      const gl = (this.map.getCanvas() as HTMLCanvasElement).getContext('webgl2', {
        alpha: true,
        antialias: true,
        premultipliedAlpha: false,
      });
      if (!gl) {
        throw new Error('WebGL2 tidak tersedia — fallback 2D');
      }

      this.renderer = new THREE.WebGLRenderer({
        canvas: this.map.getCanvas() as HTMLCanvasElement,
        context: gl,
        antialias: true,
        alpha: true,
        premultipliedAlpha: false,
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.autoClear = false;

      this.scene = new THREE.Scene();
      this.camera = new THREE.Camera();
      this.camera.matrixAutoUpdate = false;

      this.initialized = true;
      this.onInit?.(this.renderer, this.scene, this.camera);
    } catch (err) {
      this.initialized = false;
      this.onError?.(err);
    }
  }

  // CustomLayerInterface onAdd
  onAdd(map: MapLibreMap, gl: WebGLRenderingContext): void {
    // Inisialisasi ulang dengan konteks GL MapLibre bila belum.
    if (!this.initialized) {
      try {
        this.renderer = new THREE.WebGLRenderer({
          canvas: map.getCanvas() as HTMLCanvasElement,
          context: gl as WebGL2RenderingContext,
          antialias: true,
          alpha: true,
          premultipliedAlpha: false,
        });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.autoClear = false;
        this.scene = new THREE.Scene();
        this.camera = new THREE.Camera();
        this.camera.matrixAutoUpdate = false;
        this.initialized = true;
        this.onInit?.(this.renderer, this.scene, this.camera);
      } catch (err) {
        this.onError?.(err);
      }
    }
  }

  // CustomLayerInterface render
  render(_gl: WebGLRenderingContext, matrix: number[]): void {
    if (!this.initialized || this.destroyed) return;
    try {
      // Sinkronisasi kamera Three.js dengan matriks proyeksi MapLibre.
      syncCameraFromMaplibre(matrix, this.camera);

      this.renderer.state.reset();
      this.renderer.render(this.scene, this.camera);
      this.map.triggerRepaint(); // minta frame berikutnya agar animasi halus
    } catch (err) {
      this.onError?.(err);
    }
  }

  // Kustom: tambahkan objek ke scene.
  addObject(id: string, obj: THREE.Object3D): void {
    if (this.objects.has(id)) this.removeObject(id);
    this.scene.add(obj);
    this.objects.set(id, obj);
  }

  removeObject(id: string): void {
    const obj = this.objects.get(id);
    if (obj) {
      this.scene.remove(obj);
      this.objects.delete(id);
      this.disposeObject(obj);
    }
  }

  getObject(id: string): THREE.Object3D | undefined {
    return this.objects.get(id);
  }

  // Konversi lngLat ke posisi Three.js (meter lokal).
  toPosition(lngLat: { lng: number; lat: number }, altitudeMeters = 0): THREE.Vector3 {
    return positionFromLngLat(lngLat, altitudeMeters);
  }

  // Skala model menurut latitude (meterInMercatorCoordinateUnits).
  scaleUnits(lat: number): number {
    return meterInMercatorUnits(lat);
  }

  // Resize renderer saat ukuran jendela berubah.
  resize(): void {
    if (!this.initialized) return;
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  destroy(): void {
    this.destroyed = true;
    this.objects.forEach((obj) => this.disposeObject(obj));
    this.objects.clear();
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer = null as unknown as THREE.WebGLRenderer;
    }
    this.scene = null as unknown as THREE.Scene;
    this.camera = null as unknown as THREE.Camera;
    this.initialized = false;
  }

  private disposeObject(obj: THREE.Object3D): void {
    obj.traverse((child) => {
      if ((child as THREE.Mesh).geometry) (child as THREE.Mesh).geometry.dispose();
      if ((child as THREE.Mesh).material) {
        const mat = (child as THREE.Mesh).material as THREE.Material | THREE.Material[];
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else mat.dispose();
      }
    });
  }

  get isInitialized(): boolean {
    return this.initialized;
  }
}
