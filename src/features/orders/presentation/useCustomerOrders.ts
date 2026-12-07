import { useEffect, useMemo, useState } from 'react';
import type { FoundationError } from '../../../core/errors/error-messages';
import { firestoreOrderRepository } from '../data/firestore-order-repository';
import type { Order, OrderStatusEvent } from '../domain/order-entities';
import type { CustomerOrderTrackingRepository } from '../domain/order-repository';

export function useCustomerOrders(
  repository: CustomerOrderTrackingRepository = firestoreOrderRepository,
  initialOrderId: string | null = null,
) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FoundationError | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(initialOrderId);
  const [statusEvents, setStatusEvents] = useState<OrderStatusEvent[]>([]);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const unsub = repository.subscribeMyOrders(
      (data) => {
        setOrders(data);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(err);
        setLoading(false);
      },
    );
    return () => unsub();
  }, [repository, reloadToken]);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) ?? orders[0] ?? null,
    [orders, selectedOrderId],
  );

  const activeOrderId = selectedOrder?.id ?? null;

  useEffect(() => {
    if (!activeOrderId) {
      setStatusEvents([]);
      return;
    }
    const unsub = repository.subscribeOrderStatusEvents(
      activeOrderId,
      (events) => setStatusEvents(events),
      () => setStatusEvents([]),
    );
    return () => unsub();
  }, [repository, activeOrderId]);

  function retry() {
    setReloadToken((n) => n + 1);
  }

  return {
    orders,
    loading,
    error,
    selectedOrder,
    statusEvents,
    selectOrder: setSelectedOrderId,
    retry,
  };
}
