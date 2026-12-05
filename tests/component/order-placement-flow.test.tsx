import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createFoundationError } from '../../src/core/errors/error-messages';
import type { MenuCategory, MenuItem } from '../../src/features/menu/domain/menu-entities';
import type { MenuRepository } from '../../src/features/menu/domain/menu-repository';
import CustomerMenuPage from '../../src/features/menu/presentation/pages/CustomerMenuPage';
import type { Order } from '../../src/features/orders/domain/order-entities';
import type { OrderRepository, PlaceOrderRequest } from '../../src/features/orders/domain/order-repository';
import type { DiningTable } from '../../src/features/tables/domain/table-layout';

const SAMPLE_TABLE: DiningTable = {
  id: 'ban-01',
  code: 'BAN-01',
  codeNormalized: 'BAN-01',
  name: 'Bàn 1',
  row: 1,
  column: 2,
  sortOrder: 1,
  qrToken: 'nc_qr_1a9e3b7c4d2f4e81a3c001',
  isActive: true,
};

function createPublicMenuRepo(): MenuRepository {
  const categories: MenuCategory[] = [
    { id: 'cat-ga', name: 'Gà rán', sortOrder: 1, isActive: true },
    { id: 'cat-tra', name: 'Trà', sortOrder: 2, isActive: true },
  ];
  const items: MenuItem[] = [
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
  ];

  return {
    subscribeAdminCatalog: () => () => {},
    subscribePublicCatalog(onData) {
      onData({ categories, items });
      return () => {};
    },
    createCategory: vi.fn(),
    updateCategory: vi.fn(),
    toggleCategoryActive: vi.fn(),
    deleteCategory: vi.fn(),
    createMenuItem: vi.fn(),
    updateMenuItem: vi.fn(),
    toggleItemVisibility: vi.fn(),
    toggleItemAvailability: vi.fn(),
    deleteMenuItem: vi.fn(),
    uploadItemImage: vi.fn(),
  };
}

describe('Customer order placement flow', () => {
  it('submits cart, clears cart, and renders OrderConfirmationView', async () => {
    const placeOrderSpy = vi.fn(async (req: PlaceOrderRequest): Promise<Order> => ({
      id: 'order-1',
      orderCode: 'NC-20261205-AB12',
      tableId: req.tableId,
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
      itemCount: 2,
      totalAmountVnd: 45000,
      idempotencyKey: req.idempotencyKey,
    }));

    const orderRepo: OrderRepository = { placeOrder: placeOrderSpy };

    render(
      <CustomerMenuPage
        table={SAMPLE_TABLE}
        repository={createPublicMenuRepo()}
        orderRepository={orderRepo}
      />,
    );

    fireEvent.click(screen.getByLabelText('Thêm Gà viên truyền thống'));
    fireEvent.click(screen.getByRole('button', { name: 'Size L' }));
    fireEvent.click(screen.getByLabelText('Thêm Trà chanh'));

    fireEvent.click(screen.getByRole('button', { name: 'Xem giỏ & Đặt món' }));
    fireEvent.click(screen.getByRole('button', { name: 'Gửi đơn đặt món' }));
    expect(screen.getByText(/Bạn chắc chắn muốn gửi đơn này\?/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Kiểm tra lại' }));
    expect(placeOrderSpy).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Gửi đơn đặt món' }));
    fireEvent.click(screen.getByRole('button', { name: 'Xác nhận đặt món' }));

    await waitFor(() => {
      expect(screen.getByText('Đặt món thành công!')).toBeInTheDocument();
    });

    expect(screen.getByText('NC-20261205-AB12')).toBeInTheDocument();
    expect(screen.getByText('Bàn 1')).toBeInTheDocument();
    expect(screen.getByText('45.000đ')).toBeInTheDocument();

    // Return to menu and verify cart is cleared
    fireEvent.click(screen.getByRole('button', { name: 'Đặt thêm món' }));
    expect(screen.getByText('0 món')).toBeInTheDocument();
  });

  it('keeps cart and reuses same idempotencyKey when retrying after network error', async () => {
    const keys: string[] = [];
    let attempt = 0;
    const orderRepo: OrderRepository = {
      placeOrder: vi.fn(async (req: PlaceOrderRequest): Promise<Order> => {
        keys.push(req.idempotencyKey);
        attempt += 1;
        if (attempt === 1) {
          throw createFoundationError('ORDER_NETWORK_ERROR', 'Kết nối không ổn định khi gửi đơn.');
        }
        return {
          id: 'order-retry-1',
          orderCode: 'NC-20261205-RT01',
          tableId: req.tableId,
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
          idempotencyKey: req.idempotencyKey,
        };
      }),
    };

    render(
      <CustomerMenuPage
        table={SAMPLE_TABLE}
        repository={createPublicMenuRepo()}
        orderRepository={orderRepo}
      />,
    );

    fireEvent.click(screen.getByLabelText('Thêm Gà viên truyền thống'));
    fireEvent.click(screen.getByRole('button', { name: 'Xem giỏ & Đặt món' }));
    fireEvent.click(screen.getByRole('button', { name: 'Gửi đơn đặt món' }));
    fireEvent.click(screen.getByRole('button', { name: 'Xác nhận đặt món' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Kết nối không ổn định');
    });

    // Retry with cart preserved
    fireEvent.click(screen.getByRole('button', { name: 'Xác nhận đặt món' }));

    await waitFor(() => {
      expect(screen.getByText('NC-20261205-RT01')).toBeInTheDocument();
    });

    expect(keys).toHaveLength(2);
    expect(keys[0]).toBe(keys[1]);
  });
});
