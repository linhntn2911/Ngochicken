import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { RequireAdmin } from '../../src/app/route-guards/RequireAdmin';
import { createFoundationError } from '../../src/core/errors/error-messages';
import type { AuthSessionState } from '../../src/features/auth/domain/admin-profile';
import type { AuthRepository } from '../../src/features/auth/domain/auth-repository';
import { AuthProvider } from '../../src/features/auth/presentation/AuthContext';

const noopRepo: AuthRepository = {
  subscribeAuthState: () => () => {},
  signInWithEmail: async () => {
    throw new Error('unused');
  },
  signOut: async () => {},
};

function renderGuard(initialState: AuthSessionState) {
  return render(
    <MemoryRouter initialEntries={['/admin/tables']}>
      <AuthProvider repository={noopRepo} initialState={initialState}>
        <Routes>
          <Route
            path="/admin/*"
            element={
              <RequireAdmin>
                <h1>Nội dung quản trị bí mật</h1>
              </RequireAdmin>
            }
          />
          <Route path="/staff/login" element={<h1>Màn hình đăng nhập</h1>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('RequireAdmin guard', () => {
  it('renders loading state without flashing admin content while hydrating', () => {
    renderGuard({ status: 'loading' });
    expect(screen.getByRole('status')).toHaveTextContent('Đang kiểm tra phiên đăng nhập...');
    expect(screen.queryByText('Nội dung quản trị bí mật')).not.toBeInTheDocument();
  });

  it('redirects unauthenticated and unauthorized users to /staff/login', () => {
    renderGuard({ status: 'unauthenticated' });
    expect(screen.getByRole('heading', { name: 'Màn hình đăng nhập' })).toBeInTheDocument();
    expect(screen.queryByText('Nội dung quản trị bí mật')).not.toBeInTheDocument();

    renderGuard({
      status: 'unauthorized',
      error: createFoundationError('AUTH_ACCOUNT_DISABLED', 'Tài khoản bị khóa.'),
    });
    expect(screen.queryByText('Nội dung quản trị bí mật')).not.toBeInTheDocument();
  });

  it('renders protected admin children only when active admin is authenticated', () => {
    renderGuard({
      status: 'authenticated',
      profile: {
        uid: 'admin-1',
        displayName: 'Chủ quán',
        email: 'admin@ngochicken.local',
        role: 'admin',
        isActive: true,
      },
    });
    expect(screen.getByRole('heading', { name: 'Nội dung quản trị bí mật' })).toBeInTheDocument();
  });
});
