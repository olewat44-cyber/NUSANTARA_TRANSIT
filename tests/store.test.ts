// NUSANTARA TRANSIT — tests/store.test.ts
// Tes Zustand mapStore. Tidak memerlukan DOM.
import { describe, it, expect } from 'vitest';
import { useMapStore } from '../src/store/mapStore';

describe('Store: mapStore (Zustand)', () => {
  it('default state: mode3d false, loading false, error null, activeRegion jabodetabek', () => {
    const s = useMapStore.getState();
    expect(s.mode3d).toBe(false);
    expect(s.loading).toBe(false);
    expect(s.error).toBe(null);
    expect(s.activeRegion).toBe('jabodetabek');
    expect(s.webgl2Supported).toBe(null);
    expect(s.camera.center).toEqual([106.85, -6.25]);
    expect(s.camera.zoom).toBe(11);
  });

  it('setMode3d mengubah mode', () => {
    useMapStore.setState({ mode3d: true });
    expect(useMapStore.getState().mode3d).toBe(true);
    useMapStore.setState({ mode3d: false });
    expect(useMapStore.getState().mode3d).toBe(false);
  });

  it('toggleLayer membalikkan visibility layer', () => {
    useMapStore.setState({ layerVisibility: { 'railway-existing': true } });
    useMapStore.getState().toggleLayer('railway-existing');
    expect(useMapStore.getState().layerVisibility['railway-existing']).toBe(false);
    useMapStore.getState().toggleLayer('railway-existing');
    expect(useMapStore.getState().layerVisibility['railway-existing']).toBe(true);
  });

  it('setLayerVisibility dan setLayerVisibilityBatch', () => {
    useMapStore.setState({ layerVisibility: {} });
    useMapStore.getState().setLayerVisibility('population', true);
    expect(useMapStore.getState().layerVisibility.population).toBe(true);

    useMapStore.getState().setLayerVisibilityBatch({ water: false, landuse: false });
    expect(useMapStore.getState().layerVisibility.water).toBe(false);
    expect(useMapStore.getState().layerVisibility.landuse).toBe(false);
  });

  it('setCamera mengupdate kamera secara partial', () => {
    useMapStore.setState({ camera: { center: [106.85, -6.25], zoom: 11, pitch: 0, bearing: 0 } });
    useMapStore.getState().setCamera({ zoom: 15, pitch: 30 });
    const cam = useMapStore.getState().camera;
    expect(cam.zoom).toBe(15);
    expect(cam.pitch).toBe(30);
    expect(cam.center).toEqual([106.85, -6.25]); // tidak berubah
  });

  it('setLoading dan setError', () => {
    useMapStore.setState({ loading: true, error: null });
    expect(useMapStore.getState().loading).toBe(true);

    useMapStore.getState().setError('Gagal memuat peta');
    expect(useMapStore.getState().error).toBe('Gagal memuat peta');

    useMapStore.getState().setError(null);
    expect(useMapStore.getState().error).toBe(null);
  });

  it('setActiveRegion dan setWebGL2Supported', () => {
    useMapStore.getState().setActiveRegion('jakarta');
    expect(useMapStore.getState().activeRegion).toBe('jakarta');

    useMapStore.getState().setWebGL2Supported(true);
    expect(useMapStore.getState().webgl2Supported).toBe(true);
  });
});
