import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { vi } from '../../core/i18n/vi';
import {
  PublicTableProvider,
} from '../../features/tables/presentation/PublicTableContext';
import { usePublicTableEntry } from '../../features/tables/presentation/usePublicTableEntry';
import './layouts.css';

export interface PublicLayoutProps {
  children: ReactNode;
}

function PublicHeader() {
  const { resolution } = usePublicTableEntry();
  const badgeText =
    resolution.status === 'valid'
      ? resolution.table.name
      : resolution.status === 'inactive'
        ? resolution.tableName
        : vi.brand.tableBadgeSample;

  return (
    <header className="public-header">
      <div className="public-header__inner">
        <Link to="/" className="brand-mark">
          <span className="brand-mark__badge" aria-hidden="true">
            NC
          </span>
          <span>{vi.brand.name}</span>
        </Link>
        <span className="table-pill">{badgeText}</span>
      </div>
    </header>
  );
}

export function PublicLayout({ children }: PublicLayoutProps) {
  return (
    <PublicTableProvider>
      <div className="public-shell">
        <a href="#main-content" className="skip-link">
          {vi.nav.skipToContent}
        </a>

        <PublicHeader />

        <main id="main-content" className="public-main" tabIndex={-1}>
          {children}
        </main>
      </div>
    </PublicTableProvider>
  );
}
