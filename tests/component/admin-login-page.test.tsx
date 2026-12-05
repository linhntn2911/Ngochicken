import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { createFoundationError } from '../../src/core/errors/error-messages';
import type { AuthRepository } from '../../src/features/auth/domain/auth-repository';
import { AuthProvider } from '../../src/features/auth/presentation/AuthContext';
import AdminLoginPage from '../../src/features/auth/presentation/pages/AdminLoginPage';

function renderLogin(repo: AuthRepository) {
  return render(
    <MemoryRouter initialEntries={['/staff/login']}>
      <AuthProvider repository={repo} initialState={{ status: 'unauthenticated' }}>
        <Routes>
          <Route path="/staff/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<h1>Trang quản trị</h1>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('AdminLoginPage', () => {
  it('shows friendly Vietnamese error when credentials are invalid', async () => {
    const repo: AuthRepository = {
      subscribeAuthState: () => () => {},
      signInWithEmail: vi.fn().mockRejectedValue(
        createFoundationError('AUTH_INVALID_CREDENTIALS', 'Email hoặc mật khẩu không đúng.', {
          retryable: false,
        }),
      ),
      signOut: vi.fn().mockResolvedValue(undefined),
    };

    renderLogin(repo);

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'admin@ngochicken.local' },
    });
    fireEvent.change(screen.getByLabelText('Mật khẩu'), {
      target: { value: 'wrong-pass' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Email hoặc mật khẩu không đúng.');
    });
  });

  it('navigates to /admin on valid active admin login', async () => {
    const repo: AuthRepository = {
      subscribeAuthState: () => () => {},
      signInWithEmail: vi.fn().mockResolvedValue({
        uid: 'admin-1',
        displayName: 'Chủ quán',
        email: 'admin@ngochicken.local',
        role: 'admin',
        isActive: true,
      }),
      signOut: vi.fn().mockResolvedValue(undefined),
    };

    renderLogin(repo);

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'admin@ngochicken.local' },
    });
    fireEvent.change(screen.getByLabelText('Mật khẩu'), {
      target: { value: 'secret123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Trang quản trị' })).toBeInTheDocument();
    });
  });
});
