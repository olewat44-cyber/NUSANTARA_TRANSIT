// NUSANTARA TRANSIT — engine/commands.ts
// Definisi perintah UI -> engine (lihat TECHNICAL_DESIGN.md §5.1).
// Semua perintah dibawa cmdId. Didefinisikan di types.ts sebagai `Command`.

import type { Command, CommandResult } from './types';

let cmdCounter = 0;

export function nextCmdId(): string {
  return `cmd-${++cmdCounter}`;
}

export function isCommand(value: unknown): value is Command {
  return (
    typeof value === 'object' &&
    value !== null &&
    'type' in value
  );
}

export type { Command, CommandResult };
