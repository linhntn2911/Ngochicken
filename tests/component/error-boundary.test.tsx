import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi as mockFn } from 'vitest';
import { AppErrorBoundary } from '../../src/core/errors/AppErrorBoundary';

function BrokenChild({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('Sensitive internal stack details');
  }
  return <p>Nội dung bình thường</p>;
}

describe('AppErrorBoundary', () => {
  it('catches descendant error and hides technical details in production mode', () => {
    const errorSpy = mockFn.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <AppErrorBoundary isDevelopment={false}>
        <BrokenChild shouldThrow={true} />
      </AppErrorBoundary>,
    );

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Rất tiếc, màn hình này vừa gặp sự cố');
    expect(alert).not.toHaveTextContent('Sensitive internal stack details');
    expect(errorSpy).not.toHaveBeenCalledWith(
      '[AppErrorBoundary]',
      expect.anything(),
      expect.anything(),
    );

    errorSpy.mockRestore();
  });

  it('recovers when retry is clicked and child stops throwing', () => {
    let shouldThrow = true;
    function ToggleChild() {
      if (shouldThrow) throw new Error('boom');
      return <p>Đã khôi phục</p>;
    }

    render(
      <AppErrorBoundary isDevelopment={false}>
        <ToggleChild />
      </AppErrorBoundary>,
    );

    shouldThrow = false;
    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }));
    expect(screen.getByText('Đã khôi phục')).toBeInTheDocument();
  });
});
