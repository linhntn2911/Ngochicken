import { useEffect, useState } from 'react';
import type { FoundationError } from '../../../core/errors/error-messages';
import { defaultTableRepository } from '../data/firestore-table-repository';
import { mapTableError } from '../data/table-mapper';
import type { DiningTable, TableFormInput } from '../domain/table-layout';
import type { TableRepository } from '../domain/table-repository';

export function useAdminTables(actorUid: string, repository: TableRepository = defaultTableRepository) {
  const [tables, setTables] = useState<DiningTable[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FoundationError | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    const unsubscribe = repository.subscribeTables(
      (items) => {
        setTables(items);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(mapTableError(err));
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [repository]);

  async function createTable(input: TableFormInput): Promise<DiningTable> {
    return repository.createTable(input, actorUid);
  }

  async function updateTable(tableId: string, input: TableFormInput): Promise<void> {
    await repository.updateTable(tableId, input, actorUid);
  }

  async function toggleTableActive(tableId: string, isActive: boolean): Promise<void> {
    await repository.toggleTableActive(tableId, isActive, actorUid);
  }

  async function rotateQrToken(tableId: string): Promise<string> {
    return repository.rotateQrToken(tableId, actorUid);
  }

  async function deleteTable(tableId: string): Promise<void> {
    await repository.deleteTable(tableId, actorUid);
  }

  return {
    tables,
    loading,
    error,
    createTable,
    updateTable,
    toggleTableActive,
    rotateQrToken,
    deleteTable,
  };
}
