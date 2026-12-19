// NUSANTARA TRANSIT — tests/engine.test.ts
// Tes engine: waktu (time), simpan (save). Tidak memerlukan DOM.
import { describe, it, expect } from 'vitest';
import {
  createRng, rngNext, rngRange, rngInt,
  tickToDate, isWeekend, getSeason,
  createInitialTime, advanceTime, setSpeed, setPaused,
} from '../src/engine/time';
import { CURRENT_SCHEMA_VERSION } from '../src/engine/save';

describe('Engine: waktu (SYS-01)', () => {
  it('createRng menghasilkan state dengan s0 dan s1', () => {
    const rng = createRng(12345);
    expect(rng.s0).toBeDefined();
    expect(rng.s1).toBeDefined();
  });

  it('rngNext menghasilkan nilai dalam [0,1)', () => {
    const rng = createRng(42);
    for (let i = 0; i < 100; i++) {
      const v = rngNext(rng);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it('rngRange menghasilkan nilai dalam [min, max)', () => {
    const rng = createRng(7);
    for (let i = 0; i < 50; i++) {
      const v = rngRange(rng, 10, 20);
      expect(v).toBeGreaterThanOrEqual(10);
      expect(v).toBeLessThan(20);
    }
  });

  it('rngInt menghasilkan bilangan bulat dalam [min, max]', () => {
    const rng = createRng(99);
    for (let i = 0; i < 50; i++) {
      const v = rngInt(rng, 1, 6);
      expect(Number.isInteger(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(1);
      expect(v).toBeLessThanOrEqual(6);
    }
  });

  it('tickToDate: 1 tick = 6 detik, tanggal deterministik', () => {
    const d0 = tickToDate(0);
    expect(d0.year).toBe(1);
    expect(d0.month).toBe(1);
    expect(d0.day).toBe(1);
    expect(d0.hour).toBe(0);
    expect(d0.minute).toBe(0);

    const d1 = tickToDate(1);
    expect(d1.minute).toBe(0); // 6 detik = 0 menit 6 detik, menit masih 0
    expect(d1.hour).toBe(0);
  });

  it('isWeekend: hari 6, 7, 13, 14... adalah akhir pekan', () => {
    expect(isWeekend(6)).toBe(true);
    expect(isWeekend(7)).toBe(true);
    expect(isWeekend(13)).toBe(true);
    expect(isWeekend(14)).toBe(true);
    expect(isWeekend(1)).toBe(false);
    expect(isWeekend(5)).toBe(false);
  });

  it('getSeason: musim hujan bulan >= 11 atau <= 3', () => {
    expect(getSeason(11)).toBe('hujan');
    expect(getSeason(12)).toBe('hujan');
    expect(getSeason(1)).toBe('hujan');
    expect(getSeason(2)).toBe('hujan');
    expect(getSeason(3)).toBe('hujan');
    expect(getSeason(4)).toBe('kemarau');
    expect(getSeason(10)).toBe('kemarau');
  });

  it('createInitialTime default: paused, speed 1, season kemarau', () => {
    const time = createInitialTime({ seed: 1 });
    expect(time.totalTick).toBe(0);
    expect(time.speed).toBe(1);
    expect(time.paused).toBe(true);
    expect(time.season).toBe('kemarau');
    expect(time.isMonthClose).toBe(false);
  });

  it('createInitialTime tanpa seed menggunakan default', () => {
    const time = createInitialTime();
    expect(time.totalTick).toBe(0);
    expect(time.speed).toBe(1);
  });

  it('advanceTime saat paused tidak menambah tick', () => {
    const time = createInitialTime({ seed: 1, paused: true });
    const result = advanceTime(time, 10);
    expect(result.ticksRun).toBe(0);
    expect(result.time.totalTick).toBe(0);
  });

  it('advanceTime berjalan tick saat tidak paused (dtRealSec=1, capped at 0.25s -> 15 detik permainan -> 2 tick)', () => {
    const time = createInitialTime({ seed: 1, paused: false });
    const result = advanceTime(time, 1); // 1 detik real, tapi dt capped 0.25 -> 15 detik permainan -> 2 tick
    expect(result.ticksRun).toBe(2);
    expect(result.time.totalTick).toBe(2);
  });

  it('setSpeed dan setPaused mengembalikan object baru', () => {
    const time = createInitialTime({ seed: 1 });
    const faster = setSpeed(time, 4);
    expect(faster.speed).toBe(4);
    expect(time.speed).toBe(1); // asli tidak berubah (immutable)

    const unpaused = setPaused(time, false);
    expect(unpaused.paused).toBe(false);
    expect(time.paused).toBe(true);
  });

  it('CURRENT_SCHEMA_VERSION = 1', () => {
    expect(CURRENT_SCHEMA_VERSION).toBe(1);
  });
});
