import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import type { Order } from '../../src/features/orders/domain/order-entities';
import AdminReportsPage from '../../src/features/reports/presentation/pages/AdminReportsPage';

const SAMPLE_ORDERS: Order[] = [
  {
    id: 'ord-today',
    orderCode: 'NC-TODAY',
    tableId: 'ban-01',
    tableName: 'Bàn 1',
    customerUid: 'c-1',
    status: 'completed',
    items: [
      {
        menuItemId: 'tra-tac',
        name: 'Trà tắc xí muội',
        sizeLabel: 'M',
        unitPriceVnd: 15000,
        quantity: 2,
        note: '',
        lineTotalVnd: 30000,
      },
    ],
    itemCount: 2,
    totalAmountVnd: 30000,
    idempotencyKey: 'k-today',
    completedAt: '2026-12-05T04:00:00.000Z',
  },
  {
    id: 'ord-prev',
    orderCode: 'NC-PREV',
    tableId: 'ban-02',
    tableName: 'Bàn 2',
    customerUid: 'c-2',
    status: 'completed',
    items: [
      {
        menuItemId: 'ga-ran',
        name: 'Cơm gà chiên mắm tỏi',
        sizeLabel: null,
        unitPriceVnd: 50000,
        quantity: 1,
        note: '',
        lineTotalVnd: 50000,
      },
    ],
    itemCount: 1,
    totalAmountVnd: 50000,
    idempotencyKey: 'k-prev',
    completedAt: '2026-12-03T04:00:00.000Z',
  },
  {
    id: 'ord-rejected',
    orderCode: 'NC-REJ',
    tableId: 'ban-03',
    tableName: 'Bàn 3',
    customerUid: 'c-3',
    status: 'rejected',
    items: [],
    itemCount: 0,
    totalAmountVnd: 200000,
    idempotencyKey: 'k-rej',
    rejectedAt: '2026-12-05T05:00:00.000Z',
  },
];

describe('AdminReportsPage', () => {
  it('renders completed-only revenue KPIs, top items, daily breakdown, and switches periods', () => {
    render(
      <MemoryRouter>
        <AdminReportsPage
          nowProvider={() => new Date('2026-12-05T10:00:00.000Z')}
          orderRepository={{
            subscribeRecentOrders(onData) {
              onData(SAMPLE_ORDERS);
              return () => {};
            },
          }}
        />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: 'Báo cáo doanh thu' })).toBeInTheDocument();
    expect(screen.getAllByText(/30\.000/).length).toBeGreaterThan(0);
    expect(screen.getByText(/Trà tắc xí muội/)).toBeInTheDocument();
    expect(screen.queryByText(/Cơm gà chiên mắm tỏi/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '7 ngày qua' }));
    expect(screen.getByText(/80\.000/)).toBeInTheDocument();
    expect(screen.getByText(/Cơm gà chiên mắm tỏi/)).toBeInTheDocument();
    expect(screen.getByText('Trang 1 / 2')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Cao nhất' }));
    expect(screen.getByText('03/12')).toBeInTheDocument();
    expect(screen.getByText('05/12')).toBeInTheDocument();
  });

  it('renders friendly empty states when period has no completed orders', () => {
    render(
      <MemoryRouter>
        <AdminReportsPage
          nowProvider={() => new Date('2026-12-05T10:00:00.000Z')}
          orderRepository={{
            subscribeRecentOrders(onData) {
              onData([]);
              return () => {};
            },
          }}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText('Chưa có món bán hoàn tất trong khoảng thời gian này.')).toBeInTheDocument();
    expect(screen.getByText('Chưa có đơn hoàn tất nào trong khoảng thời gian này.')).toBeInTheDocument();
  });
});
