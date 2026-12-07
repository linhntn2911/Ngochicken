import { describe, expect, it } from 'vitest';
import { detectNewIncomingOrders } from '../../src/features/notifications/domain/order-alert';
import type { Order } from '../../src/features/orders/domain/order-entities';

function makeOrder(id: string, status: Order['status']): Order {
  return {
    id,
    orderCode: `NC-${id}`,
    tableId: 'ban-01',
    tableName: 'Bàn 1',
    customerUid: 'anon-1',
    status,
    items: [],
    itemCount: 1,
    totalAmountVnd: 30000,
    idempotencyKey: `k-${id}`,
  };
}

describe('detectNewIncomingOrders', () => {
  it('returns only unseen orders with status new', () => {
    const known = new Set(['ord-1']);
    const incoming = detectNewIncomingOrders(known, [
      makeOrder('ord-1', 'new'),
      makeOrder('ord-2', 'new'),
      makeOrder('ord-3', 'confirmed'),
    ]);

    expect(incoming.map((o) => o.id)).toEqual(['ord-2']);
  });
});
