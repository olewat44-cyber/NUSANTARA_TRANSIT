// NUSANTARA TRANSIT — engine/save/index.ts (SYS-13, dasar)
// Serialisasi state, versi, checksum (hitung main thread), validasi invariant dasar.
// Tidak ada DOM di sini (kecuali crypto.subtle yang tersedia di worker/main modern).

import type { GameState } from '../types';

export const CURRENT_SCHEMA_VERSION = 1;

export interface SaveMeta {
  slot: string;
  kind: 'manual' | 'auto' | 'quick';
  name: string;
  createdAt: string;
  updatedAt: string;
  gameDate: string;
  mode: string;
  difficulty: string;
  playTimeSec: number;
  schemaVersion: number;
  checksum: string;
  sizeBytes: number;
}

export interface SaveRecord {
  meta: SaveMeta;
  state: GameState;
}

// FNV-1a 64-bit fallback bila crypto.subtle tidak tersedia.
export function fnv1a64(input: string): string {
  let hash = BigInt('0xcbf29ce484222325');
  for (let i = 0; i < input.length; i++) {
    hash ^= BigInt(input.charCodeAt(i));
    hash = (hash * BigInt('0x100000001b3')) & BigInt('0xffffffffffffffff');
  }
  return hash.toString(16).padStart(16, '0');
}

export async function computeChecksum(jsonText: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(jsonText));
    const arr = new Uint8Array(buf);
    return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return fnv1a64(jsonText);
}

export function serialize(state: GameState): string {
  return JSON.stringify(state, null, 2);
}

export function deserialize(jsonText: string): { ok: boolean; state?: GameState; errors?: string[] } {
  const errors: string[] = [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch (err) {
    return { ok: false, errors: [`JSON parse gagal: ${err instanceof Error ? err.message : String(err)}`] };
  }

  const state = parsed as GameState;
  if (!state || typeof state !== 'object') {
    return { ok: false, errors: ['State bukan objek'] };
  }

  if (state.schemaVersion === undefined) {
    errors.push('schemaVersion hilang');
  } else if (state.schemaVersion > CURRENT_SCHEMA_VERSION) {
    errors.push(
      `schemaVersion ${state.schemaVersion} lebih baru dari yang didukung ${CURRENT_SCHEMA_VERSION}`,
    );
  }

  if (!state.time) errors.push('time hilang');
  if (!state.network) errors.push('network hilang');
  if (!state.stations) errors.push('stations hilang');
  if (!Array.isArray(state.stations)) errors.push('stations bukan array');
  if (!Array.isArray(state.network?.segments)) errors.push('network.segments bukan array');

  // INV-01: totalTick bilangan bulat >= 0
  if (state.time && (typeof state.time.totalTick !== 'number' || state.time.totalTick < 0)) {
    errors.push('INV-01: totalTick tidak valid');
  }

  // INV-11: kas/utang adalah angka hingga
  const eco = state.economy;
  if (eco && (typeof eco.cash !== 'number' || !isFinite(eco.cash))) {
    errors.push('INV-11: cash tidak valid');
  }
  if (eco && (typeof eco.debt !== 'number' || !isFinite(eco.debt))) {
    errors.push('INV-11: debt tidak valid');
  }

  return { ok: errors.length === 0, state: errors.length === 0 ? state : undefined, errors };
}

export function validateState(state: GameState): string[] {
  const errors: string[] = [];
  if (state.time.totalTick < 0) errors.push('INV-01: totalTick < 0');
  if (!Number.isFinite(state.economy.cash) || !Number.isFinite(state.economy.debt)) {
    errors.push('INV-11: nilai keuangan tidak hingga');
  }
  // ID unik segmen
  const segIds = state.network.segments.map((s) => s.id);
  if (new Set(segIds).size !== segIds.length) errors.push('INV-13: ID segmen duplikat');
  // ID unik stasiun
  const stIds = state.stations.map((s) => s.id);
  if (new Set(stIds).size !== stIds.length) errors.push('INV-13: ID stasiun duplikat');
  return errors;
}
