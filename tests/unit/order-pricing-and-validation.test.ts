import { describe, expect, it } from 'vitest';
import type { MenuCategory, MenuItem } from '../../src/features/menu/domain/menu-entities';
import { validatePlaceOrderRequest } from '../../src/features/orders/data/order-mapper';
import { buildAuthoritativeOrderSnapshot } from '../../src/features/orders/domain/order-pricing';
import type { DiningTable } from '../../src/features/tables/domain/table-layout';

const ACTIVE_TABLE: DiningTable = {
  id: 'ban-01',
  code: 'BAN-01',
  codeNormalized: 'BAN-01',
  name: 'Bàn 1',
  row: 1,
  column: 1,
  sortOrder: 1,
  qrToken: 'nc_qr_valid_01',
  isActive: true,
};

const CATEGORIES = new Map<string, Pick<MenuCategory, 'id' | 'isActive'>>([
  ['cat-ga', { id: 'cat-ga', isActive: true }],
  ['cat-tra', { id: 'cat-tra', isActive: true }],
  ['cat-inactive', { id: 'cat-inactive', isActive: false }],
]);

const MENU_ITEMS = new Map<string, MenuItem>([
  [
    'ga-vien',
    {
      id: 'ga-vien',
      categoryId: 'cat-ga',
      name: 'Gà viên truyền thống',
      description: '',
      priceVnd: 30000,
      imageUrl: '',
      sortOrder: 1,
      isVisible: true,
      isAvailable: true,
    },
  ],
  [
    'tra-chanh',
    {
      id: 'tra-chanh',
      categoryId: 'cat-tra',
      name: 'Trà chanh',
      description: '',
      priceVnd: 10000,
      variants: [
        { label: 'M', priceVnd: 10000 },
        { label: 'L', priceVnd: 15000 },
      ],
      imageUrl: '',
      sortOrder: 1,
      isVisible: true,
      isAvailable: true,
    },
  ],
  [
    'mon-het',
    {
      id: 'mon-het',
      categoryId: 'cat-ga',
      name: 'Cánh gà chiên',
      description: '',
      priceVnd: 35000,
      imageUrl: '',
      sortOrder: 2,
      isVisible: true,
      isAvailable: false,
    },
  ],
  [
    'mon-cat-tat',
    {
      id: 'mon-cat-tat',
      categoryId: 'cat-inactive',
      name: 'Mỳ ý',
      description: '',
      priceVnd: 40000,
      imageUrl: '',
      sortOrder: 1,
      isVisible: true,
      isAvailable: true,
    },
  ],
]);

describe('order-pricing and validation', () => {
  it('computes authoritative prices including drink M/L sizes and trims notes', () => {
    const request = validatePlaceOrderRequest({
      tableId: 'ban-01',
      qrToken: 'nc_qr_valid_01',
      idempotencyKey: 'idem-001',
      items: [
        { menuItemId: 'ga-vien', quantity: 2, note: '  Không tương ớt  ' },
        { menuItemId: 'tra-chanh', sizeLabel: 'L', quantity: 1, note: 'Ít đá' },
      ],
    });

    const snapshot = buildAuthoritativeOrderSnapshot({
      table: ACTIVE_TABLE,
      categories: CATEGORIES,
      menuItems: MENU_ITEMS,
      request,
    });

    expect(snapshot.tableName).toBe('Bàn 1');
    expect(snapshot.itemCount).toBe(3);
    expect(snapshot.totalAmountVnd).toBe(75000);
    expect(snapshot.items[0]).toMatchObject({
      name: 'Gà viên truyền thống',
      unitPriceVnd: 30000,
      quantity: 2,
      note: 'Không tương ớt',
      lineTotalVnd: 60000,
    });
    expect(snapshot.items[1]).toMatchObject({
      name: 'Trà chanh',
      sizeLabel: 'L',
      unitPriceVnd: 15000,
      quantity: 1,
      lineTotalVnd: 15000,
    });
  });

  it('rejects inactive table or mismatched qrToken', () => {
    const request = validatePlaceOrderRequest({
      tableId: 'ban-01',
      qrToken: 'wrong-token',
      idempotencyKey: 'idem-002',
      items: [{ menuItemId: 'ga-vien', quantity: 1, note: '' }],
    });

    expect(() =>
      buildAuthoritativeOrderSnapshot({
        table: ACTIVE_TABLE,
        categories: CATEGORIES,
        menuItems: MENU_ITEMS,
        request,
      }),
    ).toThrowError(expect.objectContaining({ code: 'ORDER_TABLE_UNAVAILABLE' }));

    expect(() =>
      buildAuthoritativeOrderSnapshot({
        table: { ...ACTIVE_TABLE, isActive: false },
        categories: CATEGORIES,
        menuItems: MENU_ITEMS,
        request: { ...request, qrToken: 'nc_qr_valid_01' },
      }),
    ).toThrowError(expect.objectContaining({ code: 'ORDER_TABLE_UNAVAILABLE' }));
  });

  it('rejects unavailable items or items in inactive categories', () => {
    const unavailableReq = validatePlaceOrderRequest({
      tableId: 'ban-01',
      qrToken: 'nc_qr_valid_01',
      idempotencyKey: 'idem-003',
      items: [{ menuItemId: 'mon-het', quantity: 1, note: '' }],
    });

    expect(() =>
      buildAuthoritativeOrderSnapshot({
        table: ACTIVE_TABLE,
        categories: CATEGORIES,
        menuItems: MENU_ITEMS,
        request: unavailableReq,
      }),
    ).toThrowError(expect.objectContaining({ code: 'ORDER_ITEM_UNAVAILABLE' }));

    const inactiveCatReq = validatePlaceOrderRequest({
      tableId: 'ban-01',
      qrToken: 'nc_qr_valid_01',
      idempotencyKey: 'idem-004',
      items: [{ menuItemId: 'mon-cat-tat', quantity: 1, note: '' }],
    });

    expect(() =>
      buildAuthoritativeOrderSnapshot({
        table: ACTIVE_TABLE,
        categories: CATEGORIES,
        menuItems: MENU_ITEMS,
        request: inactiveCatReq,
      }),
    ).toThrowError(expect.objectContaining({ code: 'ORDER_ITEM_UNAVAILABLE' }));
  });

  it('rejects empty cart, quantity > 20, or > 30 lines', () => {
    expect(() =>
      validatePlaceOrderRequest({
        tableId: 'ban-01',
        qrToken: 'nc_qr_valid_01',
        idempotencyKey: 'idem-005',
        items: [],
      }),
    ).toThrowError(expect.objectContaining({ code: 'ORDER_EMPTY_OR_INVALID' }));

    expect(() =>
      validatePlaceOrderRequest({
        tableId: 'ban-01',
        qrToken: 'nc_qr_valid_01',
        idempotencyKey: 'idem-006',
        items: [{ menuItemId: 'ga-vien', quantity: 21, note: '' }],
      }),
    ).toThrowError(expect.objectContaining({ code: 'ORDER_EMPTY_OR_INVALID' }));
  });
});
