import { signInAnonymously } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  startAfter,
  where,
  writeBatch,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import type { FoundationError } from '../../../core/errors/error-messages';
import { getFirebaseClients } from '../../../core/firebase/client';
import type { MenuCategory, MenuItem } from '../../menu/domain/menu-entities';
import type { DiningTable } from '../../tables/domain/table-layout';
import {
  generateOrderCode,
  TAKEAWAY_TABLE_ID,
  TAKEAWAY_TABLE_NAME,
  type Order,
  type OrderStatus,
  type OrderStatusEvent,
} from '../domain/order-entities';
import { buildAuthoritativeOrderSnapshot } from '../domain/order-pricing';
import type {
  AdminAdjustOrderItemsRequest,
  AdminCreateOrderRequest,
  AdminOrderRepository,
  CustomerOrderTrackingRepository,
  OrderHistoryPage,
  OrderRepository,
  PlaceOrderRequest,
  TransitionOrderRequest,
} from '../domain/order-repository';
import {
  ACTIVE_QUEUE_STATUSES,
  validateOrderTransition,
} from '../domain/order-transitions';
import {
  createAdminOrderError,
  createOrderPlacementError,
  mapOrderDoc,
  mapOrderStatusEventDoc,
  toOrderStatus,
  validatePlaceOrderRequest,
} from './order-mapper';

function isOrderPlacementError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    typeof (err as { code: unknown }).code === 'string' &&
    (err as { code: string }).code.startsWith('ORDER_')
  );
}

function isAdminOrderError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    typeof (err as { code: unknown }).code === 'string' &&
    (err as { code: string }).code.startsWith('ADMIN_ORDER_')
  );
}

function getTimestampFieldForStatus(toStatus: OrderStatus): string | null {
  switch (toStatus) {
    case 'confirmed':
      return 'confirmedAt';
    case 'preparing':
      return 'preparingAt';
    case 'ready':
      return 'readyAt';
    case 'completed':
      return 'completedAt';
    case 'rejected':
      return 'rejectedAt';
    default:
      return null;
  }
}

export class FirestoreOrderRepository
  implements OrderRepository, AdminOrderRepository, CustomerOrderTrackingRepository
{
  async placeOrder(rawRequest: PlaceOrderRequest): Promise<Order> {
    const request = validatePlaceOrderRequest(rawRequest);

    try {
      const { auth, firestore } = getFirebaseClients();
      const user = auth.currentUser ?? (await signInAnonymously(auth)).user;
      const customerUid = user.uid;

      const idempotencyDocId = `${customerUid}_${request.idempotencyKey}`;
      const idempotencyRef = doc(firestore, 'orderIdempotency', idempotencyDocId);

      if (rawRequest.resolvedSnapshot) {
        const categoriesMap = new Map<string, Pick<MenuCategory, 'id' | 'isActive'>>(
          rawRequest.resolvedSnapshot.categories.map((c) => [c.id, { id: c.id, isActive: c.isActive }]),
        );
        const menuItemsMap = new Map<string, MenuItem>(
          rawRequest.resolvedSnapshot.menuItems.map((m) => [m.id, m]),
        );
        const snapshot = buildAuthoritativeOrderSnapshot({
          table: rawRequest.resolvedSnapshot.table,
          categories: categoriesMap,
          menuItems: menuItemsMap,
          request,
        });

        const orderRef = doc(collection(firestore, 'orders'));
        const statusEventRef = doc(collection(firestore, 'orders', orderRef.id, 'statusEvents'));
        const orderCode = generateOrderCode();

        const batch = writeBatch(firestore);
        batch.set(orderRef, {
          orderCode,
          tableId: snapshot.tableId,
          tableName: snapshot.tableName,
          customerUid,
          status: 'new' as const,
          items: snapshot.items,
          itemCount: snapshot.itemCount,
          totalAmountVnd: snapshot.totalAmountVnd,
          idempotencyKey: request.idempotencyKey,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        batch.set(statusEventRef, {
          fromStatus: null,
          toStatus: 'new',
          actorUid: customerUid,
          actorRole: 'customer',
          createdAt: serverTimestamp(),
        });
        batch.set(idempotencyRef, {
          customerUid,
          idempotencyKey: request.idempotencyKey,
          orderId: orderRef.id,
          createdAt: serverTimestamp(),
        });

        try {
          await batch.commit();
          return {
            id: orderRef.id,
            orderCode,
            tableId: snapshot.tableId,
            tableName: snapshot.tableName,
            customerUid,
            status: 'new',
            items: snapshot.items,
            itemCount: snapshot.itemCount,
            totalAmountVnd: snapshot.totalAmountVnd,
            idempotencyKey: request.idempotencyKey,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
        } catch (batchErr) {
          const existingIdemSnap = await getDoc(idempotencyRef).catch(() => null);
          if (existingIdemSnap?.exists()) {
            const existingOrderId = String(existingIdemSnap.data().orderId ?? '');
            if (existingOrderId) {
              const existingOrderSnap = await getDoc(doc(firestore, 'orders', existingOrderId));
              if (existingOrderSnap.exists()) {
                return mapOrderDoc(
                  existingOrderSnap.id,
                  existingOrderSnap.data() as Record<string, unknown>,
                );
              }
            }
          }
          throw batchErr;
        }
      }

      return await runTransaction(firestore, async (tx) => {
        const uniqueItemIds = Array.from(new Set(request.items.map((item) => item.menuItemId)));
        const [existingIdemSnap, tableSnap, ...menuItemSnaps] = await Promise.all([
          tx.get(idempotencyRef),
          tx.get(doc(firestore, 'tables', request.tableId)),
          ...uniqueItemIds.map((itemId) => tx.get(doc(firestore, 'menuItems', itemId))),
        ]);

        if (existingIdemSnap.exists()) {
          const existingOrderId = String(existingIdemSnap.data().orderId ?? '');
          if (existingOrderId) {
            const existingOrderSnap = await tx.get(doc(firestore, 'orders', existingOrderId));
            if (existingOrderSnap.exists()) {
              return mapOrderDoc(
                existingOrderSnap.id,
                existingOrderSnap.data() as Record<string, unknown>,
              );
            }
          }
        }

        const table: DiningTable | null = tableSnap.exists()
          ? ({ id: tableSnap.id, ...tableSnap.data() } as DiningTable)
          : null;

        const menuItemsMap = new Map<string, MenuItem>();
        const categoryIds = new Set<string>();
        for (const snap of menuItemSnaps) {
          if (snap.exists()) {
            const item = { id: snap.id, ...snap.data() } as MenuItem;
            menuItemsMap.set(item.id, item);
            if (item.categoryId) {
              categoryIds.add(item.categoryId);
            }
          }
        }

        const categorySnaps = await Promise.all(
          Array.from(categoryIds).map((catId) => tx.get(doc(firestore, 'categories', catId))),
        );
        const categoriesMap = new Map<string, Pick<MenuCategory, 'id' | 'isActive'>>();
        for (const snap of categorySnaps) {
          if (snap.exists()) {
            const data = snap.data();
            categoriesMap.set(snap.id, {
              id: snap.id,
              isActive: Boolean(data.isActive),
            });
          }
        }

        const snapshot = buildAuthoritativeOrderSnapshot({
          table,
          categories: categoriesMap,
          menuItems: menuItemsMap,
          request,
        });

        const orderRef = doc(collection(firestore, 'orders'));
        const statusEventRef = doc(collection(firestore, 'orders', orderRef.id, 'statusEvents'));
        const orderCode = generateOrderCode();

        const orderPayload = {
          orderCode,
          tableId: snapshot.tableId,
          tableName: snapshot.tableName,
          customerUid,
          status: 'new' as const,
          items: snapshot.items,
          itemCount: snapshot.itemCount,
          totalAmountVnd: snapshot.totalAmountVnd,
          idempotencyKey: request.idempotencyKey,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };

        tx.set(orderRef, orderPayload);
        tx.set(statusEventRef, {
          fromStatus: null,
          toStatus: 'new',
          actorUid: customerUid,
          actorRole: 'customer',
          createdAt: serverTimestamp(),
        });
        tx.set(idempotencyRef, {
          customerUid,
          idempotencyKey: request.idempotencyKey,
          orderId: orderRef.id,
          createdAt: serverTimestamp(),
        });

        return {
          id: orderRef.id,
          orderCode,
          tableId: snapshot.tableId,
          tableName: snapshot.tableName,
          customerUid,
          status: 'new',
          items: snapshot.items,
          itemCount: snapshot.itemCount,
          totalAmountVnd: snapshot.totalAmountVnd,
          idempotencyKey: request.idempotencyKey,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
      });
    } catch (error) {
      if (isOrderPlacementError(error)) {
        throw error;
      }
      throw createOrderPlacementError('ORDER_NETWORK_ERROR', error);
    }
  }

  subscribeMyOrders(
    onData: (orders: Order[]) => void,
    onError?: (err: FoundationError) => void,
  ): () => void {
    let cancelled = false;
    let unsubscribeSnapshot: (() => void) | null = null;

    async function start() {
      try {
        const { auth, firestore } = getFirebaseClients();
        const user = auth.currentUser ?? (await signInAnonymously(auth)).user;
        if (cancelled) return;

        const q = query(
          collection(firestore, 'orders'),
          where('customerUid', '==', user.uid),
          orderBy('createdAt', 'desc'),
        );

        unsubscribeSnapshot = onSnapshot(
          q,
          (snapshot) => {
            onData(
              snapshot.docs.map((d) => mapOrderDoc(d.id, d.data() as Record<string, unknown>)),
            );
          },
          (err) => {
            onError?.(createOrderPlacementError('ORDER_NETWORK_ERROR', err));
          },
        );
      } catch (err) {
        if (!cancelled) {
          onError?.(createOrderPlacementError('ORDER_NETWORK_ERROR', err));
        }
      }
    }

    void start();

    return () => {
      cancelled = true;
      unsubscribeSnapshot?.();
    };
  }

  subscribeRecentOrders(
    onData: (orders: Order[]) => void,
    onError?: (err: FoundationError) => void,
    limitCount = 50,
  ): () => void {
    const { firestore } = getFirebaseClients();
    const q = query(
      collection(firestore, 'orders'),
      orderBy('createdAt', 'desc'),
      limit(limitCount),
    );
    return onSnapshot(
      q,
      (snapshot) => {
        onData(
          snapshot.docs.map((d) => mapOrderDoc(d.id, d.data() as Record<string, unknown>)),
        );
      },
      (err) => {
        onError?.(createAdminOrderError('ADMIN_ORDER_NETWORK_ERROR', err));
      },
    );
  }

  async fetchMoreOrders(cursor: unknown, limitCount = 50): Promise<OrderHistoryPage> {
    try {
      const { firestore } = getFirebaseClients();
      const q = cursor
        ? query(
            collection(firestore, 'orders'),
            orderBy('createdAt', 'desc'),
            startAfter(cursor as QueryDocumentSnapshot),
            limit(limitCount),
          )
        : query(
            collection(firestore, 'orders'),
            orderBy('createdAt', 'desc'),
            limit(limitCount),
          );

      const snapshot = await getDocs(q);
      const orders = snapshot.docs.map((d) =>
        mapOrderDoc(d.id, d.data() as Record<string, unknown>),
      );
      const lastDoc = snapshot.docs[snapshot.docs.length - 1];

      return {
        orders,
        hasMore: snapshot.docs.length >= limitCount,
        lastCreatedAtCursor: lastDoc,
      };
    } catch (error) {
      throw createAdminOrderError('ADMIN_ORDER_NETWORK_ERROR', error);
    }
  }

  subscribeOrderStatusEvents(
    orderId: string,
    onData: (events: OrderStatusEvent[]) => void,
    onError?: (err: FoundationError) => void,
  ): () => void {
    const { firestore } = getFirebaseClients();
    const q = query(
      collection(firestore, 'orders', orderId, 'statusEvents'),
      orderBy('createdAt', 'asc'),
    );
    return onSnapshot(
      q,
      (snapshot) => {
        onData(
          snapshot.docs.map((d) =>
            mapOrderStatusEventDoc(d.id, d.data() as Record<string, unknown>),
          ),
        );
      },
      (err) => {
        onError?.(createAdminOrderError('ADMIN_ORDER_NETWORK_ERROR', err));
      },
    );
  }

  async transitionOrderStatus(request: TransitionOrderRequest): Promise<Order> {
    const { normalizedReason } = validateOrderTransition({
      fromStatus: request.expectedFromStatus,
      toStatus: request.toStatus,
      reason: request.reason,
    });

    try {
      const { auth, firestore } = getFirebaseClients();
      const adminUser = auth.currentUser;
      if (!adminUser || adminUser.isAnonymous) {
        throw createAdminOrderError('ADMIN_ORDER_ACCESS_DENIED');
      }

      const orderRef = doc(firestore, 'orders', request.orderId);
      const statusEventRef = doc(collection(firestore, 'orders', request.orderId, 'statusEvents'));
      const auditRef = doc(collection(firestore, 'auditEvents'));

      return await runTransaction(firestore, async (tx) => {
        const orderSnap = await tx.get(orderRef);
        if (!orderSnap.exists()) {
          throw createAdminOrderError('ADMIN_ORDER_NOT_FOUND');
        }

        const currentData = orderSnap.data() as Record<string, unknown>;
        const actualStatus = toOrderStatus(currentData.status);
        if (actualStatus !== request.expectedFromStatus) {
          throw createAdminOrderError('ADMIN_ORDER_CONFLICT');
        }

        const milestoneField = getTimestampFieldForStatus(request.toStatus);
        const orderUpdate: Record<string, unknown> = {
          status: request.toStatus,
          updatedAt: serverTimestamp(),
        };
        if (milestoneField) {
          orderUpdate[milestoneField] = serverTimestamp();
        }
        if (request.toStatus === 'rejected') {
          orderUpdate.rejectionReason = normalizedReason;
        }

        tx.update(orderRef, orderUpdate);

        tx.set(statusEventRef, {
          fromStatus: request.expectedFromStatus,
          toStatus: request.toStatus,
          actorUid: adminUser.uid,
          actorRole: 'admin',
          reason: normalizedReason,
          createdAt: serverTimestamp(),
        });

        tx.set(auditRef, {
          actorUid: adminUser.uid,
          actorRole: 'admin',
          action: 'order.transition',
          entityType: 'order',
          entityId: request.orderId,
          details: {
            orderCode: String(currentData.orderCode ?? ''),
            fromStatus: request.expectedFromStatus,
            toStatus: request.toStatus,
            ...(normalizedReason ? { reason: normalizedReason } : {}),
          },
          createdAt: serverTimestamp(),
        });

        return mapOrderDoc(orderSnap.id, {
          ...currentData,
          status: request.toStatus,
          ...(normalizedReason ? { rejectionReason: normalizedReason } : {}),
          updatedAt: new Date().toISOString(),
        });
      });
    } catch (error) {
      if (isAdminOrderError(error)) {
        throw error;
      }
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        (error as { code: unknown }).code === 'permission-denied'
      ) {
        throw createAdminOrderError('ADMIN_ORDER_ACCESS_DENIED', error);
      }
      throw createAdminOrderError('ADMIN_ORDER_NETWORK_ERROR', error);
    }
  }

  async createAdminTableOrder(rawRequest: AdminCreateOrderRequest): Promise<Order> {
    if (!rawRequest.tableId.trim() || rawRequest.items.length < 1 || rawRequest.items.length > 30) {
      throw createOrderPlacementError('ORDER_EMPTY_OR_INVALID');
    }

    try {
      const { auth, firestore } = getFirebaseClients();
      const adminUser = auth.currentUser;
      if (!adminUser || adminUser.isAnonymous) {
        throw createAdminOrderError('ADMIN_ORDER_ACCESS_DENIED');
      }

      return await runTransaction(firestore, async (tx) => {
        const isTakeaway = rawRequest.tableId === TAKEAWAY_TABLE_ID;
        const uniqueItemIds = Array.from(new Set(rawRequest.items.map((item) => item.menuItemId)));
        const [tableSnap, ...menuItemSnaps] = await Promise.all([
          isTakeaway ? Promise.resolve(null) : tx.get(doc(firestore, 'tables', rawRequest.tableId)),
          ...uniqueItemIds.map((itemId) => tx.get(doc(firestore, 'menuItems', itemId))),
        ]);
        const table: DiningTable | null = isTakeaway
          ? {
              id: TAKEAWAY_TABLE_ID,
              code: 'MANG-VE',
              codeNormalized: 'mang-ve',
              name: TAKEAWAY_TABLE_NAME,
              row: 0,
              column: 0,
              sortOrder: 0,
              isActive: true,
              qrToken: TAKEAWAY_TABLE_ID,
            }
          : tableSnap && tableSnap.exists()
            ? ({ id: tableSnap.id, ...tableSnap.data() } as DiningTable)
            : null;

        if (!table || !table.isActive) {
          throw createOrderPlacementError('ORDER_TABLE_UNAVAILABLE');
        }

        const menuItemsMap = new Map<string, MenuItem>();
        const categoryIds = new Set<string>();
        for (const snap of menuItemSnaps) {
          if (snap.exists()) {
            const item = { id: snap.id, ...snap.data() } as MenuItem;
            menuItemsMap.set(item.id, item);
            if (item.categoryId) {
              categoryIds.add(item.categoryId);
            }
          }
        }

        const categorySnaps = await Promise.all(
          Array.from(categoryIds).map((catId) => tx.get(doc(firestore, 'categories', catId))),
        );
        const categoriesMap = new Map<string, Pick<MenuCategory, 'id' | 'isActive'>>();
        for (const snap of categorySnaps) {
          if (snap.exists()) {
            const data = snap.data();
            categoriesMap.set(snap.id, {
              id: snap.id,
              isActive: Boolean(data.isActive),
            });
          }
        }

        const snapshot = buildAuthoritativeOrderSnapshot({
          table,
          categories: categoriesMap,
          menuItems: menuItemsMap,
          request: {
            tableId: table.id,
            qrToken: table.qrToken,
            idempotencyKey: `admin_${Date.now()}`,
            items: rawRequest.items,
          },
        });

        const orderRef = doc(collection(firestore, 'orders'));
        const statusEventRef = doc(collection(firestore, 'orders', orderRef.id, 'statusEvents'));
        const auditRef = doc(collection(firestore, 'auditEvents'));
        const orderCode = generateOrderCode();

        tx.set(orderRef, {
          orderCode,
          tableId: snapshot.tableId,
          tableName: snapshot.tableName,
          customerUid: adminUser.uid,
          status: 'confirmed',
          items: snapshot.items,
          itemCount: snapshot.itemCount,
          totalAmountVnd: snapshot.totalAmountVnd,
          idempotencyKey: `admin_${orderRef.id}`,
          confirmedAt: serverTimestamp(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        tx.set(statusEventRef, {
          fromStatus: null,
          toStatus: 'confirmed',
          actorUid: adminUser.uid,
          actorRole: 'admin',
          reason: null,
          createdAt: serverTimestamp(),
        });

        tx.set(auditRef, {
          actorUid: adminUser.uid,
          actorRole: 'admin',
          action: 'order.admin_create',
          entityType: 'order',
          entityId: orderRef.id,
          details: {
            orderCode,
            tableId: snapshot.tableId,
            totalAmountVnd: snapshot.totalAmountVnd,
          },
          createdAt: serverTimestamp(),
        });

        return {
          id: orderRef.id,
          orderCode,
          tableId: snapshot.tableId,
          tableName: snapshot.tableName,
          customerUid: adminUser.uid,
          status: 'confirmed',
          items: snapshot.items,
          itemCount: snapshot.itemCount,
          totalAmountVnd: snapshot.totalAmountVnd,
          idempotencyKey: `admin_${orderRef.id}`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
      });
    } catch (error) {
      if (isOrderPlacementError(error) || isAdminOrderError(error)) {
        throw error;
      }
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        (error as { code?: string }).code === 'permission-denied'
      ) {
        throw createAdminOrderError('ADMIN_ORDER_ACCESS_DENIED', error);
      }
      throw createAdminOrderError('ADMIN_ORDER_NETWORK_ERROR', error);
    }
  }

  async adjustAdminOrderItems(request: AdminAdjustOrderItemsRequest): Promise<Order> {
    try {
      const { auth, firestore } = getFirebaseClients();
      const adminUser = auth.currentUser;
      if (!adminUser || adminUser.isAnonymous) {
        throw createAdminOrderError('ADMIN_ORDER_ACCESS_DENIED');
      }

      const orderRef = doc(firestore, 'orders', request.orderId);
      return await runTransaction(firestore, async (tx) => {
        const snap = await tx.get(orderRef);
        if (!snap.exists()) {
          throw createAdminOrderError('ADMIN_ORDER_NOT_FOUND');
        }
        const raw = snap.data() as Record<string, unknown>;
        const existing = mapOrderDoc(snap.id, raw);
        if (!ACTIVE_QUEUE_STATUSES.has(existing.status)) {
          throw createAdminOrderError('ADMIN_ORDER_INVALID_TRANSITION');
        }

        const auditRef = doc(collection(firestore, 'auditEvents'));
        if (request.items.length === 0) {
          const reason = request.reason?.trim() || 'Hết món';
          const statusEventRef = doc(collection(firestore, 'orders', orderRef.id, 'statusEvents'));
          tx.update(orderRef, {
            status: 'rejected',
            rejectionReason: reason,
            rejectedAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          tx.set(statusEventRef, {
            fromStatus: existing.status,
            toStatus: 'rejected',
            actorUid: adminUser.uid,
            actorRole: 'admin',
            reason,
            createdAt: serverTimestamp(),
          });
          tx.set(auditRef, {
            actorUid: adminUser.uid,
            actorRole: 'admin',
            action: 'order.admin_adjust_items',
            entityType: 'order',
            entityId: orderRef.id,
            details: {
              orderCode: existing.orderCode,
              fromItemCount: existing.itemCount,
              toItemCount: 0,
              reason,
            },
            createdAt: serverTimestamp(),
          });
          return {
            ...existing,
            status: 'rejected',
            rejectionReason: reason,
            updatedAt: new Date().toISOString(),
          };
        }

        const sanitizedItems = request.items
          .filter((item) => item.quantity > 0)
          .map((item) => ({
            ...item,
            lineTotalVnd: item.unitPriceVnd * item.quantity,
          }));
        const itemCount = sanitizedItems.reduce((sum, item) => sum + item.quantity, 0);
        const totalAmountVnd = sanitizedItems.reduce((sum, item) => sum + item.lineTotalVnd, 0);

        tx.update(orderRef, {
          items: sanitizedItems,
          itemCount,
          totalAmountVnd,
          updatedAt: serverTimestamp(),
        });
        tx.set(auditRef, {
          actorUid: adminUser.uid,
          actorRole: 'admin',
          action: 'order.admin_adjust_items',
          entityType: 'order',
          entityId: orderRef.id,
          details: {
            orderCode: existing.orderCode,
            fromItemCount: existing.itemCount,
            toItemCount: itemCount,
            totalAmountVnd,
          },
          createdAt: serverTimestamp(),
        });

        return {
          ...existing,
          items: sanitizedItems,
          itemCount,
          totalAmountVnd,
          updatedAt: new Date().toISOString(),
        };
      });
    } catch (error) {
      if (isOrderPlacementError(error) || isAdminOrderError(error)) {
        throw error;
      }
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        (error as { code?: string }).code === 'permission-denied'
      ) {
        throw createAdminOrderError('ADMIN_ORDER_ACCESS_DENIED', error);
      }
      throw createAdminOrderError('ADMIN_ORDER_NETWORK_ERROR', error);
    }
  }
}

export const firestoreOrderRepository = new FirestoreOrderRepository();
