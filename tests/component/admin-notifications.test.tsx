import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AdminNotificationsProvider } from '../../src/features/notifications/presentation/AdminNotificationsContext';
import { AdminOrderNotifications } from '../../src/features/notifications/presentation/AdminOrderNotifications';
import AdminNotificationsPage from '../../src/features/notifications/presentation/pages/AdminNotificationsPage';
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
    itemCount: 2,
    totalAmountVnd: 60000,
    idempotencyKey: `k-${id}`,
  };
}

describe('AdminOrderNotifications & AdminNotificationsPage', () => {
  it('displays incoming new order toast and paginates notifications at 5 per page', () => {
    const listeners: { onData?: (orders: Order[]) => void } = {};
    const initialOrders = [1, 2, 3, 4, 5, 6].map((n) => makeOrder(`init-${n}`, 'new'));

    render(
      <MemoryRouter>
        <AdminNotificationsProvider
          repository={{
            subscribeRecentOrders(onData) {
              listeners.onData = onData;
              onData(initialOrders);
              return () => {};
            },
          }}
        >
          <AdminOrderNotifications />
          <AdminNotificationsPage />
        </AdminNotificationsProvider>
      </MemoryRouter>,
    );

    expect(screen.getByText('Trang 1 / 2')).toBeInTheDocument();
    expect(screen.getByText(/NC-init-1/)).toBeInTheDocument();
    expect(screen.queryByText(/NC-init-6/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Sau' }));
    expect(screen.getByText('Trang 2 / 2')).toBeInTheDocument();
    expect(screen.getByText(/NC-init-6/)).toBeInTheDocument();

    act(() => {
      listeners.onData?.([makeOrder('live-1', 'new'), ...initialOrders]);
    });

    expect(screen.queryByText(/Có đơn mới · Bàn 1/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Trước' }));
    expect(screen.getByText(/NC-live-1/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Đánh dấu đã xem' }));
    expect(screen.queryByRole('button', { name: 'Đánh dấu đã xem' })).not.toBeInTheDocument();
  });
});
