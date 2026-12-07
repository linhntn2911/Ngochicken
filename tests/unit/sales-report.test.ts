import { describe, expect, it } from 'vitest';
import type { Order } from '../../src/features/orders/domain/order-entities';
import {
  buildSalesReportSummary,
  getReportRangeForPreset,
  toVnDateKey,
} from '../../src/features/reports/domain/sales-report';

function makeOrder(overrides: Partial<Order>): Order {
  return {
    id: 'ord-1',
    orderCode: 'NC-1',
    tableId: 'ban-01',
    tableName: 'Bàn 1',
    customerUid: 'c-1',
    status: 'completed',
    items: [
      {
        menuItemId: 'tra-chanh',
        name: 'Trà chanh',
        sizeLabel: 'L',
        unitPriceVnd: 15000,
        quantity: 2,
        note: '',
        lineTotalVnd: 30000,
      },
    ],
    itemCount: 2,
    totalAmountVnd: 30000,
    idempotencyKey: 'k-1',
    createdAt: '2026-12-05T03:00:00.000Z',
    completedAt: '2026-12-05T03:15:00.000Z',
    ...overrides,
  };
}

describe('sales-report domain aggregation', () => {
  it('converts UTC timestamps near midnight to Asia/Ho_Chi_Minh date keys', () => {
    // 2026-12-04T17:30:00.000Z is 2026-12-05 00:30 in UTC+7
    expect(toVnDateKey('2026-12-04T17:30:00.000Z')).toBe('2026-12-05');
    expect(getReportRangeForPreset('today', new Date('2026-12-04T17:30:00.000Z'))).toEqual({
      fromDate: '2026-12-05',
      toDate: '2026-12-05',
    });
  });

  it('includes only completed orders within range and excludes rejected/active orders', () => {
    const orders: Order[] = [
      makeOrder({
        id: 'c1',
        status: 'completed',
        totalAmountVnd: 30000,
        completedAt: '2026-12-05T02:00:00.000Z',
      }),
      makeOrder({
        id: 'c2',
        status: 'completed',
        totalAmountVnd: 60000,
        completedAt: '2026-12-05T04:00:00.000Z',
        items: [
          {
            menuItemId: 'tra-chanh',
            name: 'Trà chanh',
            sizeLabel: 'L',
            unitPriceVnd: 15000,
            quantity: 3,
            note: '',
            lineTotalVnd: 45000,
          },
          {
            menuItemId: 'banh-ga',
            name: 'Bánh gà',
            sizeLabel: null,
            unitPriceVnd: 15000,
            quantity: 1,
            note: '',
            lineTotalVnd: 15000,
          },
        ],
      }),
      makeOrder({
        id: 'r1',
        status: 'rejected',
        totalAmountVnd: 500000,
        rejectedAt: '2026-12-05T05:00:00.000Z',
        items: [
          {
            menuItemId: 'ga-ran',
            name: 'Gà rán',
            sizeLabel: null,
            unitPriceVnd: 50000,
            quantity: 10,
            note: '',
            lineTotalVnd: 500000,
          },
        ],
      }),
      makeOrder({
        id: 'n1',
        status: 'new',
        totalAmountVnd: 90000,
      }),
      makeOrder({
        id: 'old',
        status: 'completed',
        totalAmountVnd: 120000,
        completedAt: '2026-12-01T05:00:00.000Z',
      }),
    ];

    const summary = buildSalesReportSummary(orders, {
      fromDate: '2026-12-05',
      toDate: '2026-12-05',
    });

    expect(summary.completedOrderCount).toBe(2);
    expect(summary.completedRevenueVnd).toBe(90000);
    expect(summary.averageOrderValueVnd).toBe(45000);
    expect(summary.activeOrderCount).toBe(1);
    expect(summary.rejectedOrderCount).toBe(1);
    expect(summary.topItems).toEqual([
      {
        key: 'tra-chanh::L',
        name: 'Trà chanh',
        sizeLabel: 'L',
        quantity: 5,
        revenueVnd: 75000,
      },
      {
        key: 'banh-ga::std',
        name: 'Bánh gà',
        sizeLabel: null,
        quantity: 1,
        revenueVnd: 15000,
      },
    ]);
    expect(summary.dailyBreakdown).toEqual([
      {
        dateKey: '2026-12-05',
        label: '05/12',
        completedOrderCount: 2,
        revenueVnd: 90000,
      },
    ]);
  });

  it('returns zero totals and empty lists when no completed orders match', () => {
    const summary = buildSalesReportSummary([], {
      fromDate: '2026-12-05',
      toDate: '2026-12-05',
    });

    expect(summary.completedOrderCount).toBe(0);
    expect(summary.completedRevenueVnd).toBe(0);
    expect(summary.averageOrderValueVnd).toBe(0);
    expect(summary.dailyBreakdown).toEqual([]);
    expect(summary.topItems).toEqual([]);
  });
});
