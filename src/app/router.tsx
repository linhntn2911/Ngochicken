import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { AppErrorBoundary } from '../core/errors/AppErrorBoundary';
import { AppLoading } from '../core/ui/AppLoading';
import { RedirectIfAdmin } from './route-guards/RedirectIfAdmin';
import { RequireAdmin } from './route-guards/RequireAdmin';
import { AdminLayout } from './routes/AdminLayout';
import { PublicLayout } from './routes/PublicLayout';

const AdminLoginPage = lazy(
  () => import('../features/auth/presentation/pages/AdminLoginPage'),
);

const PublicFoundationPage = lazy(
  () => import('../features/foundation/presentation/pages/PublicFoundationPage'),
);
const AdminPlaceholderPage = lazy(
  () => import('../features/foundation/presentation/pages/AdminPlaceholderPage'),
);
const AdminTableMapPage = lazy(
  () => import('../features/tables/presentation/pages/AdminTableMapPage'),
);
const AdminMenuPage = lazy(
  () => import('../features/menu/presentation/pages/AdminMenuPage'),
);
const AdminOrdersPage = lazy(
  () => import('../features/orders/presentation/pages/AdminOrdersPage'),
);
const AdminOrderSummaryPage = lazy(
  () => import('../features/orders/presentation/pages/AdminOrderSummaryPage'),
);
const AdminCreateOrderPage = lazy(
  () => import('../features/orders/presentation/pages/AdminCreateOrderPage'),
);
const AdminNotificationsPage = lazy(
  () => import('../features/notifications/presentation/pages/AdminNotificationsPage'),
);
const AdminReportsPage = lazy(
  () => import('../features/reports/presentation/pages/AdminReportsPage'),
);
const NotFoundPage = lazy(() =>
  import('./routes/NotFoundPage').then((mod) => ({ default: mod.NotFoundPage })),
);

export interface RouteDefinition {
  id: 'public' | 'admin' | 'notFound';
  path: string;
  layout: 'public' | 'admin';
  title: string;
  lazy: true;
  accessMode: 'public' | 'placeholderProtected';
}

export const FOUNDATION_ROUTES: readonly RouteDefinition[] = [
  {
    id: 'public',
    path: '/',
    layout: 'public',
    title: 'Ngô Chicken · Đặt món tại bàn',
    lazy: true,
    accessMode: 'public',
  },
  {
    id: 'admin',
    path: '/admin/*',
    layout: 'admin',
    title: 'Ngô Chicken · Quản trị',
    lazy: true,
    accessMode: 'placeholderProtected',
  },
  {
    id: 'notFound',
    path: '*',
    layout: 'public',
    title: 'Không tìm thấy trang · Ngô Chicken',
    lazy: true,
    accessMode: 'public',
  },
];

function withRouteFallback(node: ReactNode) {
  return (
    <AppErrorBoundary>
      <Suspense fallback={<AppLoading />}>{node}</Suspense>
    </AppErrorBoundary>
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout>{withRouteFallback(<PublicFoundationPage />)}</PublicLayout>,
  },
  {
    path: '/staff/login',
    element: (
      <PublicLayout>
        <RedirectIfAdmin>{withRouteFallback(<AdminLoginPage />)}</RedirectIfAdmin>
      </PublicLayout>
    ),
  },
  {
    path: '/admin',
    element: (
      <RequireAdmin>
        <AdminLayout>{withRouteFallback(<AdminTableMapPage />)}</AdminLayout>
      </RequireAdmin>
    ),
  },
  {
    path: '/admin/tables',
    element: (
      <RequireAdmin>
        <AdminLayout>{withRouteFallback(<AdminTableMapPage />)}</AdminLayout>
      </RequireAdmin>
    ),
  },
  {
    path: '/admin/orders',
    element: (
      <RequireAdmin>
        <AdminLayout>{withRouteFallback(<AdminOrdersPage />)}</AdminLayout>
      </RequireAdmin>
    ),
  },
  {
    path: '/admin/orders/summary',
    element: (
      <RequireAdmin>
        <AdminLayout>{withRouteFallback(<AdminOrderSummaryPage />)}</AdminLayout>
      </RequireAdmin>
    ),
  },
  {
    path: '/admin/orders/new',
    element: (
      <RequireAdmin>
        <AdminLayout>{withRouteFallback(<AdminCreateOrderPage />)}</AdminLayout>
      </RequireAdmin>
    ),
  },
  {
    path: '/admin/notifications',
    element: (
      <RequireAdmin>
        <AdminLayout>{withRouteFallback(<AdminNotificationsPage />)}</AdminLayout>
      </RequireAdmin>
    ),
  },
  {
    path: '/admin/menu',
    element: (
      <RequireAdmin>
        <AdminLayout>{withRouteFallback(<AdminMenuPage />)}</AdminLayout>
      </RequireAdmin>
    ),
  },
  {
    path: '/admin/reports',
    element: (
      <RequireAdmin>
        <AdminLayout>{withRouteFallback(<AdminReportsPage />)}</AdminLayout>
      </RequireAdmin>
    ),
  },
  {
    path: '/admin/*',
    element: (
      <RequireAdmin>
        <AdminLayout>{withRouteFallback(<AdminPlaceholderPage />)}</AdminLayout>
      </RequireAdmin>
    ),
  },
  {
    path: '*',
    element: <PublicLayout>{withRouteFallback(<NotFoundPage />)}</PublicLayout>,
  },
]);
