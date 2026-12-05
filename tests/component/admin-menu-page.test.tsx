import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AdminLayout } from '../../src/app/routes/AdminLayout';
import { createFoundationError } from '../../src/core/errors/error-messages';
import type { AuthRepository } from '../../src/features/auth/domain/auth-repository';
import { AuthProvider } from '../../src/features/auth/presentation/AuthContext';
import type { MenuCategory, MenuItem } from '../../src/features/menu/domain/menu-entities';
import type { MenuRepository } from '../../src/features/menu/domain/menu-repository';
import AdminMenuPage from '../../src/features/menu/presentation/pages/AdminMenuPage';

const noopAuthRepo: AuthRepository = {
  subscribeAuthState: () => () => {},
  signInWithEmail: async () => {
    throw new Error('unused');
  },
  signOut: async () => {},
};

function createMockMenuRepo(): MenuRepository {
  let categories: MenuCategory[] = [
    { id: 'cat-ga-ran', name: 'Gà rán', sortOrder: 1, isActive: true },
    { id: 'cat-tra', name: 'Trà', sortOrder: 2, isActive: true },
  ];
  let items: MenuItem[] = Array.from({ length: 10 }, (_, idx) => ({
    id: `item-${idx + 1}`,
    categoryId: idx === 0 ? 'cat-ga-ran' : 'cat-tra',
    name: idx === 0 ? 'Gà viên truyền thống' : `Trà sữa vị ${idx + 1}`,
    description: '',
    priceVnd: 30000,
    imageUrl: '',
    sortOrder: idx + 1,
    isVisible: true,
    isAvailable: true,
  }));
  let listener: ((catalog: { categories: MenuCategory[]; items: MenuItem[] }) => void) | null = null;

  const emit = () => listener?.({ categories, items });

  return {
    subscribeAdminCatalog(onData) {
      listener = onData;
      emit();
      return () => {
        listener = null;
      };
    },
    subscribePublicCatalog: () => () => {},
    createCategory: vi.fn(async (input) => {
      const c: MenuCategory = {
        id: `cat-${categories.length + 1}`,
        name: input.name,
        sortOrder: input.sortOrder,
        isActive: true,
      };
      categories = [...categories, c];
      emit();
      return c;
    }),
    updateCategory: vi.fn(async () => {}),
    toggleCategoryActive: vi.fn(async () => {}),
    deleteCategory: vi.fn(async (categoryId) => {
      if (items.some((i) => i.categoryId === categoryId)) {
        throw createFoundationError(
          'MENU_CATEGORY_HAS_ITEMS',
          'Không thể xóa danh mục đang chứa món. Hãy chuyển hoặc xóa các món trước.',
        );
      }
      categories = categories.filter((c) => c.id !== categoryId);
      emit();
    }),
    createMenuItem: vi.fn(async (input) => {
      const m: MenuItem = {
        id: `item-${items.length + 1}`,
        categoryId: input.categoryId,
        name: input.name,
        description: input.description,
        priceVnd: input.priceVnd,
        variants: input.variants,
        imageUrl: input.imageUrl ?? '',
        sortOrder: input.sortOrder,
        isVisible: true,
        isAvailable: true,
      };
      items = [...items, m];
      emit();
      return m;
    }),
    updateMenuItem: vi.fn(async () => {}),
    toggleItemVisibility: vi.fn(async () => {}),
    toggleItemAvailability: vi.fn(async (id, isAvailable) => {
      items = items.map((i) => (i.id === id ? { ...i, isAvailable } : i));
      emit();
    }),
    deleteMenuItem: vi.fn(async () => {}),
    uploadItemImage: vi.fn(async () => 'https://example.com/item.webp'),
  };
}

describe('AdminMenuPage', () => {
  it('guards category deletion when items exist and supports toggling item availability', async () => {
    const repo = createMockMenuRepo();

    render(
      <MemoryRouter initialEntries={['/admin/menu']}>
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
            <AdminMenuPage repository={repo} />
          </AdminLayout>
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(screen.getByText('Gà viên truyền thống')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Danh mục/i }));
    const deleteCategoryButtons = screen.getAllByRole('button', { name: 'Xóa danh mục' });
    fireEvent.click(deleteCategoryButtons[0]!);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Không thể xóa danh mục đang chứa món.',
      );
    });

    fireEvent.click(screen.getByRole('tab', { name: /Món ăn & Đồ uống/i }));
    fireEvent.click(screen.getAllByRole('button', { name: 'Đặt tạm hết' })[0]!);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Mở còn món' })).toBeInTheDocument();
    });

    // Pagination (8 per page out of 10 items)
    expect(screen.getByText(/Trang 1 \/ 2/i)).toBeInTheDocument();
    expect(screen.queryByText('Trà sữa vị 10')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Sau' }));
    expect(screen.getByText('Trà sữa vị 10')).toBeInTheDocument();

    // Accent-insensitive search
    fireEvent.change(screen.getByPlaceholderText(/Tìm tên món/i), {
      target: { value: 'ga vien' },
    });
    expect(screen.getByText('Gà viên truyền thống')).toBeInTheDocument();
    expect(screen.queryByText('Trà sữa vị 10')).not.toBeInTheDocument();
  });
});
