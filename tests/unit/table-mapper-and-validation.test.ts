import { describe, expect, it } from 'vitest';
import {
  generateOpaqueQrToken,
  mapFirestoreDiningTable,
  normalizeTableCode,
  validateTableFormInput,
} from '../../src/features/tables/data/table-mapper';

describe('table mapper and validation', () => {
  it('normalizes table codes and validates form inputs', () => {
    expect(normalizeTableCode('  ban-01 ')).toBe('BAN-01');

    const valid = validateTableFormInput({
      code: ' ban-09 ',
      name: ' Bàn 9 ',
      row: 5,
      column: 1,
      sortOrder: 9,
    });
    expect(valid).toEqual({
      code: 'ban-09',
      name: 'Bàn 9',
      row: 5,
      column: 1,
      sortOrder: 9,
    });

    expect(() =>
      validateTableFormInput({ code: '', name: 'Bàn 9', row: 1, column: 1, sortOrder: 1 }),
    ).toThrow();
    expect(() =>
      validateTableFormInput({ code: 'BAN-09', name: 'Bàn 9', row: 1, column: 5, sortOrder: 1 }),
    ).toThrow();
  });

  it('generates opaque non-sequential QR tokens of at least 16 chars', () => {
    const t1 = generateOpaqueQrToken();
    const t2 = generateOpaqueQrToken();
    expect(t1.length).toBeGreaterThanOrEqual(16);
    expect(t1).not.toBe(t2);
  });

  it('maps valid Firestore table documents and rejects malformed ones', () => {
    const valid = mapFirestoreDiningTable('ban-01', {
      code: 'BAN-01',
      codeNormalized: 'BAN-01',
      name: 'Bàn 1',
      row: 1,
      column: 2,
      sortOrder: 1,
      qrToken: 'nc_qr_1a9e3b7c4d2f4e81a3c001',
      isActive: true,
    });
    expect(valid?.name).toBe('Bàn 1');

    expect(mapFirestoreDiningTable('bad', { code: 'X', qrToken: 'short' })).toBeNull();
  });
});
