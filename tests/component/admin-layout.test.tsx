import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AdminLayout } from '../../src/app/routes/AdminLayout';
import type { AuthRepository } from '../../src/features/auth/domain/auth-repository';
import { AuthProvider } from '../../src/features/auth/presentation/AuthContext';
import AdminPlaceholderPage from '../../src/features/foundation/presentation/pages/AdminPlaceholderPage';

const noopRepo: AuthRepository = {
  subscribeAuthState: () => () => {},
  signInWithEmail: async () => {
    throw new Error('unused');
  },
  signOut: async () => {},
};

describe('AdminLayout & AdminPlaceholderPage', () => {
  it('renders Vietnamese admin shell with safe placeholder and active admin badge', () => {
    render(
      <MemoryRouter>
        <AuthProvider
          repository={noopRepo}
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
            <AdminPlaceholderPage />
          </AdminLayout>
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(screen.getByRole('banner')).toHaveTextContent('Ngô Chicken · Quản trị');
    expect(screen.getByRole('banner')).toHaveTextContent('Chủ quán · Quản trị viên');
    expect(screen.getByRole('button', { name: 'Đăng xuất' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Khu vực quản trị' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Khu vực quản trị đang được chuẩn bị' }),
    ).toBeInTheDocument();
  });
});
