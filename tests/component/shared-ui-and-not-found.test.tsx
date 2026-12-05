import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi as mockFn } from 'vitest';
import { NotFoundPage } from '../../src/app/routes/NotFoundPage';
import { createFoundationError } from '../../src/core/errors/error-messages';
import { AppEmpty } from '../../src/core/ui/AppEmpty';
import { AppError } from '../../src/core/ui/AppError';
import { AppLoading } from '../../src/core/ui/AppLoading';

describe('Shared UI states & NotFoundPage', () => {
  it('renders AppLoading with busy status in Vietnamese', () => {
    render(<AppLoading label="Đang tải thực đơn..." />);
    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('aria-busy', 'true');
    expect(status).toHaveTextContent('Đang tải thực đơn...');
  });

  it('renders AppEmpty with optional action callback', () => {
    const onAction = mockFn.fn();
    render(
      <AppEmpty
        title="Chưa có món"
        description="Danh mục này chưa có món ăn."
        actionLabel="Tải lại"
        onAction={onAction}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Tải lại' }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('renders AppError with safe Vietnamese message and retry action', () => {
    const onRetry = mockFn.fn();
    const error = createFoundationError('NETWORK_OFFLINE', 'Mất kết nối tạm thời.', {
      retryable: true,
      correlationId: 'ERR-101',
    });

    render(<AppError error={error} onRetry={onRetry} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Mất kết nối tạm thời.');
    expect(screen.getByText(/ERR-101/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('renders NotFoundPage with home link', () => {
    render(
      <MemoryRouter>
        <NotFoundPage />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: 'Không tìm thấy trang' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Quay về trang chính' })).toHaveAttribute('href', '/');
  });
});
