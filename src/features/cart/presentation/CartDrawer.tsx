import { useState } from 'react';
import type { FoundationError } from '../../../core/errors/error-messages';
import { vi } from '../../../core/i18n/vi';
import { AppEmpty } from '../../../core/ui/AppEmpty';
import { formatVnd } from '../../menu/domain/menu-entities';
import type { CartState } from '../domain/cart-entities';
import './CartDrawer.css';

export interface CartDrawerProps {
  open: boolean;
  tableName: string;
  cartState: CartState;
  submitting?: boolean;
  submitError?: FoundationError | null;
  onClose: () => void;
  onUpdateQuantity: (lineKey: string, quantity: number) => void;
  onUpdateNote: (lineKey: string, note: string) => void;
  onRemoveItem: (lineKey: string) => void;
  onSubmitOrder?: () => void;
}

export function CartDrawer({
  open,
  tableName,
  cartState,
  submitting = false,
  submitError = null,
  onClose,
  onUpdateQuantity,
  onUpdateNote,
  onRemoveItem,
  onSubmitOrder,
}: CartDrawerProps) {
  const [confirmingOrder, setConfirmingOrder] = useState(false);

  if (!open) return null;

  const canContinue =
    cartState.items.length > 0 && !cartState.hasUnavailableItems && !submitting && Boolean(onSubmitOrder);

  function handleClose() {
    setConfirmingOrder(false);
    onClose();
  }

  return (
    <div className="cart-backdrop" role="dialog" aria-modal="true" aria-labelledby="cart-title">
      <div className="cart-sheet">
        <div className="cart-sheet__head">
          <h2 id="cart-title" className="cart-sheet__title">
            {vi.customerMenu.cartTitle} · {tableName}
          </h2>
          <button type="button" className="app-btn app-btn--secondary" onClick={handleClose}>
            {vi.customerMenu.cartClose}
          </button>
        </div>

        <div className="cart-sheet__body">
          {cartState.hasUnavailableItems ? (
            <div className="cart-warning" role="alert">
              {vi.customerMenu.cartUnavailableWarning}
            </div>
          ) : null}

          {cartState.items.length === 0 ? (
            <AppEmpty
              title={vi.customerMenu.cartEmptyTitle}
              description={vi.customerMenu.cartEmptyDescription}
            />
          ) : (
            cartState.items.map((item) => (
              <div
                key={item.lineKey}
                className={`cart-line${!item.isAvailable ? ' cart-line--unavailable' : ''}`}
              >
                <div className="cart-line__top">
                  <div>
                    <div className="cart-line__name">
                      {item.name}
                      {item.sizeLabel ? ` (Size ${item.sizeLabel})` : ''}
                    </div>
                    {!item.isAvailable ? (
                      <span className="table-tile__code">{vi.customerMenu.soldOutBadge}</span>
                    ) : null}
                  </div>
                  <span className="cart-line__price">
                    {formatVnd(item.unitPriceVnd * item.quantity)}
                  </span>
                </div>

                <div className="cart-line__controls">
                  <div className="qty-stepper">
                    <button
                      type="button"
                      className="qty-btn"
                      aria-label={`Giảm số lượng ${item.name}`}
                      onClick={() => onUpdateQuantity(item.lineKey, item.quantity - 1)}
                    >
                      −
                    </button>
                    <span className="qty-value">{item.quantity}</span>
                    <button
                      type="button"
                      className="qty-btn"
                      aria-label={`Tăng số lượng ${item.name}`}
                      disabled={item.quantity >= 20}
                      onClick={() => onUpdateQuantity(item.lineKey, item.quantity + 1)}
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    className="app-btn app-btn--danger"
                    onClick={() => onRemoveItem(item.lineKey)}
                  >
                    {vi.customerMenu.removeItem}
                  </button>
                </div>

                <input
                  type="text"
                  className="cart-note-input"
                  aria-label={`Ghi chú cho ${item.name}`}
                  placeholder={vi.customerMenu.notePlaceholder}
                  value={item.note}
                  maxLength={300}
                  onChange={(e) => onUpdateNote(item.lineKey, e.target.value)}
                />
              </div>
            ))
          )}
        </div>

        <div className="cart-sheet__foot">
          {submitError ? (
            <div className="cart-warning" role="alert">
              {submitError.userMessage}
            </div>
          ) : null}

          <div className="cart-subtotal-row">
            <span>{vi.customerMenu.subtotalLabel}</span>
            <span className="tabular-nums">{formatVnd(cartState.subtotalVnd)}</span>
          </div>

          {confirmingOrder ? (
            <div className="cart-confirm-box" role="region" aria-label={vi.orders.confirmPromptTitle}>
              <p className="cart-confirm-box__text">
                {vi.orders.confirmPromptTitle} ({tableName} · {cartState.totalQuantity} món ·{' '}
                {formatVnd(cartState.subtotalVnd)})
              </p>
              <div className="cart-confirm-box__actions">
                <button
                  type="button"
                  className="app-btn app-btn--secondary"
                  disabled={submitting}
                  onClick={() => setConfirmingOrder(false)}
                >
                  {vi.orders.confirmCancelButton}
                </button>
                <button
                  type="button"
                  className="app-btn app-btn--primary"
                  disabled={!canContinue}
                  onClick={onSubmitOrder}
                >
                  {submitting ? vi.orders.submittingOrderButton : vi.orders.confirmSubmitButton}
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              className="app-btn app-btn--primary"
              disabled={!canContinue}
              onClick={() => setConfirmingOrder(true)}
            >
              {vi.orders.submitOrderButton}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
