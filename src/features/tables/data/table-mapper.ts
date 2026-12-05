import { z } from 'zod';
import { createFoundationError, type FoundationError } from '../../../core/errors/error-messages';
import { vi } from '../../../core/i18n/vi';
import type { DiningTable, TableFormInput } from '../domain/table-layout';

export function normalizeTableCode(code: string): string {
  return code.trim().toUpperCase();
}

export function generateOpaqueQrToken(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return `nc_qr_${globalThis.crypto.randomUUID().replace(/-/g, '')}`;
  }
  const randomPart = `${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
  return `nc_qr_${randomPart.padEnd(20, '0')}`;
}

export const tableFormInputSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, vi.tables.errors.validationCode)
    .max(20, vi.tables.errors.validationCode),
  name: z
    .string()
    .trim()
    .min(1, vi.tables.errors.validationName)
    .max(40, vi.tables.errors.validationName),
  row: z.coerce.number().int().min(1, vi.tables.errors.validationPosition).max(20),
  column: z.coerce.number().int().min(1, vi.tables.errors.validationPosition).max(4),
  sortOrder: z.coerce.number().int().min(1, vi.tables.errors.validationPosition),
});

export function validateTableFormInput(input: TableFormInput): TableFormInput {
  const parsed = tableFormInputSchema.safeParse(input);
  if (!parsed.success) {
    const firstMessage = parsed.error.issues[0]?.message ?? vi.tables.errors.validationCode;
    throw createFoundationError('TABLE_VALIDATION_ERROR', firstMessage, { retryable: false });
  }
  return parsed.data;
}

export function mapFirestoreDiningTable(
  id: string,
  data: Record<string, unknown> | undefined,
): DiningTable | null {
  if (!data) return null;

  const code = typeof data.code === 'string' ? data.code.trim() : '';
  const name = typeof data.name === 'string' ? data.name.trim() : '';
  const qrToken = typeof data.qrToken === 'string' ? data.qrToken.trim() : '';
  const row = typeof data.row === 'number' ? data.row : Number(data.row);
  const column = typeof data.column === 'number' ? data.column : Number(data.column);
  const sortOrder = typeof data.sortOrder === 'number' ? data.sortOrder : Number(data.sortOrder);
  const isActive = data.isActive;

  if (
    !code ||
    !name ||
    qrToken.length < 16 ||
    !Number.isInteger(row) ||
    !Number.isInteger(column) ||
    !Number.isInteger(sortOrder) ||
    typeof isActive !== 'boolean'
  ) {
    return null;
  }

  return {
    id,
    code,
    codeNormalized:
      typeof data.codeNormalized === 'string'
        ? data.codeNormalized
        : normalizeTableCode(code),
    name,
    row,
    column,
    sortOrder,
    qrToken,
    isActive,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

export function mapTableError(error: unknown): FoundationError {
  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    'userMessage' in error
  ) {
    return error as FoundationError;
  }

  const firebaseCode =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';

  if (firebaseCode === 'permission-denied') {
    return createFoundationError('TABLE_ACCESS_DENIED', vi.tables.errors.accessDenied, {
      retryable: false,
    });
  }

  return createFoundationError('TABLE_NETWORK_ERROR', vi.tables.errors.networkError, {
    retryable: true,
    cause: error,
  });
}
