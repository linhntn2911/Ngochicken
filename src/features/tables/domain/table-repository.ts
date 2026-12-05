import type { DiningTable, PublicTableResolution, TableFormInput } from './table-layout';

export interface TableRepository {
  subscribeTables(
    onData: (tables: DiningTable[]) => void,
    onError: (error: unknown) => void,
  ): () => void;
  createTable(input: TableFormInput, actorUid: string): Promise<DiningTable>;
  updateTable(tableId: string, input: TableFormInput, actorUid: string): Promise<void>;
  toggleTableActive(tableId: string, isActive: boolean, actorUid: string): Promise<void>;
  rotateQrToken(tableId: string, actorUid: string): Promise<string>;
  deleteTable(tableId: string, actorUid: string): Promise<void>;
  resolveTableByToken(token: string): Promise<PublicTableResolution>;
}
