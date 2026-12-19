// NUSANTARA TRANSIT — src/render/three/BuildingsInstanced.ts
// Bangunan low-poly dari data OSM, instancing/batching (satu draw call untuk banyak bangunan).
// Tinggi bangunan dari data jika tersedia, else nilai visual default yang terdokumentasi.
// Tidak satu draw call per bangunan.

import * as THREE from 'three';

export interface BuildingFeature {
  id: string;
  lat: number;
  lon: number;
  heightM?: number; // dari data OSM (bagus:roof:height / height)
  footprint?: number[]; // [[lon,lat], ...] atau sederhana [lon, lat]
}

export interface BuildingsInstancedOptions {
  defaultHeightM: number; // dokumentasi: 8 meter (gedung rendah standar)
  maxInstances: number;
  color: number;
  roofColor: number;
  scale: number; // meter per unit lon/lat
}

export class BuildingsInstanced {
  private mesh: THREE.InstancedMesh;
  private dummy = new THREE.Object3D();
  private boxGeo: THREE.BoxGeometry;
  private count = 0;
  private maxInstances: number;
  private instanceData: Array<{ id: string; lat: number; lon: number; height: number }> = [];

  constructor(options: Partial<BuildingsInstancedOptions> = {}) {
    const opt: BuildingsInstancedOptions = {
      defaultHeightM: 8,
      maxInstances: 512,
      color: 0xefebe9,
      roofColor: 0xd9d4cf,
      scale: 1,
      ...options,
    };
    this.maxInstances = opt.maxInstances;

    // Low-poly building: balok sederhana.
    this.boxGeo = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshLambertMaterial({ color: opt.color });
    this.mesh = new THREE.InstancedMesh(this.boxGeo, material, opt.maxInstances);
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mesh.frustumCulled = true;
    this.mesh.visible = true;
  }

  // Set bangunan dari array fitur.
  setBuildings(features: BuildingFeature[], origin: { lat: number; lon: number }): void {
    this.instanceData = [];
    for (const f of features) {
      if (this.instanceData.length >= this.maxInstances) break;
      const h = f.heightM != null && f.heightM > 0 ? f.heightM : 8; // defaultHeightM
      this.instanceData.push({ id: f.id, lat: f.lat, lon: f.lon, height: h });
    }
    this.updateMatrices(origin);
  }

  private updateMatrices(origin: { lat: number; lon: number }): void {
    const { instanceData } = this;
    const count = Math.min(instanceData.length, this.maxInstances);
    this.count = count;

    for (let i = 0; i < count; i++) {
      const b = instanceData[i];
      const dx = (b.lon - origin.lon) * 111320 * Math.cos(origin.lat * Math.PI / 180);
      const dy = (b.lat - origin.lat) * 111320;
      // Posisi: x timur, y naik (ketinggian), z utara (scene up).
      this.dummy.position.set(dx, b.height / 2, dy);
      this.dummy.scale.set(1, Math.max(b.height, 1), 1);
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mesh.count = count;
  }

  // Update posisi bangunan saat origin bergerak (origin rebasing).
  rebase(origin: { lat: number; lon: number }): void {
    this.updateMatrices(origin);
  }

  get object(): THREE.Object3D {
    return this.mesh;
  }

  setVisible(visible: boolean): void {
    this.mesh.visible = visible;
  }

  dispose(): void {
    this.boxGeo.dispose();
    ((this.mesh.material as unknown) as THREE.Material).dispose();
  }

  getCount(): number {
    return this.count;
  }
}

export function createBuildingsInstanced(
  features: BuildingFeature[],
  origin: { lat: number; lon: number },
  options?: Partial<BuildingsInstancedOptions>,
): BuildingsInstanced {
  const b = new BuildingsInstanced(options);
  b.setBuildings(features, origin);
  return b;
}
