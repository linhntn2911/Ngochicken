import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { createAdminOrderError } from '../../src/features/orders/data/order-mapper';
import type { Order, OrderStatusEvent } from '../../src/features/orders/domain/order-entities';
import type {
  AdminOrderRepository,
  TransitionOrderRequest,
} from '../../src/features/orders/domain/order-repository';
import AdminOrdersPage from '../../src/features/orders/presentation/pages/AdminOrdersPage';

function createMockOrders(): Order[] {
  return [
    {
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
          note: 'Ít cay',
          lineTotalVnd: 30000,
        },
      ],
      itemCount: 1,
      totalAmountVnd: 30000,
      idempotencyKey: 'idem-1',
      createdAt: '2026-12-05T10:00:00.000Z',
    },
    {
      id: 'ord-2',
      orderCode: 'NC-20261205-0002',
      tableId: 'ban-02',
      tableName: 'Bàn 2',
      customerUid: 'anon-2',
      status: 'new',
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
      idempotencyKey: 'idem-2',
      createdAt: '2026-12-05T09:50:00.000Z',
    },
  ];
}

describe('AdminOrdersPage', () => {
  it('supports realtime updates, full forward lifecycle, mandatory rejection reason, and search filter', async () => {
    let orders = createMockOrders();
    let emitOrders: ((data: Order[]) => void) | null = null;
    const eventsByOrder: Record<string, OrderStatusEvent[]> = {
      'ord-1': [
        {
          id: 'evt-1',
          fromStatus: null,
          toStatus: 'new',
          actorUid: 'anon-1',
          actorRole: 'customer',
        },
      ],
      'ord-2': [
        {
          id: 'evt-2',
          fromStatus: null,
          toStatus: 'new',
          actorUid: 'anon-2',
          actorRole: 'customer',
        },
      ],
    };

    const repo: AdminOrderRepository = {
      subscribeRecentOrders(onData) {
        emitOrders = onData;
        onData(orders);
        return () => {};
      },
      fetchMoreOrders: vi.fn(async () => ({ orders: [], hasMore: false })),
      subscribeOrderStatusEvents(orderId, onData) {
        onData(eventsByOrder[orderId] ?? []);
        return () => {};
      },
      transitionOrderStatus: vi.fn(async (req: TransitionOrderRequest) => {
        orders = orders.map((o) =>
          o.id === req.orderId
            ? {
                ...o,
                status: req.toStatus,
                rejectionReason: req.reason ?? o.rejectionReason,
              }
            : o,
        );
        emitOrders?.(orders);
        return orders.find((o) => o.id === req.orderId)!;
      }),
    };

    render(
      <MemoryRouter>
        <AdminOrdersPage repository={repo} />
      </MemoryRouter>,
    );

    expect(screen.getAllByText('NC-20261205-0001').length).toBeGreaterThan(0);

    // Advance ord-1 through new -> confirmed -> completed
    fireEvent.click(screen.getByRole('button', { name: 'Xác nhận đơn' }));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Hoàn tất đơn' })).toBeInTheDocument(),
    );

    fireEvent.click(screen.getByRole('button', { name: 'Hoàn tất đơn' }));
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Hoàn tất đơn' })).not.toBeInTheDocument(),
    );

    // Select ord-2 and test mandatory rejection reason
    fireEvent.click(screen.getAllByRole('button', { name: /NC-20261205-0002/ })[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Từ chối đơn' }));
    fireEvent.click(screen.getByRole('button', { name: 'Xác nhận từ chối' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Vui lòng nhập lý do từ chối');

    fireEvent.change(screen.getByLabelText('Lý do từ chối'), {
      target: { value: 'Quán tạm hết trà chanh' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Xác nhận từ chối' }));
    await waitFor(() =>
      expect(screen.getByText(/Quán tạm hết trà chanh/)).toBeInTheDocument(),
    );

    // Search filter
    fireEvent.change(screen.getByPlaceholderText('Tìm theo mã đơn (VD: NC-...)'), {
      target: { value: '0002' },
    });
    expect(screen.queryByRole('button', { name: /NC-20261205-0001/ })).not.toBeInTheDocument();
  });

  it('displays conflict alert when another admin updates the order first', async () => {
    const orders = createMockOrders();
    const repo: AdminOrderRepository = {
      subscribeRecentOrders(onData) {
        onData(orders);
        return () => {};
      },
      fetchMoreOrders: vi.fn(async () => ({ orders: [], hasMore: false })),
      subscribeOrderStatusEvents(_orderId, onData) {
        onData([]);
        return () => {};
      },
      transitionOrderStatus: vi.fn(async () => {
        throw createAdminOrderError('ADMIN_ORDER_CONFLICT');
      }),
    };

    render(
      <MemoryRouter>
        <AdminOrdersPage repository={repo} />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Xác nhận đơn' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Đơn hàng này vừa được cập nhật');
    });
  });

  it('paginates order history when there are more than 5 orders', () => {
    const manyOrders: Order[] = Array.from({ length: 12 }, (_, idx) => ({
      id: `ord-${idx + 1}`,
      orderCode: `NC-20261205-${String(idx + 1).padStart(4, '0')}`,
      tableId: 'ban-01',
      tableName: 'Bàn 1',
      customerUid: 'anon-1',
      status: 'completed',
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
      idempotencyKey: `idem-${idx + 1}`,
      createdAt: '2026-12-05T10:00:00.000Z',
    }));

    const repo: AdminOrderRepository = {
      subscribeRecentOrders(onData) {
        onData(manyOrders);
        return () => {};
      },
      fetchMoreOrders: vi.fn(async () => ({ orders: [], hasMore: false })),
      subscribeOrderStatusEvents(_orderId, onData) {
        onData([]);
        return () => {};
      },
      transitionOrderStatus: vi.fn(),
    };

    render(
      <MemoryRouter>
        <AdminOrdersPage repository={repo} />
      </MemoryRouter>,
    );

    expect(screen.getByText('Trang 1 / 3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /NC-20261205-0001/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /NC-20261205-0006/ })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Sau' }));
    expect(screen.getByText('Trang 2 / 3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /NC-20261205-0006/ })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Trước' }));
    expect(screen.getByText('Trang 1 / 3')).toBeInTheDocument();
  });
});
