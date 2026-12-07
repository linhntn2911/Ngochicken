import { lazy, Suspense, useEffect } from 'react';
import { createFoundationError } from '../../../../core/errors/error-messages';
import { vi } from '../../../../core/i18n/vi';
import { AppEmpty } from '../../../../core/ui/AppEmpty';
import { AppError } from '../../../../core/ui/AppError';
import { AppLoading } from '../../../../core/ui/AppLoading';
import { usePublicTableEntry } from '../../../tables/presentation/usePublicTableEntry';

const loadCustomerMenuPage = () => import('../../../menu/presentation/pages/CustomerMenuPage');
const CustomerMenuPage = lazy(loadCustomerMenuPage);

export default function PublicFoundationPage() {
  const { resolution, retry } = usePublicTableEntry();

  useEffect(() => {
    if (resolution.status === 'loading') {
      void loadCustomerMenuPage();
    }
  }, [resolution.status]);

  if (resolution.status === 'loading') {
    return <AppLoading label={vi.tables.publicEntry.checkingTitle} />;
  }

  if (resolution.status === 'error') {
    return <AppError error={resolution.error} onRetry={retry} />;
  }

  if (resolution.status === 'inactive') {
    return (
      <AppError
        title={vi.tables.publicEntry.inactiveTitle}
        error={createFoundationError('TABLE_INACTIVE', vi.tables.publicEntry.inactiveDescription, {
          retryable: false,
        })}
      />
    );
  }

  if (resolution.status === 'invalid') {
    return (
      <AppError
        title={vi.tables.publicEntry.invalidTitle}
        error={createFoundationError('TABLE_INVALID_QR', vi.tables.publicEntry.invalidDescription, {
          retryable: false,
        })}
      />
    );
  }

  if (resolution.status === 'valid') {
    return (
      <Suspense fallback={<AppLoading label={vi.tables.publicEntry.checkingTitle} />}>
        <CustomerMenuPage table={resolution.table} />
      </Suspense>
    );
  }

  return (
    <>
      <section className="foundation-card" aria-labelledby="public-foundation-title">
        <h1 id="public-foundation-title" className="foundation-heading">
          {vi.publicPage.title}
        </h1>
        <p className="foundation-lead">{vi.publicPage.subtitle}</p>
      </section>

      <div className="foundation-card">
        <AppEmpty
          title={vi.publicPage.readyNoteTitle}
          description={vi.publicPage.readyNoteDescription}
        />
      </div>
    </>
  );
}
