// NUSANTARA TRANSIT — src/render/three/ThreeRenderer.tsx
// React component yang memasang Three.js custom layer ke MapLibre.
// Mengelola siklus hidup: inisialisasi saat 3D aktif, pembuangan saat kembali 2D atau unmount.
// Fallback 2D otomatis bila inisialisasi gagal.

import { useEffect, useRef, useCallback } from 'react';
import type { Map as MapLibreMap } from 'maplibre-gl';
import * as THREE from 'three';
import { ThreeCustomLayer } from './ThreeCustomLayer';
import { TerrainMesh, createTerrainFromPoints } from './TerrainMesh';
import { BuildingsInstanced, createBuildingsInstanced, type BuildingFeature } from './BuildingsInstanced';

export interface ThreeRendererProps {
  map: MapLibreMap | null;
  enabled: boolean; // true saat mode 3D aktif
  terrainPoints?: any[]; // {lat, lon, elevationM}
  buildings?: BuildingFeature[];
  origin?: { lat: number; lon: number };
  onError?: (err: unknown) => void;
  onReady?: (layer: ThreeCustomLayer) => void;
}

export function ThreeRenderer(props: ThreeRendererProps) {
  const layerRef = useRef<ThreeCustomLayer | null>(null);
  const terrainRef = useRef<TerrainMesh | null>(null);
  const buildingsRef = useRef<BuildingsInstanced | null>(null);

  const { map, enabled, terrainPoints, buildings, origin, onError, onReady } = props;

  const addLighting = useCallback((scene: THREE.Scene) => {
    const ambient = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambient);
    const dir = new THREE.DirectionalLight(0xffffff, 0.8);
    dir.position.set(50, 100, 50);
    dir.castShadow = false; // kualitas rendah: tanpa bayangan
    scene.add(dir);
  }, []);

  useEffect(() => {
    if (!enabled || !map) {
      // Nonaktifkan / buang layer.
      if (layerRef.current) {
        try {
          map?.removeLayer('three-trains');
        } catch {}
        layerRef.current.destroy();
        layerRef.current = null;
      }
      return;
    }

    try {
      const layer = new ThreeCustomLayer({
        map,
        onError: (err) => {
          onError?.(err);
        },
        onInit: (_renderer, scene, _camera) => {
          addLighting(scene);

          // Terrain dari DEM.
          if (terrainPoints && terrainPoints.length > 0) {
            const terrain = createTerrainFromPoints(terrainPoints as any, {
              widthSegments: 24,
              heightSegments: 24,
              elevationScale: 1,
              color: 0xe8f3e8,
            });
            layer.addObject('terrain', terrain.object);
            terrainRef.current = terrain;
          }

          // Bangunan instanced.
          if (buildings && buildings.length > 0 && origin) {
            const b = createBuildingsInstanced(buildings, origin, {
              defaultHeightM: 8,
              maxInstances: 512,
              color: 0xefebe9,
            });
            layer.addObject('buildings', b.object);
            buildingsRef.current = b;
          }

          onReady?.(layer);
        },
      });
      layerRef.current = layer;

      // Tambahkan custom layer ke MapLibre (hanya sekali).
      try {
        if (!map.getLayer('three-trains')) {
          map.addLayer({
            id: 'three-trains',
            type: 'custom',
            renderingMode: '3d',
            onAdd: (m: MapLibreMap, gl: WebGLRenderingContext) => layer.onAdd(m, gl),
            render: (gl: WebGLRenderingContext, matrix: number[]) => layer.render(gl, matrix),
          } as any);
        }
      } catch (err) {
        onError?.(err);
      }

      return () => {
        try {
          map?.removeLayer('three-trains');
        } catch {}
        layer.destroy();
        layerRef.current = null;
      };
    } catch (err) {
      onError?.(err);
      onError?.(err);
    }
  }, [enabled, map, terrainPoints, buildings, origin, onError, onReady, addLighting]);

  // Sinkronisasi: saat kamera MapLibre berubah, custom layer render otomatis lewat MapLibre.
  // Tidak perlu loop sendiri.

  // Update bangunan saat origin bergerak.
  useEffect(() => {
    if (buildingsRef.current && origin) {
      buildingsRef.current.rebase(origin);
    }
  }, [origin, buildings]);

  return null; // Three.js menggambar di canvas MapLibre, tidak perlu elemen DOM sendiri.
}

export { ThreeCustomLayer };
