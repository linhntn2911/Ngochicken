import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { createFoundationError } from '../../src/core/errors/error-messages';
import PublicFoundationPage from '../../src/features/foundation/presentation/pages/PublicFoundationPage';
import type { PublicTableResolution } from '../../src/features/tables/domain/table-layout';
import type { TableRepository } from '../../src/features/tables/domain/table-repository';
import { PublicTableProvider } from '../../src/features/tables/presentation/PublicTableContext';

const noopRepo: TableRepository = {
  subscribeTables: () => () => {},
  createTable: async () => {
    throw new Error('unused');
  },
  updateTable: async () => {},
  toggleTableActive: async () => {},
  rotateQrToken: async () => 'nc_qr_new_token_123456',
  deleteTable: async () => {},
  resolveTableByToken: async () => ({ status: 'invalid' }),
};

function renderPublicEntry(initialResolution: PublicTableResolution) {
  return render(
    <MemoryRouter>
      <PublicTableProvider repository={noopRepo} initialResolution={initialResolution}>
        <PublicFoundationPage />
      </PublicTableProvider>
    </MemoryRouter>,
  );
}

describe('Public table QR entry states', () => {
  it('renders loading, valid, inactive, invalid, and error states in Vietnamese', async () => {
    const { unmount } = renderPublicEntry({ status: 'loading' });
    expect(screen.getByRole('status')).toHaveTextContent(
      'Ngô Chicken kính chào quý khách... Quý khách vui lòng chờ một chút...',
    );
    unmount();

    const validRender = renderPublicEntry({
      status: 'valid',
      table: {
        id: 'ban-01',
        code: 'BAN-01',
        codeNormalized: 'BAN-01',
        name: 'Bàn 1',
        row: 1,
        column: 2,
        sortOrder: 1,
        qrToken: 'nc_qr_1a9e3b7c4d2f4e81a3c001',
        isActive: true,
      },
    });
    await waitFor(() => {
      expect(screen.getByRole('status')).toBeInTheDocument();
    });
    validRender.unmount();

    const inactiveRender = renderPublicEntry({ status: 'inactive', tableName: 'Bàn 1' });
    expect(screen.getByRole('alert')).toHaveTextContent('Bàn hiện chưa phục vụ');
    inactiveRender.unmount();

    const invalidRender = renderPublicEntry({ status: 'invalid' });
    expect(screen.getByRole('alert')).toHaveTextContent('Mã QR không hợp lệ');
    invalidRender.unmount();

    renderPublicEntry({
      status: 'error',
      error: createFoundationError('TABLE_NETWORK_ERROR', 'Không thể kiểm tra thông tin bàn lúc này.', {
        retryable: true,
      }),
    });
    expect(screen.getByRole('button', { name: 'Thử lại' })).toBeInTheDocument();
  });
});
