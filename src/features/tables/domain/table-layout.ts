import tablesSeed from '../../../../database/init/tables.init.json';
import type { FoundationError } from '../../../core/errors/error-messages';

export interface DiningTable {
  id: string;
  code: string;
  codeNormalized: string;
  name: string;
  row: number;
  column: number;
  sortOrder: number;
  qrToken: string;
  isActive: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TableFormInput {
  code: string;
  name: string;
  row: number;
  column: number;
  sortOrder: number;
}

export type PublicTableResolution =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'valid'; table: DiningTable }
  | { status: 'inactive'; tableName: string }
  | { status: 'invalid' }
  | { status: 'error'; error: FoundationError };

export interface FloorPlanConfig {
  columns: number;
  rows: number;
  entrancePosition: 'bottom';
  entranceLabel: string;
}

export const INITIAL_FLOOR_PLAN: FloorPlanConfig = {
  columns: tablesSeed.layout.columns,
  rows: tablesSeed.layout.rows,
  entrancePosition: 'bottom',
  entranceLabel: tablesSeed.layout.entranceLabel,
};

export const INITIAL_TABLES: readonly DiningTable[] = tablesSeed.tables.map((table) => ({
  ...table,
  codeNormalized: table.code.trim().toUpperCase(),
}));

export function buildTableOrderUrl(origin: string, qrToken: string): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  return `${cleanOrigin}/?token=${encodeURIComponent(qrToken)}`;
}
