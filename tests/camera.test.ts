// NUSANTARA TRANSIT — tests/camera.test.ts
// Tes sinkronisasi kamera dan konversi koordinat. Tidak memerlukan DOM.
import { describe, it, expect } from 'vitest';
import {
  ORIGIN,
  lonLatToMercator,
  mercatorToLonLat,
  lonLatToLocalMeters,
  localMetersToLonLat,
  syncCameraFromMaplibre,
  positionFromLngLat,
  meterInMercatorUnits,
} from '../src/camera/sync';

describe('Camera: konversi koordinat', () => {
  it('ORIGIN adalah pusat Jakarta', () => {
    expect(ORIGIN.lat).toBe(-6.25);
    expect(ORIGIN.lon).toBe(106.85);
  });

  it('lonLatToMercator dan mercatorToLonLat reversible', () => {
    const lon = 106.85;
    const lat = -6.25;
    const m = lonLatToMercator(lon, lat);
    const back = mercatorToLonLat(m.x, m.y);
    expect(back.lon).toBeCloseTo(lon, 5);
    expect(back.lat).toBeCloseTo(lat, 5);
  });

  it('lonLatToLocalMeters: origin -> (0,0,0)', () => {
    const local = lonLatToLocalMeters(ORIGIN.lat, ORIGIN.lon);
    expect(local.x).toBeCloseTo(0, 5);
    expect(local.y).toBeCloseTo(0, 5);
    expect(local.z).toBe(0);
  });

  it('localMetersToLonLat: (0,0) -> origin', () => {
    const back = localMetersToLonLat(0, 0, 0);
    expect(back.lon).toBeCloseTo(ORIGIN.lon, 5);
    expect(back.lat).toBeCloseTo(ORIGIN.lat, 5);
  });

  it('round trip lon/lat -> local meters -> lon/lat', () => {
    const lon = 107.0;
    const lat = -6.2;
    const local = lonLatToLocalMeters(lat, lon);
    const back = localMetersToLonLat(local.x, local.y, local.z);
    expect(back.lon).toBeCloseTo(lon, 4);
    expect(back.lat).toBeCloseTo(lat, 4);
  });

  it('positionFromLngLat mengembalikan posisi dengan elevasi di Y (Three.js up)', () => {
    const pos = positionFromLngLat({ lng: 106.85, lat: -6.25 }, 10);
    expect(pos.x).toBeCloseTo(0, 5);
    expect(pos.z).toBeCloseTo(0, 5); // z = utara
    expect(pos.y).toBe(10); // y = elevasi (Three.js up)
  });

  it('meterInMercatorUnits menghasilkan nilai positif', () => {
    const u = meterInMercatorUnits(-6.25);
    expect(u).toBeGreaterThan(0);
    expect(u).toBeLessThan(1);
  });
});

describe('Camera: syncCameraFromMaplibre', () => {
  it('menetapkan projectionMatrix dan matrixAutoUpdate false pada kamera tiruan', () => {
    const matrix = new Float64Array([
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1,
    ]);
    const camera: any = {
      projectionMatrix: null,
      matrixAutoUpdate: true,
    };
    syncCameraFromMaplibre(matrix, camera);
    expect(camera.matrixAutoUpdate).toBe(false);
    expect(camera.projectionMatrix).toBeDefined();
  });
});
