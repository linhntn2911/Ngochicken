import { signInAnonymously } from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  startAfter,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import type { FoundationError } from '../../../core/errors/error-messages';
import { getFirebaseClients } from '../../../core/firebase/client';
import type { MenuCategory, MenuItem } from '../../menu/domain/menu-entities';
import type { DiningTable } from '../../tables/domain/table-layout';
import {
  generateOrderCode,
  type Order,
  type OrderStatus,
  type OrderStatusEvent,
} from '../domain/order-entities';
import { buildAuthoritativeOrderSnapshot } from '../domain/order-pricing';
import type {
  AdminOrderRepository,
  OrderHistoryPage,
  OrderRepository,
  PlaceOrderRequest,
  TransitionOrderRequest,
} from '../domain/order-repository';
import { validateOrderTransition } from '../domain/order-transitions';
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

export class FirestoreOrderRepository implements OrderRepository, AdminOrderRepository {
  async placeOrder(rawRequest: PlaceOrderRequest): Promise<Order> {
    const request = validatePlaceOrderRequest(rawRequest);

    try {
      const { auth, firestore } = getFirebaseClients();
      const user = auth.currentUser ?? (await signInAnonymously(auth)).user;
      const customerUid = user.uid;

      const idempotencyDocId = `${customerUid}_${request.idempotencyKey}`;
      const idempotencyRef = doc(firestore, 'orderIdempotency', idempotencyDocId);

      return await runTransaction(firestore, async (tx) => {
        const existingIdemSnap = await tx.get(idempotencyRef);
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

        const tableSnap = await tx.get(doc(firestore, 'tables', request.tableId));
        const table: DiningTable | null = tableSnap.exists()
          ? ({ id: tableSnap.id, ...tableSnap.data() } as DiningTable)
          : null;

        const uniqueItemIds = Array.from(new Set(request.items.map((item) => item.menuItemId)));
        const menuItemSnaps = await Promise.all(
          uniqueItemIds.map((itemId) => tx.get(doc(firestore, 'menuItems', itemId))),
        );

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
}

export const firestoreOrderRepository = new FirestoreOrderRepository();
