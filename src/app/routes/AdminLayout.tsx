import type { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { vi } from '../../core/i18n/vi';
import { useAuthSession } from '../../features/auth/presentation/useAuthSession';
import './layouts.css';

export interface AdminLayoutProps {
  children: ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { state, signOut } = useAuthSession();

  const isTablesActive = pathname === '/admin' || pathname.startsWith('/admin/tables');
  const isOrdersActive = pathname.startsWith('/admin/orders');
  const isMenuActive = pathname.startsWith('/admin/menu');

  async function handleLogout() {
    await signOut();
    navigate('/staff/login', { replace: true });
  }

  return (
    <div className="admin-shell">
      <a href="#main-content" className="skip-link">
        {vi.nav.skipToContent}
      </a>

      <header className="admin-header">
        <div className="admin-header__inner">
          <Link to="/admin" className="brand-mark">
            <span className="brand-mark__badge" aria-hidden="true">
              NC
            </span>
            <span>{vi.adminPage.headerTitle}</span>
          </Link>

          <nav className="admin-nav" aria-label={vi.nav.adminArea}>
            <Link
              to="/admin/tables"
              className={`admin-nav__item${isTablesActive ? ' admin-nav__item--active' : ''}`}
            >
              {vi.adminPage.navTables}
            </Link>
            <Link
              to="/admin/orders"
              className={`admin-nav__item${isOrdersActive ? ' admin-nav__item--active' : ''}`}
            >
              {vi.adminPage.navOrders}
            </Link>
            <Link
              to="/admin/menu"
              className={`admin-nav__item${isMenuActive ? ' admin-nav__item--active' : ''}`}
            >
              {vi.adminPage.navMenu}
            </Link>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
            {state.status === 'authenticated' ? (
              <span className="table-pill">
                {state.profile.displayName} · {vi.auth.roleAdminLabel}
              </span>
            ) : (
              <span className="table-pill">{vi.adminPage.headerBadge}</span>
            )}
            <button type="button" className="app-btn app-btn--secondary" onClick={handleLogout}>
              {vi.auth.logout}
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="admin-main" tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}
