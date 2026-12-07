import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createFoundationError } from '../../src/core/errors/error-messages';
import type { Order, OrderStatusEvent } from '../../src/features/orders/domain/order-entities';
import type { CustomerOrderTrackingRepository } from '../../src/features/orders/domain/order-repository';
import { CustomerOrderTrackingView } from '../../src/features/orders/presentation/CustomerOrderTrackingView';

function makeOrder(overrides: Partial<Order> = {}): Order {
  return {
    id: 'ord-1',
    orderCode: 'NC-20261205-0001',
    tableId: 'ban-01',
    tableName: 'Bàn 1',
    customerUid: 'anon-1',
    status: 'new',
    items: [
      {
        menuItemId: 'ga-vien',
        name: 'Gà viên truyền thống',
        sizeLabel: null,
        unitPriceVnd: 30000,
        quantity: 1,
        note: '',
        lineTotalVnd: 30000,
      },
    ],
    itemCount: 1,
    totalAmountVnd: 30000,
    idempotencyKey: 'idem-1',
    ...overrides,
  };
}

describe('CustomerOrderTrackingView', () => {
  it('renders realtime status changes, terminal completion, and rejection reason', () => {
    const listeners: {
      orders?: (orders: Order[]) => void;
      events?: (events: OrderStatusEvent[]) => void;
    } = {};

    const repo: CustomerOrderTrackingRepository = {
      subscribeMyOrders(onData) {
        listeners.orders = onData;
        onData([
          makeOrder({ id: 'ord-1', orderCode: 'NC-20261205-0001', status: 'new' }),
          makeOrder({
            id: 'ord-2',
            orderCode: 'NC-20261205-0002',
            status: 'rejected',
            rejectionReason: 'Quán vừa hết gà viên',
          }),
        ]);
        return () => {};
      },
      subscribeOrderStatusEvents(_orderId, onData) {
        listeners.events = onData;
        onData([
          {
            id: 'evt-1',
            fromStatus: null,
            toStatus: 'new',
            actorUid: 'anon-1',
            actorRole: 'customer',
          },
        ]);
        return () => {};
      },
    };

    render(<CustomerOrderTrackingView repository={repo} onBackToMenu={vi.fn()} />);

    expect(screen.getAllByText('Đơn mới').length).toBeGreaterThan(0);

    // Simulate realtime admin completion on ord-1
    act(() => {
      listeners.orders?.([
        makeOrder({ id: 'ord-1', orderCode: 'NC-20261205-0001', status: 'completed' }),
        makeOrder({
          id: 'ord-2',
          orderCode: 'NC-20261205-0002',
          status: 'rejected',
          rejectionReason: 'Quán vừa hết gà viên',
        }),
      ]);
      listeners.events?.([
        { id: 'evt-1', fromStatus: null, toStatus: 'new', actorUid: 'anon-1', actorRole: 'customer' },
        { id: 'evt-2', fromStatus: 'new', toStatus: 'confirmed', actorUid: 'admin-1', actorRole: 'admin' },
        { id: 'evt-3', fromStatus: 'confirmed', toStatus: 'completed', actorUid: 'admin-1', actorRole: 'admin' },
      ]);
    });

    expect(screen.getByText('Đơn hàng đã hoàn tất. Chúc bạn ngon miệng!')).toBeInTheDocument();

    // Switch to ord-2 and verify rejection reason
    fireEvent.click(screen.getByRole('tab', { name: /NC-20261205-0002/ }));
    expect(screen.getByText(/Quán vừa hết gà viên/)).toBeInTheDocument();
  });

  it('renders empty state when session has no orders and error state with retry', () => {
    let attempt = 0;
    const repo: CustomerOrderTrackingRepository = {
      subscribeMyOrders(onData, onError) {
        attempt += 1;
        if (attempt === 1) {
          onError?.(createFoundationError('ORDER_NETWORK_ERROR', 'Mất kết nối'));
        } else {
          onData([]);
        }
        return () => {};
      },
      subscribeOrderStatusEvents: () => () => {},
    };

    render(<CustomerOrderTrackingView repository={repo} onBackToMenu={vi.fn()} />);

    expect(screen.getByText('Mất kết nối')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }));
    expect(screen.getByText('Bạn chưa có đơn nào trong phiên này')).toBeInTheDocument();
  });
});
