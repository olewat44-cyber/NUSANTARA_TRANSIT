// NUSANTARA TRANSIT — src/camera/sync.ts
// Sinkronisasi kamera MapLibre <-> Three.js custom layer.
// Konversi koordinat: lat/lon <-> Web Mercator <-> meter lokal (origin rebasing).
// Precision pada area geografis luas diatasi dengan origin rebasing di pusat Jakarta.

import * as THREE from 'three';

// Konstanta Web Mercator.
const ORIGIN_SHIFT = 2 * Math.PI * 6378137 / 2; // ~20037508.34

// Origin rebasing: pusat Jakarta sebagai (0,0,0) di scene Three.js.
export const ORIGIN = { lat: -6.25, lon: 106.85 };

export function lonLatToMercator(lon: number, lat: number): { x: number; y: number } {
  const x = (lon * ORIGIN_SHIFT) / 180;
  let y = Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360));
  y = (ORIGIN_SHIFT * y) / Math.PI;
  return { x, y };
}

export function mercatorToLonLat(x: number, y: number): { lon: number; lat: number } {
  const lon = (x * 180) / ORIGIN_SHIFT;
  const lat = ((2 * Math.atan(Math.exp((y * Math.PI) / ORIGIN_SHIFT)) - Math.PI / 2) * 180) / Math.PI;
  return { lon, lat };
}

// Konversi lat/lon -> meter lokal relatif terhadap origin.
export function lonLatToLocalMeters(lat: number, lon: number): { x: number; y: number; z: number } {
  const { x: ox, y: oy } = lonLatToMercator(ORIGIN.lon, ORIGIN.lat);
  const { x, y } = lonLatToMercator(lon, lat);
  return { x: x - ox, y: oy - y, z: 0 }; // Y dibalik agar utara ke atas (scene)
}

// Konversi meter lokal -> lat/lon.
export function localMetersToLonLat(x: number, y: number, _z: number): { lat: number; lon: number } {
  const { x: ox, y: oy } = lonLatToMercator(ORIGIN.lon, ORIGIN.lat);
  return mercatorToLonLat(x + ox, oy - y);
}

// Buat matriks proyeksi Three.js dari matriks MapLibre (polana resmi CustomLayerInterface).
// m: Float64Array[16] dari maplibre render(gl, matrix).
// camera: THREE.Camera (digunakan di custom layer render).
export function syncCameraFromMaplibre(matrix: Float64Array | number[], camera: THREE.Camera): void {
  const m = new THREE.Matrix4().fromArray(matrix as any);
  // Rotasi X -90 derajat dan skala (1,1,-1) seperti dokumentasi MapLibre/Three.js.
  const l = new THREE.Matrix4()
    .makeRotationX(-Math.PI / 2)
    .multiply(new THREE.Matrix4().makeScale(1, 1, -1));
  camera.projectionMatrix = m.multiply(l);
  camera.matrixAutoUpdate = false;
}

// Posisi model 3D dari lngLat + altitude (meter).
// Konvensi Three.js: x timur, y ke atas (elevasi), z utara.
export function positionFromLngLat(lngLat: { lng: number; lat: number }, altitudeMeters = 0): THREE.Vector3 {
  const { x, y } = lonLatToLocalMeters(lngLat.lat, lngLat.lng);
  return new THREE.Vector3(x, altitudeMeters, y); // x timur, y elevasi, z utara
}

// Hitung meter per unit Mercator untuk skala model (meterInMercatorCoordinateUnits).
export function meterInMercatorUnits(lat: number): number {
  // Approximasi: 1 derajat lintang ≈ 111320 meter; skala bervariasi dengan cos(lat).
  return 1 / (Math.cos((lat * Math.PI) / 180) * 111320);
}
