import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../../src/features/auth/presentation/AuthContext';
import AdminCreateOrderPage from '../../src/features/orders/presentation/pages/AdminCreateOrderPage';
import type { MenuRepository } from '../../src/features/menu/domain/menu-repository';
import type { DiningTable } from '../../src/features/tables/domain/table-layout';
import type { TableRepository } from '../../src/features/tables/domain/table-repository';

const TABLES: DiningTable[] = [
  {
    id: 'ban-01',
    code: 'BAN-01',
    codeNormalized: 'BAN-01',
    name: 'Bàn 1',
    row: 1,
    column: 1,
    sortOrder: 1,
    qrToken: 'tok-1',
    isActive: true,
  },
];

function createTableRepo(): TableRepository {
  return {
    subscribeTables(onData) {
      onData(TABLES);
      return () => {};
    },
    resolveTableByToken: vi.fn(),
    createTable: vi.fn(),
    updateTable: vi.fn(),
    toggleTableActive: vi.fn(),
    rotateQrToken: vi.fn(),
    deleteTable: vi.fn(),
  };
}

function createMenuRepo(): MenuRepository {
  return {
    subscribeAdminCatalog: () => () => {},
    subscribePublicCatalog(onData) {
      onData({
        categories: [{ id: 'cat-1', name: 'Gà rán', sortOrder: 1, isActive: true }],
        items: [
          {
            id: 'banh-ga',
            categoryId: 'cat-1',
            name: 'Bánh gà',
            description: '',
            priceVnd: 30000,
            imageUrl: '',
            sortOrder: 1,
            isVisible: true,
            isAvailable: true,
          },
        ],
      });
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

describe('AdminCreateOrderPage', () => {
  it('lets admin select a table, add items, and create a confirmed order', async () => {
    const createSpy = vi.fn(async () => ({
      id: 'ord-admin-1',
      orderCode: 'NC-ADMIN-1',
      tableId: 'ban-01',
      tableName: 'Bàn 1',
      customerUid: 'admin-1',
      status: 'confirmed' as const,
      items: [],
      itemCount: 1,
      totalAmountVnd: 30000,
      idempotencyKey: 'admin_1',
    }));

    render(
      <AuthProvider
        repository={{
          subscribeAuthState(cb) {
            cb({
              status: 'authenticated',
              profile: {
                uid: 'admin-1',
                email: 'admin@ngochicken.local',
                displayName: 'Admin',
                role: 'admin',
                isActive: true,
              },
            });
            return () => {};
          },
          signInWithEmail: vi.fn(),
          signOut: vi.fn(),
        }}
      >
        <MemoryRouter>
          <AdminCreateOrderPage
            tableRepository={createTableRepo()}
            menuRepository={createMenuRepo()}
            orderRepository={{ createAdminTableOrder: createSpy }}
          />
        </MemoryRouter>
      </AuthProvider>,
    );

    fireEvent.click(screen.getByLabelText('Thêm Bánh gà'));
    fireEvent.click(screen.getByRole('button', { name: 'Tạo đơn cho bàn' }));

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledWith({
        tableId: 'ban-01',
        items: [{ menuItemId: 'banh-ga', sizeLabel: undefined, quantity: 1, note: '' }],
      });
    });
  });
});
