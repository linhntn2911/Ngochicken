import { vi } from '../../../core/i18n/vi';
import { formatVnd } from '../../menu/domain/menu-entities';
import type { Order } from '../domain/order-entities';
import './OrderConfirmationView.css';

export interface OrderConfirmationViewProps {
  order: Order;
  onOrderMore: () => void;
  onTrackOrder?: () => void;
}

export function OrderConfirmationView({
  order,
  onOrderMore,
  onTrackOrder,
}: OrderConfirmationViewProps) {
  return (
    <section className="order-confirm" aria-labelledby="order-confirm-title">
      <div className="order-confirm__badge">{vi.orders.statusNewLabel}</div>
      <h2 id="order-confirm-title" className="order-confirm__title">
        {vi.orders.confirmationTitle}
      </h2>
      <p className="order-confirm__subtitle">{vi.orders.confirmationSubtitle}</p>

      <div className="order-confirm__meta">
        <div className="order-confirm__meta-row">
          <span>{vi.orders.orderCodeLabel}</span>
          <strong className="order-confirm__code tabular-nums">{order.orderCode}</strong>
        </div>
        <div className="order-confirm__meta-row">
          <span>{vi.orders.tableLabel}</span>
          <strong>{order.tableName}</strong>
        </div>
        <div className="order-confirm__meta-row">
          <span>{vi.orders.statusLabel}</span>
          <strong>{vi.orders.statusNewLabel}</strong>
        </div>
      </div>

      <div className="order-confirm__items">
        <h3 className="order-confirm__section-title">{vi.orders.itemsHeading}</h3>
        <ul className="order-confirm__list">
          {order.items.map((item, idx) => (
            <li key={`${item.menuItemId}-${item.sizeLabel ?? 'std'}-${idx}`} className="order-confirm__item">
              <div className="order-confirm__item-main">
                <span className="order-confirm__item-name">
                  {item.quantity}x {item.name}
                  {item.sizeLabel ? ` (Size ${item.sizeLabel})` : ''}
                </span>
                <span className="tabular-nums">{formatVnd(item.lineTotalVnd)}</span>
              </div>
              {item.note ? <p className="order-confirm__item-note">{item.note}</p> : null}
            </li>
          ))}
        </ul>
      </div>

      <div className="order-confirm__total">
        <span>{vi.orders.totalLabel}</span>
        <strong className="tabular-nums">{formatVnd(order.totalAmountVnd)}</strong>
      </div>

      <div className="order-confirm__actions">
        {onTrackOrder ? (
          <button type="button" className="app-btn app-btn--primary" onClick={onTrackOrder}>
            {vi.orders.tracking.trackOrderButton}
          </button>
        ) : null}
        <button
          type="button"
          className={onTrackOrder ? 'app-btn app-btn--secondary' : 'app-btn app-btn--primary'}
          onClick={onOrderMore}
        >
          {vi.orders.orderMoreButton}
        </button>
      </div>
    </section>
  );
}
