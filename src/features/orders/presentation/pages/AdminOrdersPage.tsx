import { vi } from '../../../../core/i18n/vi';
import { AppEmpty } from '../../../../core/ui/AppEmpty';
import { AppError } from '../../../../core/ui/AppError';
import { AppLoading } from '../../../../core/ui/AppLoading';
import { formatVnd } from '../../../menu/domain/menu-entities';
import type { OrderStatus } from '../../domain/order-entities';
import type { AdminOrderRepository } from '../../domain/order-repository';
import { OrderDetailPanel } from '../OrderDetailPanel';
import { useAdminOrders } from '../useAdminOrders';
import './AdminOrdersPage.css';

export interface AdminOrdersPageProps {
  repository?: AdminOrderRepository;
}

const ALL_STATUSES: OrderStatus[] = ['new', 'confirmed', 'completed', 'rejected'];

export default function AdminOrdersPage({ repository }: AdminOrdersPageProps) {
  const {
    loading,
    loadError,
    actionError,
    busyOrderId,
    activeQueueOrders,
    filteredOrders,
    paginatedOrders,
    currentPage,
    totalPages,
    selectedOrder,
    statusEvents,
    filters,
    tableOptions,
    hasMoreHistory,
    loadingMore,
    setFilters,
    setPage,
    resetFilters,
    selectOrder,
    transitionOrder,
    loadMore,
    clearActionError,
  } = useAdminOrders(repository);

  if (loading) return <AppLoading label={vi.states.loadingDefault} />;
  if (loadError) return <AppError error={loadError} />;

  return (
    <div className="admin-orders-page">
      <div className="admin-orders-page__head">
        <h1 className="admin-orders-page__title">{vi.orders.admin.pageTitle}</h1>
        <span className="admin-orders-page__badge">
          {vi.orders.admin.activeQueueTitle}: {activeQueueOrders.length}
        </span>
      </div>

      {actionError ? (
        <div className="admin-orders-alert" role="alert">
          <span>{actionError.userMessage}</span>
          <button type="button" className="app-btn app-btn--secondary" onClick={clearActionError}>
            {vi.customerMenu.cartClose}
          </button>
        </div>
      ) : null}

      <section className="admin-orders-queue" aria-labelledby="active-queue-heading">
        <h2 id="active-queue-heading" className="admin-orders-section-title">
          {vi.orders.admin.activeQueueTitle}
        </h2>
        {activeQueueOrders.length === 0 ? (
          <AppEmpty
            title={vi.orders.admin.emptyQueueTitle}
            description={vi.orders.admin.emptyQueueDescription}
          />
        ) : (
          <div className="admin-orders-queue__strip">
            {activeQueueOrders.map((order) => (
              <button
                key={order.id}
                type="button"
                className={`admin-order-chip${
                  selectedOrder?.id === order.id ? ' admin-order-chip--selected' : ''
                }`}
                onClick={() => selectOrder(order.id)}
              >
                <div className="admin-order-chip__top">
                  <strong>{order.tableName}</strong>
                  <span className={`order-status-badge order-status-badge--${order.status}`}>
                    {vi.orders.admin.statuses[order.status]}
                  </span>
                </div>
                <div className="admin-order-chip__meta">
                  <span>{order.orderCode}</span>
                  <span className="tabular-nums">{formatVnd(order.totalAmountVnd)}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      <div className="admin-orders-grid">
        <section className="admin-orders-list-panel" aria-labelledby="recent-orders-heading">
          <h2 id="recent-orders-heading" className="admin-orders-section-title">
            {vi.orders.admin.recentOrdersTitle}
          </h2>

          <div className="admin-orders-filters">
            <input
              type="search"
              className="admin-orders-input"
              aria-label={vi.orders.admin.searchPlaceholder}
              placeholder={vi.orders.admin.searchPlaceholder}
              value={filters.searchCode}
              onChange={(e) => setFilters((prev) => ({ ...prev, searchCode: e.target.value }))}
            />

            <div className="admin-orders-filters__row">
              <select
                className="admin-orders-select"
                aria-label={vi.orders.admin.allTablesOption}
                value={filters.tableId}
                onChange={(e) => setFilters((prev) => ({ ...prev, tableId: e.target.value }))}
              >
                <option value="ALL">{vi.orders.admin.allTablesOption}</option>
                {tableOptions.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>

              <select
                className="admin-orders-select"
                aria-label={vi.orders.admin.allStatusesOption}
                value={filters.status}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    status: e.target.value as 'ALL' | OrderStatus,
                  }))
                }
              >
                <option value="ALL">{vi.orders.admin.allStatusesOption}</option>
                {ALL_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {vi.orders.admin.statuses[st]}
                  </option>
                ))}
              </select>
            </div>

            <div className="admin-orders-filters__row">
              <label className="admin-orders-date-field">
                <span>{vi.orders.admin.dateFromLabel}</span>
                <input
                  type="date"
                  className="admin-orders-input"
                  value={filters.dateFrom}
                  onChange={(e) => setFilters((prev) => ({ ...prev, dateFrom: e.target.value }))}
                />
              </label>

              <label className="admin-orders-date-field">
                <span>{vi.orders.admin.dateToLabel}</span>
                <input
                  type="date"
                  className="admin-orders-input"
                  value={filters.dateTo}
                  onChange={(e) => setFilters((prev) => ({ ...prev, dateTo: e.target.value }))}
                />
              </label>
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="admin-orders-empty-wrap">
              <AppEmpty
                title={vi.orders.admin.emptyFilterTitle}
                description={vi.orders.admin.emptyFilterDescription}
              />
              <button type="button" className="app-btn app-btn--secondary" onClick={resetFilters}>
                {vi.orders.admin.clearFiltersButton}
              </button>
            </div>
          ) : (
            <ul className="admin-orders-list">
              {paginatedOrders.map((order) => (
                <li key={order.id}>
                  <button
                    type="button"
                    className={`admin-order-row${
                      selectedOrder?.id === order.id ? ' admin-order-row--selected' : ''
                    }`}
                    onClick={() => selectOrder(order.id)}
                  >
                    <div className="admin-order-row__top">
                      <strong>{order.orderCode}</strong>
                      <span className={`order-status-badge order-status-badge--${order.status}`}>
                        {vi.orders.admin.statuses[order.status]}
                      </span>
                    </div>
                    <div className="admin-order-row__meta">
                      <span>
                        {order.tableName} · {order.itemCount} món
                      </span>
                      <strong className="tabular-nums">{formatVnd(order.totalAmountVnd)}</strong>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {totalPages > 1 ? (
            <div className="admin-orders-pagination" role="navigation" aria-label="Phân trang đơn hàng">
              <button
                type="button"
                className="app-btn app-btn--secondary"
                disabled={currentPage <= 1}
                onClick={() => setPage(currentPage - 1)}
              >
                {vi.orders.admin.prevPageButton}
              </button>
              <span className="admin-orders-pagination__info tabular-nums">
                {vi.orders.admin.pageIndicator} {currentPage} / {totalPages}
              </span>
              <button
                type="button"
                className="app-btn app-btn--secondary"
                disabled={currentPage >= totalPages}
                onClick={() => setPage(currentPage + 1)}
              >
                {vi.orders.admin.nextPageButton}
              </button>
            </div>
          ) : null}

          {hasMoreHistory ? (
            <button
              type="button"
              className="app-btn app-btn--secondary"
              disabled={loadingMore}
              onClick={() => void loadMore()}
            >
              {loadingMore ? vi.orders.admin.loadingMoreButton : vi.orders.admin.loadMoreButton}
            </button>
          ) : null}
        </section>

        <OrderDetailPanel
          order={selectedOrder}
          statusEvents={statusEvents}
          busy={Boolean(selectedOrder && busyOrderId === selectedOrder.id)}
          onTransition={transitionOrder}
        />
      </div>
    </div>
  );
}
