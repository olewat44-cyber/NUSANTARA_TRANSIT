// NUSANTARA TRANSIT — engine/time/index.ts (SYS-01)
// Waktu dan loop simulasi: tick tetap 6 detik permainan, akumulator,
// kecepatan 0.5x-8x, jeda, kalender 24 jam/30 hari/12 bulan, akhir pekan,
// musim, penutupan bulan, RNG ber-seed.
// Tidak ada DOM, React, MapLibre, Three.js, atau IndexedDB di sini.

import type {
  GameSpeed,
  GameTime,
  RngState,
  SandboxOptions,
  GameMeta,
} from '../types';

export const TICK_GAME_SEC = 6; // 1 tick = 6 detik permainan
export const TICKS_PER_REAL_SEC_AT_1X = 10;
export const DAY_GAME_SEC = 24 * 60 * 60; // 86.400
export const HOUR_GAME_SEC = 3600;
export const MINUTE_GAME_SEC = 60;
export const MONTH_GAME_DAYS = 30;
export const MONTH_GAME_TICKS = MONTH_GAME_DAYS * (DAY_GAME_SEC / TICK_GAME_SEC); // 432.000
export const YEAR_GAME_TICKS = MONTH_GAME_TICKS * 12; // 5.184.000

// Mulberry32 PRNG (32-bit, deterministik, sederhana).
export function createRng(seed: number): RngState {
  // xorshift128+ sederhana, di-seed dari `seed`.
  let s0 = (seed >>> 0) || 1;
  let s1 = 0x9e3779b9;
  return { s0, s1 };
}

export function rngNext(rng: RngState): number {
  // xorshift128+ -> [0,1)
  const s0 = rng.s0 >>> 0;
  let s1 = rng.s1 >>> 0;
  s1 ^= s1 << 23;
  s1 ^= s1 >>> 17;
  s1 ^= s0;
  s1 ^= s0 >>> 26;
  rng.s0 = s1;
  rng.s1 = (s0 + s1) >>> 0;
  return ((rng.s1 >>> 0) + 0.5) / 4294967296;
}

export function rngRange(rng: RngState, min: number, max: number): number {
  return min + rngNext(rng) * (max - min);
}

export function rngInt(rng: RngState, min: number, max: number): number {
  return Math.floor(min + rngNext(rng) * (max - min + 1));
}

// Konversi totalTick -> tanggal permainan.
export function tickToDate(totalTick: number) {
  const totalSec = totalTick * TICK_GAME_SEC;
  const year = 1 + Math.floor(totalSec / (DAY_GAME_SEC * MONTH_GAME_DAYS * 12));
  const remYear = totalSec % (DAY_GAME_SEC * MONTH_GAME_DAYS * 12);
  const month = 1 + Math.floor(remYear / (DAY_GAME_SEC * MONTH_GAME_DAYS));
  const remMonth = remYear % (DAY_GAME_SEC * MONTH_GAME_DAYS);
  const day = 1 + Math.floor(remMonth / DAY_GAME_SEC);
  const remDay = remMonth % DAY_GAME_SEC;
  const hour = Math.floor(remDay / HOUR_GAME_SEC);
  const remHour = remDay % HOUR_GAME_SEC;
  const minute = Math.floor(remHour / MINUTE_GAME_SEC);
  return { year, month, day, hour, minute };
}

// Akhir pekan: Hari 6, 7, 13, 14, 20, 21, 27, 28 (hari mod 7 ∈ {6, 0}).
export function isWeekend(day: number): boolean {
  const m = day % 7;
  return m === 6 || m === 0;
}

// Musim hujan = bulan >= 11 atau bulan <= 3.
export function getSeason(month: number): 'hujan' | 'kemarau' {
  return month >= 11 || month <= 3 ? 'hujan' : 'kemarau';
}

export function isMonthClose(totalTick: number): boolean {
  return totalTick > 0 && totalTick % MONTH_GAME_TICKS === 0;
}

export interface NewGameTimeOpts {
  seed: number;
  speed?: GameSpeed;
  paused?: boolean;
  sandbox?: Partial<SandboxOptions>;
  meta?: Partial<GameMeta>;
}

export function createInitialTime(opts: Partial<NewGameTimeOpts> = {}): GameTime {
  const speed: GameSpeed = opts.speed ?? 1;
  return {
    totalTick: 0,
    speed,
    paused: opts.paused ?? true,
    accumulatorGameSec: 0,
    date: tickToDate(0),
    isWeekend: false,
    season: 'kemarau',
    isMonthClose: false,
  };
}

export function advanceTime(
  time: GameTime,
  dtRealSec: number,
): { time: GameTime; ticksRun: number } {
  if (time.paused) {
    return { time, ticksRun: 0 };
  }

  const dt = Math.min(dtRealSec, 0.25); // batas 250 ms per langkah
  time.accumulatorGameSec += dt * time.speed * 60; // detik permainan

  let ticksRun = 0;
  const maxTicksPerCall = 64; // pengaman
  while (
    time.accumulatorGameSec >= TICK_GAME_SEC &&
    ticksRun < maxTicksPerCall
  ) {
    time.totalTick += 1;
    time.accumulatorGameSec -= TICK_GAME_SEC;
    ticksRun += 1;
  }

  const date = tickToDate(time.totalTick);
  time.date = date;
  time.isWeekend = isWeekend(date.day);
  time.season = getSeason(date.month);
  time.isMonthClose = isMonthClose(time.totalTick);

  return { time, ticksRun };
}

export function setSpeed(time: GameTime, speed: GameSpeed): GameTime {
  return { ...time, speed };
}

export function setPaused(time: GameTime, paused: boolean): GameTime {
  return { ...time, paused };
}

export function defaultSandbox(): SandboxOptions {
  return {
    unlimitedMoney: true,
    customMoney: 160,
    operationalRisk: true,
    disasters: true,
    disasterMultiplier: 1,
    disruptionMultiplier: 1,
    passengerMultiplier: 1,
    subsidy: true,
    allRegionsUnlocked: false,
    freeExpansion: false,
    autoResume: false,
    instantConstruction: false,
    costCalculated: true,
    maxSpeed: 8,
  };
}

export function defaultMeta(): GameMeta {
  return { mode: 'sandbox', difficulty: 'normal', company: 'Nusantara Transit' };
}

export type { GameSpeed, GameTime, RngState };
