import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { createFoundationError } from '../../../core/errors/error-messages';
import { getFirebaseClients } from '../../../core/firebase/client';
import { vi } from '../../../core/i18n/vi';
import type {
  DiningTable,
  PublicTableResolution,
  TableFormInput,
} from '../domain/table-layout';
import type { TableRepository } from '../domain/table-repository';
import {
  generateOpaqueQrToken,
  mapFirestoreDiningTable,
  mapTableError,
  normalizeTableCode,
  validateTableFormInput,
} from './table-mapper';

type TableAuditAction =
  | 'table.create'
  | 'table.update'
  | 'table.toggle'
  | 'table.rotate_qr'
  | 'table.delete';

function addAuditEventToBatch(
  batch: ReturnType<typeof writeBatch>,
  actorUid: string,
  action: TableAuditAction,
  entityId: string,
  summary: Record<string, unknown>,
) {
  const { firestore } = getFirebaseClients();
  const auditRef = doc(collection(firestore, 'auditEvents'));
  batch.set(auditRef, {
    actorUid,
    actorRole: 'admin',
    action,
    entityType: 'table',
    entityId,
    summary,
    createdAt: serverTimestamp(),
  });
}

async function assertUniqueCode(codeNormalized: string, excludeTableId?: string): Promise<void> {
  const { firestore } = getFirebaseClients();
  const q = query(
    collection(firestore, 'tables'),
    where('codeNormalized', '==', codeNormalized),
  );
  const snap = await getDocs(q);
  const conflict = snap.docs.find((d) => d.id !== excludeTableId);
  if (conflict) {
    throw createFoundationError('TABLE_DUPLICATE_CODE', vi.tables.errors.duplicateCode, {
      retryable: false,
    });
  }
}

export class FirestoreTableRepository implements TableRepository {
  subscribeTables(
    onData: (tables: DiningTable[]) => void,
    onError: (error: unknown) => void,
  ): () => void {
    const { firestore } = getFirebaseClients();
    const q = query(collection(firestore, 'tables'), orderBy('sortOrder', 'asc'));

    return onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs
          .map((d) => mapFirestoreDiningTable(d.id, d.data() as Record<string, unknown>))
          .filter((item): item is DiningTable => item !== null);
        onData(items);
      },
      (err) => {
        onError(mapTableError(err));
      },
    );
  }

  async createTable(input: TableFormInput, actorUid: string): Promise<DiningTable> {
    const validated = validateTableFormInput(input);
    const codeNormalized = normalizeTableCode(validated.code);

    try {
      await assertUniqueCode(codeNormalized);

      const { firestore } = getFirebaseClients();
      const tableRef = doc(collection(firestore, 'tables'));
      const qrToken = generateOpaqueQrToken();
      const batch = writeBatch(firestore);

      batch.set(tableRef, {
        code: validated.code,
        codeNormalized,
        name: validated.name,
        row: validated.row,
        column: validated.column,
        sortOrder: validated.sortOrder,
        qrToken,
        isActive: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      addAuditEventToBatch(batch, actorUid, 'table.create', tableRef.id, {
        code: validated.code,
        name: validated.name,
      });

      await batch.commit();

      return {
        id: tableRef.id,
        code: validated.code,
        codeNormalized,
        name: validated.name,
        row: validated.row,
        column: validated.column,
        sortOrder: validated.sortOrder,
        qrToken,
        isActive: true,
      };
    } catch (error) {
      throw mapTableError(error);
    }
  }

  async updateTable(tableId: string, input: TableFormInput, actorUid: string): Promise<void> {
    const validated = validateTableFormInput(input);
    const codeNormalized = normalizeTableCode(validated.code);

    try {
      await assertUniqueCode(codeNormalized, tableId);

      const { firestore } = getFirebaseClients();
      const tableRef = doc(firestore, 'tables', tableId);
      const snap = await getDoc(tableRef);
      if (!snap.exists()) {
        throw createFoundationError('TABLE_NOT_FOUND', vi.tables.errors.notFound, {
          retryable: false,
        });
      }

      const batch = writeBatch(firestore);
      batch.update(tableRef, {
        code: validated.code,
        codeNormalized,
        name: validated.name,
        row: validated.row,
        column: validated.column,
        sortOrder: validated.sortOrder,
        updatedAt: serverTimestamp(),
      });

      addAuditEventToBatch(batch, actorUid, 'table.update', tableId, {
        code: validated.code,
        name: validated.name,
        row: validated.row,
        column: validated.column,
      });

      await batch.commit();
    } catch (error) {
      throw mapTableError(error);
    }
  }

  async toggleTableActive(tableId: string, isActive: boolean, actorUid: string): Promise<void> {
    try {
      const { firestore } = getFirebaseClients();
      const tableRef = doc(firestore, 'tables', tableId);
      const batch = writeBatch(firestore);

      batch.update(tableRef, {
        isActive,
        updatedAt: serverTimestamp(),
      });

      addAuditEventToBatch(batch, actorUid, 'table.toggle', tableId, { isActive });
      await batch.commit();
    } catch (error) {
      throw mapTableError(error);
    }
  }

  async rotateQrToken(tableId: string, actorUid: string): Promise<string> {
    try {
      const { firestore } = getFirebaseClients();
      const tableRef = doc(firestore, 'tables', tableId);
      const nextToken = generateOpaqueQrToken();
      const batch = writeBatch(firestore);

      batch.update(tableRef, {
        qrToken: nextToken,
        updatedAt: serverTimestamp(),
      });

      addAuditEventToBatch(batch, actorUid, 'table.rotate_qr', tableId, { rotated: true });
      await batch.commit();
      return nextToken;
    } catch (error) {
      throw mapTableError(error);
    }
  }

  async deleteTable(tableId: string, actorUid: string): Promise<void> {
    try {
      const { firestore } = getFirebaseClients();
      const tableRef = doc(firestore, 'tables', tableId);
      const snap = await getDoc(tableRef);
      if (!snap.exists()) {
        throw createFoundationError('TABLE_NOT_FOUND', vi.tables.errors.notFound, {
          retryable: false,
        });
      }

      const data = snap.data() as Record<string, unknown>;
      const batch = writeBatch(firestore);
      batch.delete(tableRef);
      addAuditEventToBatch(batch, actorUid, 'table.delete', tableId, {
        code: data.code ?? '',
        name: data.name ?? '',
      });
      await batch.commit();
    } catch (error) {
      throw mapTableError(error);
    }
  }

  async resolveTableByToken(token: string): Promise<PublicTableResolution> {
    const trimmed = token.trim();
    if (!trimmed) {
      return { status: 'invalid' };
    }

    try {
      const { firestore } = getFirebaseClients();
      const q = query(collection(firestore, 'tables'), where('qrToken', '==', trimmed));
      const snap = await getDocs(q);
      const firstDoc = snap.docs[0];
      if (!firstDoc) {
        return { status: 'invalid' };
      }

      const table = mapFirestoreDiningTable(
        firstDoc.id,
        firstDoc.data() as Record<string, unknown>,
      );
      if (!table) {
        return { status: 'invalid' };
      }

      if (!table.isActive) {
        return { status: 'inactive', tableName: table.name };
      }

      return { status: 'valid', table };
    } catch (error) {
      return { status: 'error', error: mapTableError(error) };
    }
  }
}

export const defaultTableRepository = new FirestoreTableRepository();
