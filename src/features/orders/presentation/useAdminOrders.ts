import { useEffect, useMemo, useState } from 'react';
import { toSafeFoundationError, type FoundationError } from '../../../core/errors/error-messages';
import { firestoreOrderRepository } from '../data/firestore-order-repository';
import type { Order, OrderStatus, OrderStatusEvent } from '../domain/order-entities';
import type { AdminOrderRepository } from '../domain/order-repository';
import { ACTIVE_QUEUE_STATUSES } from '../domain/order-transitions';

export interface AdminOrderFilters {
  searchCode: string;
  tableId: string;
  status: 'ALL' | OrderStatus;
  dateFrom: string;
  dateTo: string;
}

const DEFAULT_FILTERS: AdminOrderFilters = {
  searchCode: '',
  tableId: 'ALL',
  status: 'ALL',
  dateFrom: '',
  dateTo: '',
};

export const ADMIN_ORDERS_PAGE_SIZE = 10;

export function useAdminOrders(repository: AdminOrderRepository = firestoreOrderRepository) {
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [olderOrders, setOlderOrders] = useState<Order[]>([]);
  const [historyCursor, setHistoryCursor] = useState<unknown>(undefined);
  const [hasMoreHistory, setHasMoreHistory] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<FoundationError | null>(null);
  const [actionError, setActionError] = useState<FoundationError | null>(null);
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [statusEvents, setStatusEvents] = useState<OrderStatusEvent[]>([]);
  const [filters, setFilters] = useState<AdminOrderFilters>(DEFAULT_FILTERS);

  useEffect(() => {
    setLoading(true);
    const unsub = repository.subscribeRecentOrders(
      (orders) => {
        setRecentOrders(orders);
        setHasMoreHistory((prev) => (prev ? prev : orders.length >= 50));
        setLoading(false);
        setLoadError(null);
      },
      (err) => {
        setLoadError(err);
        setLoading(false);
      },
    );
    return () => unsub();
  }, [repository]);

  const allOrders = useMemo(() => {
    const map = new Map<string, Order>();
    for (const o of recentOrders) map.set(o.id, o);
    for (const o of olderOrders) {
      if (!map.has(o.id)) map.set(o.id, o);
    }
    return Array.from(map.values());
  }, [recentOrders, olderOrders]);

  const selectedOrder = useMemo(
    () => allOrders.find((o) => o.id === selectedOrderId) ?? recentOrders[0] ?? null,
    [allOrders, recentOrders, selectedOrderId],
  );

  const activeSelectedId = selectedOrder?.id ?? null;

  useEffect(() => {
    if (!activeSelectedId) {
      setStatusEvents([]);
      return;
    }
    const unsub = repository.subscribeOrderStatusEvents(
      activeSelectedId,
      (events) => setStatusEvents(events),
      () => setStatusEvents([]),
    );
    return () => unsub();
  }, [repository, activeSelectedId]);

  const activeQueueOrders = useMemo(
    () => allOrders.filter((o) => ACTIVE_QUEUE_STATUSES.has(o.status)),
    [allOrders],
  );

  const filteredOrders = useMemo(() => {
    const queryCode = filters.searchCode.trim().toLowerCase();
    return allOrders.filter((order) => {
      if (queryCode && !order.orderCode.toLowerCase().includes(queryCode)) {
        return false;
      }
      if (filters.tableId !== 'ALL' && order.tableId !== filters.tableId) {
        return false;
      }
      if (filters.status !== 'ALL' && order.status !== filters.status) {
        return false;
      }
      if (filters.dateFrom || filters.dateTo) {
        const day = (order.createdAt ?? '').slice(0, 10);
        if (!day) return false;
        if (filters.dateFrom && day < filters.dateFrom) return false;
        if (filters.dateTo && day > filters.dateTo) return false;
      }
      return true;
    });
  }, [allOrders, filters]);

  const tableOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const o of allOrders) {
      if (!map.has(o.tableId)) {
        map.set(o.tableId, o.tableName);
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [allOrders]);

  async function transitionOrder(params: {
    orderId: string;
    expectedFromStatus: OrderStatus;
    toStatus: OrderStatus;
    reason?: string;
  }): Promise<boolean> {
    setBusyOrderId(params.orderId);
    setActionError(null);
    try {
      await repository.transitionOrderStatus(params);
      return true;
    } catch (err) {
      setActionError(toSafeFoundationError(err, 'ADMIN_ORDER_NETWORK_ERROR'));
      return false;
    } finally {
      setBusyOrderId(null);
    }
  }

  async function loadMore() {
    if (loadingMore || !hasMoreHistory) return;
    setLoadingMore(true);
    try {
      const page = await repository.fetchMoreOrders(historyCursor);
      setOlderOrders((prev) => [...prev, ...page.orders]);
      setHistoryCursor(page.lastCreatedAtCursor);
      setHasMoreHistory(page.hasMore);
    } catch (err) {
      setActionError(toSafeFoundationError(err, 'ADMIN_ORDER_NETWORK_ERROR'));
    } finally {
      setLoadingMore(false);
    }
  }

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / ADMIN_ORDERS_PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedOrders = useMemo(() => {
    const start = (safePage - 1) * ADMIN_ORDERS_PAGE_SIZE;
    return filteredOrders.slice(start, start + ADMIN_ORDERS_PAGE_SIZE);
  }, [filteredOrders, safePage]);

  function updateFilters(
    updater: AdminOrderFilters | ((prev: AdminOrderFilters) => AdminOrderFilters),
  ) {
    setFilters(updater);
    setCurrentPage(1);
  }

  function resetFilters() {
    setFilters(DEFAULT_FILTERS);
    setCurrentPage(1);
  }

  function clearActionError() {
    setActionError(null);
  }

  return {
    loading,
    loadError,
    actionError,
    busyOrderId,
    activeQueueOrders,
    filteredOrders,
    paginatedOrders,
    currentPage: safePage,
    totalPages,
    selectedOrder,
    statusEvents,
    filters,
    tableOptions,
    hasMoreHistory,
    loadingMore,
    setFilters: updateFilters,
    setPage: setCurrentPage,
    resetFilters,
    selectOrder: setSelectedOrderId,
    transitionOrder,
    loadMore,
    clearActionError,
  };
}
