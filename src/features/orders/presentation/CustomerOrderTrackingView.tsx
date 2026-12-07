import { vi } from '../../../core/i18n/vi';
import { AppEmpty } from '../../../core/ui/AppEmpty';
import { AppError } from '../../../core/ui/AppError';
import { AppLoading } from '../../../core/ui/AppLoading';
import { formatVnd } from '../../menu/domain/menu-entities';
import type { CustomerOrderTrackingRepository } from '../domain/order-repository';
import { useCustomerOrders } from './useCustomerOrders';
import './CustomerOrderTrackingView.css';

export interface CustomerOrderTrackingViewProps {
  initialOrderId?: string | null;
  repository?: CustomerOrderTrackingRepository;
  onBackToMenu: () => void;
}

export function CustomerOrderTrackingView({
  initialOrderId = null,
  repository,
  onBackToMenu,
}: CustomerOrderTrackingViewProps) {
  const { orders, loading, error, selectedOrder, statusEvents, selectOrder, retry } =
    useCustomerOrders(repository, initialOrderId);

  return (
    <section className="customer-tracking" aria-labelledby="customer-tracking-title">
      <div className="customer-tracking__head">
        <h2 id="customer-tracking-title" className="customer-tracking__title">
          {vi.orders.tracking.pageTitle}
        </h2>
        <button type="button" className="app-btn app-btn--secondary" onClick={onBackToMenu}>
          {vi.orders.tracking.backToMenuButton}
        </button>
      </div>

      {loading ? (
        <AppLoading label={vi.states.loadingDefault} />
      ) : error ? (
        <AppError error={error} onRetry={retry} />
      ) : orders.length === 0 ? (
        <div className="customer-tracking__empty">
          <AppEmpty
            title={vi.orders.tracking.emptyTitle}
            description={vi.orders.tracking.emptyDescription}
          />
          <button type="button" className="app-btn app-btn--primary" onClick={onBackToMenu}>
            {vi.orders.tracking.backToMenuButton}
          </button>
        </div>
      ) : (
        <div className="customer-tracking__content">
          {orders.length > 1 ? (
            <div className="customer-tracking__tabs" role="tablist" aria-label={vi.orders.tracking.pageTitle}>
              {orders.map((order) => (
                <button
                  key={order.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedOrder?.id === order.id}
                  className={`customer-tracking__tab${
                    selectedOrder?.id === order.id ? ' customer-tracking__tab--active' : ''
                  }`}
                  onClick={() => selectOrder(order.id)}
                >
                  <span>{order.orderCode}</span>
                  <span className={`order-status-badge order-status-badge--${order.status}`}>
                    {vi.orders.admin.statuses[order.status]}
                  </span>
                </button>
              ))}
            </div>
          ) : null}

          {selectedOrder ? (
            <article className="customer-tracking__card">
              <div className="customer-tracking__card-head">
                <div>
                  <strong className="customer-tracking__code tabular-nums">
                    {selectedOrder.orderCode}
                  </strong>
                  <div className="customer-tracking__table">
                    {selectedOrder.tableName} · {selectedOrder.itemCount} món
                  </div>
                </div>
                <span className={`order-status-badge order-status-badge--${selectedOrder.status}`}>
                  {vi.orders.admin.statuses[selectedOrder.status]}
                </span>
              </div>

              {selectedOrder.status === 'completed' ? (
                <div className="customer-tracking__terminal customer-tracking__terminal--ok" role="status">
                  {vi.orders.tracking.terminalCompletedHint}
                </div>
              ) : null}

              {selectedOrder.status === 'rejected' ? (
                <div className="customer-tracking__terminal customer-tracking__terminal--rejected" role="alert">
                  <div>{vi.orders.tracking.terminalRejectedHint}</div>
                  {selectedOrder.rejectionReason ? (
                    <div className="customer-tracking__reason">
                      <strong>{vi.orders.admin.rejectionReasonLabel}:</strong>{' '}
                      {selectedOrder.rejectionReason}
                    </div>
                  ) : null}
                </div>
              ) : null}

              <div>
                <h3 className="customer-tracking__section">{vi.orders.itemsHeading}</h3>
                <ul className="customer-tracking__items">
                  {selectedOrder.items.map((item, idx) => (
                    <li
                      key={`${item.menuItemId}-${item.sizeLabel ?? 'std'}-${idx}`}
                      className="customer-tracking__item"
                    >
                      <div className="customer-tracking__item-row">
                        <span>
                          <strong>{item.quantity}x</strong> {item.name}
                          {item.sizeLabel ? ` (Size ${item.sizeLabel})` : ''}
                        </span>
                        <span className="tabular-nums">{formatVnd(item.lineTotalVnd)}</span>
                      </div>
                      {item.note ? (
                        <div className="customer-tracking__item-note">{item.note}</div>
                      ) : null}
                    </li>
                  ))}
                </ul>
                <div className="customer-tracking__total">
                  <span>{vi.orders.totalLabel}</span>
                  <strong className="tabular-nums">{formatVnd(selectedOrder.totalAmountVnd)}</strong>
                </div>
              </div>

              <div>
                <h3 className="customer-tracking__section">{vi.orders.admin.historyHeading}</h3>
                <ul className="customer-tracking__timeline">
                  {statusEvents.map((evt) => (
                    <li key={evt.id} className="customer-tracking__event">
                      <strong>{vi.orders.admin.statuses[evt.toStatus]}</strong>
                      {evt.reason ? <div className="customer-tracking__item-note">{evt.reason}</div> : null}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ) : null}
        </div>
      )}
    </section>
  );
}
