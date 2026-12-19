// NUSANTARA TRANSIT — engine/snapshot.ts
// Definisi snapshot engine -> UI (lihat TECHNICAL_DESIGN.md §5.2).
// Hanya data biasa (plain data), tidak ada kelas/Map.

import type { Snapshot } from './types';

// Kosong / awal.
export function emptySnapshot(): Snapshot {
  return {
    tick: 0,
    date: { year: 1, month: 1, day: 1, hour: 0, minute: 0 },
    speed: 1,
    paused: true,
    isWeekend: false,
    season: 'kemarau',
    cash: 0,
    debt: 0,
    networkVersion: 0,
    stationVersion: 0,
    segments: [],
    stations: [],
    trains: [],
    events: [],
    regions: [],
  };
}

export type { Snapshot };
