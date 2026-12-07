import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import type { Order } from '../../src/features/orders/domain/order-entities';
import AdminOrderSummaryPage from '../../src/features/orders/presentation/pages/AdminOrderSummaryPage';

describe('AdminOrderSummaryPage', () => {
  it('renders dishes grouped by table and total aggregated quantities across tables', () => {
    const orders: Order[] = [
      {
        id: 'ord-1',
        orderCode: 'NC-1',
        tableId: 'ban-01',
        tableName: 'Bàn 1',
        customerUid: 'a1',
        status: 'new',
        items: [
          {
            menuItemId: 'banh-ga',
            name: 'Bánh gà',
            sizeLabel: null,
            unitPriceVnd: 30000,
            quantity: 2,
            note: '',
            lineTotalVnd: 60000,
          },
        ],
        itemCount: 2,
        totalAmountVnd: 60000,
        idempotencyKey: 'k1',
      },
      {
        id: 'ord-2',
        orderCode: 'NC-2',
        tableId: 'ban-02',
        tableName: 'Bàn 2',
        customerUid: 'a2',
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
        itemCount: 3,
        totalAmountVnd: 90000,
        idempotencyKey: 'k2',
      },
    ];

    render(
      <MemoryRouter>
        <AdminOrderSummaryPage
          repository={{
            subscribeRecentOrders(onData) {
              onData(orders);
              return () => {};
            },
          }}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText('Bàn 1')).toBeInTheDocument();
    expect(screen.getByText('Bàn 2')).toBeInTheDocument();
    expect(screen.getByText('x2')).toBeInTheDocument();
    expect(screen.getByText('x3')).toBeInTheDocument();
    expect(screen.getByText('x5')).toBeInTheDocument();
  });

  it('renders empty state when there are no active orders', () => {
    render(
      <MemoryRouter>
        <AdminOrderSummaryPage
          repository={{
            subscribeRecentOrders(onData) {
              onData([]);
              return () => {};
            },
          }}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText('Không có món nào đang chờ làm')).toBeInTheDocument();
  });

  it('paginates tables at 4 tables per page and hides completed tables', () => {
    const orders: Order[] = [1, 2, 3, 4, 5, 6].map((n) => ({
      id: `ord-${n}`,
      orderCode: `NC-${n}`,
      tableId: `ban-0${n}`,
      tableName: `Bàn ${n}`,
      customerUid: `a${n}`,
      status: n === 6 ? 'completed' : 'new',
      items: [
        {
          menuItemId: 'banh-ga',
          name: 'Bánh gà',
          sizeLabel: null,
          unitPriceVnd: 30000,
          quantity: 1,
          note: '',
          lineTotalVnd: 30000,
        },
      ],
      itemCount: 1,
      totalAmountVnd: 30000,
      idempotencyKey: `k${n}`,
    }));

    render(
      <MemoryRouter>
        <AdminOrderSummaryPage
          repository={{
            subscribeRecentOrders(onData) {
              onData(orders);
              return () => {};
            },
          }}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText('Trang 1 / 2')).toBeInTheDocument();
    expect(screen.getByText('Bàn 1')).toBeInTheDocument();
    expect(screen.queryByText('Bàn 5')).not.toBeInTheDocument();
    expect(screen.queryByText('Bàn 6')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Sau' }));
    expect(screen.getByText('Trang 2 / 2')).toBeInTheDocument();
    expect(screen.getByText('Bàn 5')).toBeInTheDocument();
    expect(screen.queryByText('Bàn 6')).not.toBeInTheDocument();
  });
});
