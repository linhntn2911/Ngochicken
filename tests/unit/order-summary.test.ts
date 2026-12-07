import { describe, expect, it } from 'vitest';
import type { Order } from '../../src/features/orders/domain/order-entities';
import { buildActiveDishSummary } from '../../src/features/orders/domain/order-summary';

function makeOrder(overrides: Partial<Order>): Order {
  return {
    id: 'ord-1',
    orderCode: 'NC-20261205-0001',
    tableId: 'ban-01',
    tableName: 'Bàn 1',
    customerUid: 'anon-1',
    status: 'new',
    items: [],
    itemCount: 0,
    totalAmountVnd: 0,
    idempotencyKey: 'idem-1',
    ...overrides,
  };
}

describe('buildActiveDishSummary', () => {
  it('groups active dishes by table and merges duplicate dishes across all active tables', () => {
    const orders: Order[] = [
      makeOrder({
        id: 'ord-1',
        tableId: 'ban-01',
        tableName: 'Bàn 1',
        status: 'new',
        items: [
          {
            menuItemId: 'banh-ga',
            name: 'Bánh gà',
            sizeLabel: null,
            unitPriceVnd: 30000,
            quantity: 2,
            note: 'Ít tương ớt',
            lineTotalVnd: 60000,
          },
          {
            menuItemId: 'tra-chanh',
            name: 'Trà chanh',
            sizeLabel: 'L',
            unitPriceVnd: 15000,
            quantity: 1,
            note: '',
            lineTotalVnd: 15000,
          },
        ],
      }),
      makeOrder({
        id: 'ord-2',
        tableId: 'ban-02',
        tableName: 'Bàn 2',
        status: 'confirmed',
        items: [
          {
            menuItemId: 'banh-ga',
            name: 'Bánh gà',
            sizeLabel: null,
            unitPriceVnd: 30000,
            quantity: 3,
            note: '',
            lineTotalVnd: 90000,
          },
        ],
      }),
      makeOrder({
        id: 'ord-done',
        tableId: 'ban-03',
        tableName: 'Bàn 3',
        status: 'completed',
        items: [
          {
            menuItemId: 'banh-ga',
            name: 'Bánh gà',
            sizeLabel: null,
            unitPriceVnd: 30000,
            quantity: 5,
            note: '',
            lineTotalVnd: 150000,
          },
        ],
      }),
    ];

    const summary = buildActiveDishSummary(orders);

    expect(summary.activeOrderCount).toBe(2);
    expect(summary.byTable).toHaveLength(2);
    expect(summary.byTable[0]).toMatchObject({
      tableName: 'Bàn 1',
      totalQuantity: 3,
    });
    expect(summary.byTable[1]).toMatchObject({
      tableName: 'Bàn 2',
      totalQuantity: 3,
    });

    expect(summary.totalByItem[0]).toMatchObject({
      name: 'Bánh gà',
      quantity: 5,
    });
    expect(summary.totalByItem[1]).toMatchObject({
      name: 'Trà chanh',
      sizeLabel: 'L',
      quantity: 1,
    });
  });
});
