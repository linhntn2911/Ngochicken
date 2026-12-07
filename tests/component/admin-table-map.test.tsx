import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AdminLayout } from '../../src/app/routes/AdminLayout';
import { createFoundationError } from '../../src/core/errors/error-messages';
import type { AuthRepository } from '../../src/features/auth/domain/auth-repository';
import { AuthProvider } from '../../src/features/auth/presentation/AuthContext';
import { INITIAL_TABLES, type DiningTable } from '../../src/features/tables/domain/table-layout';
import type { TableRepository } from '../../src/features/tables/domain/table-repository';
import AdminTableMapPage from '../../src/features/tables/presentation/pages/AdminTableMapPage';

const noopAuthRepo: AuthRepository = {
  subscribeAuthState: () => () => {},
  signInWithEmail: async () => {
    throw new Error('unused');
  },
  signOut: async () => {},
};

function createMockTableRepo(initial: DiningTable[]): TableRepository {
  let tables = [...initial];
  let listener: ((items: DiningTable[]) => void) | null = null;

  return {
    subscribeTables(onData) {
      listener = onData;
      onData(tables);
      return () => {
        listener = null;
      };
    },
    createTable: vi.fn(async (input) => {
      if (tables.some((t) => t.codeNormalized === input.code.trim().toUpperCase())) {
        throw createFoundationError(
          'TABLE_DUPLICATE_CODE',
          'Mã bàn này đã tồn tại. Vui lòng nhập mã bàn khác.',
        );
      }
      const created: DiningTable = {
        id: `table-${tables.length + 1}`,
        code: input.code,
        codeNormalized: input.code.trim().toUpperCase(),
        name: input.name,
        row: input.row,
        column: input.column,
        sortOrder: input.sortOrder,
        qrToken: 'nc_qr_created_token_123456',
        isActive: true,
      };
      tables = [...tables, created];
      listener?.(tables);
      return created;
    }),
    updateTable: vi.fn(async () => {}),
    toggleTableActive: vi.fn(async (id, isActive) => {
      tables = tables.map((t) => (t.id === id ? { ...t, isActive } : t));
      listener?.(tables);
    }),
    rotateQrToken: vi.fn(async (id) => {
      const nextToken = 'nc_qr_rotated_token_999999';
      tables = tables.map((t) => (t.id === id ? { ...t, qrToken: nextToken } : t));
      listener?.(tables);
      return nextToken;
    }),
    deleteTable: vi.fn(async (id) => {
      tables = tables.filter((t) => t.id !== id);
      listener?.(tables);
    }),
    resolveTableByToken: vi.fn(async () => ({ status: 'invalid' as const })),
  };
}

describe('AdminTableMapPage', () => {
  it('renders 8 tables, supports duplicate code check, toggle active, and QR rotation', async () => {
    const repo = createMockTableRepo([...INITIAL_TABLES]);

    render(
      <MemoryRouter initialEntries={['/admin/tables']}>
        <AuthProvider
          repository={noopAuthRepo}
          initialState={{
            status: 'authenticated',
            profile: {
              uid: 'admin-1',
              displayName: 'Chủ quán',
              email: 'admin@ngochicken.local',
              role: 'admin',
              isActive: true,
            },
          }}
        >
          <AdminLayout>
            <AdminTableMapPage
              repository={repo}
              orderRepository={{
                subscribeRecentOrders(onData) {
                  onData([
                    {
                      id: 'ord-ban1',
                      orderCode: 'NC-1',
                      tableId: 'ban-01',
                      tableName: 'Bàn 1',
                      customerUid: 'anon-1',
                      status: 'new',
                      items: [],
                      itemCount: 2,
                      totalAmountVnd: 75000,
                      idempotencyKey: 'k1',
                    },
                  ]);
                  return () => {};
                },
              }}
            />
          </AdminLayout>
        </AuthProvider>
      </MemoryRouter>,
    );

    for (let i = 1; i <= 8; i += 1) {
      expect(screen.getByText(`Bàn ${i}`)).toBeInTheDocument();
    }
    expect(screen.getByText('Cần thu: 75.000đ')).toBeInTheDocument();
    expect(screen.getByLabelText('Cửa ra vào')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByRole('img', { name: /Mã QR gọi món cho Bàn/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Bàn 3/i }));
    expect(screen.getByRole('heading', { name: 'Bàn 3 (BAN-03)' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Tạm khóa bàn' }));
    await waitFor(() => {
      expect(screen.getByText('Trạng thái: Đang tạm khóa')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Cấp lại mã QR' }));
    await waitFor(() => {
      expect(screen.getByText(/Đã cấp lại mã QR mới/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Thêm bàn mới' }));
    fireEvent.change(screen.getByLabelText('Mã bàn'), { target: { value: 'ban-01' } });
    fireEvent.change(screen.getByLabelText('Tên bàn'), { target: { value: 'Bàn trùng' } });
    fireEvent.click(screen.getByRole('button', { name: 'Lưu thông tin bàn' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Mã bàn này đã tồn tại.');
    });

    fireEvent.click(screen.getByRole('button', { name: 'Hủy' }));
    fireEvent.click(screen.getByRole('button', { name: 'Xóa bàn' }));
    fireEvent.click(screen.getByRole('button', { name: 'Xác nhận xóa' }));

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: /Bàn 3/i })).not.toBeInTheDocument();
    });
  });
});
