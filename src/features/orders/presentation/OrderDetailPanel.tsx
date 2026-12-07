import { useState } from 'react';
import { Link } from 'react-router-dom';
import { vi } from '../../../core/i18n/vi';
import { formatVnd } from '../../menu/domain/menu-entities';
import type { Order, OrderStatus, OrderStatusEvent } from '../domain/order-entities';
import { ACTIVE_QUEUE_STATUSES, ALLOWED_ORDER_TRANSITIONS } from '../domain/order-transitions';

export interface OrderDetailPanelProps {
  order: Order | null;
  statusEvents: readonly OrderStatusEvent[];
  busy: boolean;
  onTransition: (params: {
    orderId: string;
    expectedFromStatus: OrderStatus;
    toStatus: OrderStatus;
    reason?: string;
  }) => Promise<boolean>;
}

const NEXT_FORWARD_ACTION: Partial<Record<OrderStatus, { toStatus: OrderStatus; label: string }>> = {
  new: { toStatus: 'confirmed', label: vi.orders.admin.actionConfirm },
  confirmed: { toStatus: 'completed', label: vi.orders.admin.actionComplete },
  preparing: { toStatus: 'ready', label: vi.orders.admin.actionMarkReady },
  ready: { toStatus: 'completed', label: vi.orders.admin.actionComplete },
};

export function OrderDetailPanel({
  order,
  statusEvents,
  busy,
  onTransition,
}: OrderDetailPanelProps) {
  const [rejectingOrderId, setRejectingOrderId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [reasonError, setReasonError] = useState<string | null>(null);

  if (!order) {
    return (
      <div className="admin-order-detail admin-order-detail--empty">
        <p>{vi.orders.admin.selectOrderHint}</p>
      </div>
    );
  }

  const allowedNext = ALLOWED_ORDER_TRANSITIONS[order.status] ?? [];
  const forwardAction = NEXT_FORWARD_ACTION[order.status];
  const canReject = allowedNext.includes('rejected');
  const canEditItems = ACTIVE_QUEUE_STATUSES.has(order.status);
  const isRejecting = rejectingOrderId === order.id;

  async function handleConfirmReject() {
    if (!order) return;
    const trimmed = rejectionReason.trim();
    if (!trimmed || trimmed.length > 300) {
      setReasonError(vi.orders.errors.adminRejectionReasonRequired);
      return;
    }
    setReasonError(null);
    const ok = await onTransition({
      orderId: order.id,
      expectedFromStatus: order.status,
      toStatus: 'rejected',
      reason: trimmed,
    });
    if (ok) {
      setRejectingOrderId(null);
      setRejectionReason('');
    }
  }

  return (
    <section className="admin-order-detail" aria-labelledby="admin-order-detail-title">
      <div className="admin-order-detail__head">
        <div>
          <h2 id="admin-order-detail-title" className="admin-order-detail__code">
            {order.orderCode}
          </h2>
          <p className="admin-order-detail__sub">
            {order.tableName} · {order.itemCount} món
          </p>
        </div>
        <span className={`order-status-badge order-status-badge--${order.status}`}>
          {vi.orders.admin.statuses[order.status]}
        </span>
      </div>

      {order.rejectionReason ? (
        <div className="admin-order-rejection-note" role="note">
          <strong>{vi.orders.admin.rejectionReasonLabel}:</strong> {order.rejectionReason}
        </div>
      ) : null}

      <div className="admin-order-detail__items">
        <h3 className="admin-order-detail__section">{vi.orders.itemsHeading}</h3>
        <ul className="admin-order-detail__list">
          {order.items.map((item, idx) => (
            <li key={`${item.menuItemId}-${item.sizeLabel ?? 'std'}-${idx}`} className="admin-order-detail__item">
              <div className="admin-order-detail__item-row">
                <span>
                  <strong>{item.quantity}x</strong> {item.name}
                  {item.sizeLabel ? ` (Size ${item.sizeLabel})` : ''}
                </span>
                <span className="tabular-nums">{formatVnd(item.lineTotalVnd)}</span>
              </div>
              {item.note ? <div className="admin-order-detail__item-note">{item.note}</div> : null}
            </li>
          ))}
        </ul>
        <div className="admin-order-detail__total">
          <span>{vi.orders.totalLabel}</span>
          <strong className="tabular-nums">{formatVnd(order.totalAmountVnd)}</strong>
        </div>
      </div>

      {(forwardAction || canReject || canEditItems) && (
        <div className="admin-order-detail__actions">
          {forwardAction ? (
            <button
              type="button"
              className="app-btn app-btn--primary"
              disabled={busy}
              onClick={() =>
                void onTransition({
                  orderId: order.id,
                  expectedFromStatus: order.status,
                  toStatus: forwardAction.toStatus,
                })
              }
            >
              {forwardAction.label}
            </button>
          ) : null}

          {canEditItems ? (
            <Link
              to={`/admin/orders/new?tableId=${order.tableId}`}
              className="app-btn app-btn--secondary"
            >
              Thêm / bớt món
            </Link>
          ) : null}

          {canReject && !isRejecting ? (
            <button
              type="button"
              className="app-btn app-btn--danger"
              disabled={busy}
              onClick={() => {
                setRejectingOrderId(order.id);
                setReasonError(null);
              }}
            >
              {vi.orders.admin.actionReject}
            </button>
          ) : null}
        </div>
      )}

      {isRejecting ? (
        <div className="admin-order-reject-box">
          <label htmlFor="rejection-reason-input" className="admin-order-reject-box__label">
            {vi.orders.admin.rejectionReasonLabel}
          </label>
          <textarea
            id="rejection-reason-input"
            className="admin-order-reject-box__input"
            rows={2}
            maxLength={300}
            placeholder={vi.orders.admin.rejectionReasonPlaceholder}
            value={rejectionReason}
            onChange={(e) => {
              setRejectionReason(e.target.value);
              if (reasonError) setReasonError(null);
            }}
          />
          {reasonError ? (
            <p className="admin-order-reject-box__error" role="alert">
              {reasonError}
            </p>
          ) : null}
          <div className="admin-order-reject-box__btns">
            <button
              type="button"
              className="app-btn app-btn--secondary"
              disabled={busy}
              onClick={() => {
                setRejectingOrderId(null);
                setReasonError(null);
              }}
            >
              {vi.orders.admin.actionCancelReject}
            </button>
            <button
              type="button"
              className="app-btn app-btn--danger"
              disabled={busy}
              onClick={() => void handleConfirmReject()}
            >
              {vi.orders.admin.actionConfirmReject}
            </button>
          </div>
        </div>
      ) : null}

      <div className="admin-order-history">
        <h3 className="admin-order-detail__section">{vi.orders.admin.historyHeading}</h3>
        <ul className="admin-order-history__list">
          {statusEvents.map((evt) => (
            <li key={evt.id} className="admin-order-history__item">
              <span>
                {evt.fromStatus ? `${vi.orders.admin.statuses[evt.fromStatus]} → ` : ''}
                <strong>{vi.orders.admin.statuses[evt.toStatus]}</strong>
              </span>
              <span className="admin-order-history__actor">
                {vi.orders.admin.actorRoles[evt.actorRole]}
              </span>
              {evt.reason ? <div className="admin-order-history__reason">{evt.reason}</div> : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
