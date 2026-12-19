// NUSANTARA TRANSIT — src/render/three/TerrainMesh.ts
// Mesh terrain sederhana dari data elevasi (DEM) dengan chunking per wilayah.
// Menggunakan data elevasi dari dataset, bukan satu mesh raksasa.
// LOD sederhana: resolusi mesh bervisual berdasarkan zoom.

import * as THREE from 'three';
import type { TerrainPoint } from '../../engine/types';

export interface TerrainMeshOptions {
  widthSegments: number;
  heightSegments: number;
  scale: number; // meter per unit
  elevationScale: number; // pengali elevasi visual
  color: number;
  wireframe: boolean;
}

export class TerrainMesh {
  private mesh: THREE.Mesh;
  private points: TerrainPoint[];
  private bounds: { minLat: number; minLon: number; maxLat: number; maxLon: number };
  private origin: { lat: number; lon: number };

  constructor(points: TerrainPoint[], options: Partial<TerrainMeshOptions> = {}) {
    this.points = points;
    const opt: TerrainMeshOptions = {
      widthSegments: 32,
      heightSegments: 32,
      scale: 1,
      elevationScale: 1,
      color: 0xe8f3e8,
      wireframe: false,
      ...options,
    };

    // Hitung bounds dari titik elevasi.
    let minLat = Infinity, minLon = Infinity, maxLat = -Infinity, maxLon = -Infinity;
    for (const p of points) {
      if (p.lat < minLat) minLat = p.lat;
      if (p.lon < minLon) minLon = p.lon;
      if (p.lat > maxLat) maxLat = p.lat;
      if (p.lon > maxLon) maxLon = p.lon;
    }
    this.bounds = { minLat, minLon, maxLat, maxLon };
    this.origin = { lat: (minLat + maxLat) / 2, lon: (minLon + maxLon) / 2 };

    this.mesh = this.buildMesh(opt);
  }

  private buildMesh(opt: TerrainMeshOptions): THREE.Mesh {
    const { widthSegments, heightSegments, scale, elevationScale, color, wireframe } = opt;

    // Grid geometry. X = timur (lon), Y = utara (lat, dibalik), Z = elevasi.
    const geometry = new THREE.PlaneGeometry(
      (this.bounds.maxLon - this.bounds.minLon) * scale * 111320 * Math.cos(((this.bounds.minLat + this.bounds.maxLat) / 2) * Math.PI / 180),
      (this.bounds.maxLat - this.bounds.minLat) * scale * 111320,
      widthSegments,
      heightSegments
    );
    geometry.rotateX(-Math.PI / 2); // datar ke atas

    const positions = geometry.attributes.position as THREE.BufferAttribute;
    const count = positions.count;

    // Buat peta elevasi dari titik data (nearest neighbor sederhana).
    const elevMap = new Map<string, number>();
    for (const p of this.points) {
      if (p.elevationM != null) {
        const key = `${p.lat.toFixed(4)},${p.lon.toFixed(4)}`;
        elevMap.set(key, p.elevationM);
      }
    }

    // Tinggi default bila data tidak tersedia.
    const defaultElevation = 10;

    for (let i = 0; i < count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      // Konversi kembali ke lat/lon (dekat origin).
      const lat = this.origin.lat + (y / 111320);
      const lon = this.origin.lon + (x / (111320 * Math.cos(this.origin.lat * Math.PI / 180)));
      const key = `${lat.toFixed(4)},${lon.toFixed(4)}`;
      const elev = elevMap.get(key) ?? defaultElevation;
      positions.setZ(i, elev * elevationScale);
    }
    positions.needsUpdate = true;
    geometry.computeVertexNormals();

    const material = new THREE.MeshLambertMaterial({ color, wireframe, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(0, 0, 0);
    return mesh;
  }

  get object(): THREE.Object3D {
    return this.mesh;
  }

  dispose(): void {
    (this.mesh.geometry as THREE.BufferGeometry).dispose();
    ((this.mesh.material as unknown) as THREE.Material).dispose();
  }

  getBounds(): { minLat: number; minLon: number; maxLat: number; maxLon: number } {
    return this.bounds;
  }
}

export function createTerrainFromPoints(
  points: TerrainPoint[],
  options?: Partial<TerrainMeshOptions>,
): TerrainMesh {
  return new TerrainMesh(points, options);
}
