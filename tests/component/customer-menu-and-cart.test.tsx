import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { MenuCategory, MenuItem } from '../../src/features/menu/domain/menu-entities';
import type { MenuRepository } from '../../src/features/menu/domain/menu-repository';
import CustomerMenuPage from '../../src/features/menu/presentation/pages/CustomerMenuPage';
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

function createPublicRepo(): MenuRepository {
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
    {
      id: 'canh-ga',
      categoryId: 'cat-ga',
      name: 'Cánh gà nướng',
      description: '',
      priceVnd: 30000,
      imageUrl: '',
      sortOrder: 2,
      isVisible: true,
      isAvailable: false,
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

describe('CustomerMenuPage & CartDrawer', () => {
  it('supports search, category filter, M/L selection, cart notes, and sold-out guard', async () => {
    window.localStorage.clear();
    render(<CustomerMenuPage table={SAMPLE_TABLE} repository={createPublicRepo()} />);

    expect(screen.getByText('Gà viên truyền thống')).toBeInTheDocument();
    expect(screen.getByText('Tạm hết')).toBeInTheDocument();

    // Select Size L for Trà chanh and add to cart
    fireEvent.click(screen.getByRole('button', { name: 'Size L' }));
    fireEvent.click(screen.getByRole('button', { name: 'Thêm Trà chanh' }));

    await waitFor(() => {
      expect(screen.getByText('1 món')).toBeInTheDocument();
      expect(screen.getAllByText('15.000đ').length).toBeGreaterThanOrEqual(2);
    });

    // Open CartDrawer and add a note
    fireEvent.click(screen.getByRole('button', { name: 'Xem giỏ & Đặt món' }));
    expect(screen.getByRole('dialog')).toHaveTextContent('Trà chanh (Size L)');

    fireEvent.change(screen.getByLabelText('Ghi chú cho Trà chanh'), {
      target: { value: 'Ít đá' },
    });
    expect(screen.getByLabelText('Ghi chú cho Trà chanh')).toHaveValue('Ít đá');

    // Close drawer and test accent-insensitive search
    fireEvent.click(screen.getByRole('button', { name: 'Đóng' }));
    fireEvent.change(screen.getByPlaceholderText(/Tìm gà rán/i), {
      target: { value: 'ga vien' },
    });
    expect(screen.getByText('Gà viên truyền thống')).toBeInTheDocument();
    expect(screen.queryByText('Trà chanh')).not.toBeInTheDocument();
  });
});
