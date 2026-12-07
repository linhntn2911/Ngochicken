import { useRef, useState } from 'react';
import {
  toSafeFoundationError,
  type FoundationError,
} from '../../../core/errors/error-messages';
import type { CartItem } from '../../cart/domain/cart-entities';
import { firestoreOrderRepository } from '../data/firestore-order-repository';
import { generateIdempotencyKey, type Order } from '../domain/order-entities';
import type { OrderRepository, PlaceOrderResolvedSnapshot } from '../domain/order-repository';

export function usePlaceOrder(repository: OrderRepository = firestoreOrderRepository) {
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<FoundationError | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const idempotencyKeyRef = useRef<string>(generateIdempotencyKey());

  async function placeOrder(params: {
    tableId: string;
    qrToken: string;
    items: readonly CartItem[];
    resolvedSnapshot?: PlaceOrderResolvedSnapshot;
    onSuccess?: (order: Order) => void;
  }): Promise<Order | null> {
    if (submitting) return null;

    setSubmitting(true);
    setSubmitError(null);

    try {
      const order = await repository.placeOrder({
        tableId: params.tableId,
        qrToken: params.qrToken,
        idempotencyKey: idempotencyKeyRef.current,
        items: params.items.map((item) => ({
          menuItemId: item.menuItemId,
          sizeLabel: item.sizeLabel,
          quantity: item.quantity,
          note: item.note,
        })),
        resolvedSnapshot: params.resolvedSnapshot,
      });

      setConfirmedOrder(order);
      idempotencyKeyRef.current = generateIdempotencyKey();
      params.onSuccess?.(order);
      return order;
    } catch (err) {
      setSubmitError(toSafeFoundationError(err, 'ORDER_NETWORK_ERROR'));
      return null;
    } finally {
      setSubmitting(false);
    }
  }

  function clearConfirmation() {
    setConfirmedOrder(null);
    setSubmitError(null);
  }

  function clearError() {
    setSubmitError(null);
  }

  return {
    submitting,
    submitError,
    confirmedOrder,
    placeOrder,
    clearConfirmation,
    clearError,
  };
}
