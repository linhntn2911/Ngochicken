# Admin Order Management Contracts

## Allowed Lifecycle Transitions

```ts
export const ALLOWED_ORDER_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  new: ['confirmed', 'rejected'],
  confirmed: ['preparing'],
  preparing: ['ready'],
  ready: ['completed'],
  completed: [],
  rejected: [],
};
```

## Admin Order Repository Interface

```ts
export interface TransitionOrderRequest {
  orderId: string;
  expectedFromStatus: OrderStatus;
  toStatus: OrderStatus;
  reason?: string;
}

export interface OrderHistoryPage {
  orders: Order[];
  hasMore: boolean;
  lastCreatedAtCursor?: unknown;
}

export interface AdminOrderRepository {
  subscribeRecentOrders(
    onData: (orders: Order[]) => void,
    onError?: (err: FoundationError) => void,
    limitCount?: number,
  ): () => void;
  fetchMoreOrders(cursor: unknown, limitCount?: number): Promise<OrderHistoryPage>;
  subscribeOrderStatusEvents(
    orderId: string,
    onData: (events: OrderStatusEvent[]) => void,
    onError?: (err: FoundationError) => void,
  ): () => void;
  transitionOrderStatus(request: TransitionOrderRequest): Promise<Order>;
}
```

## Error Codes

- `ADMIN_ORDER_CONFLICT`: Order status changed by another admin before transition committed.
- `ADMIN_ORDER_INVALID_TRANSITION`: Backward, skipped, or terminal transition attempted.
- `ADMIN_ORDER_REJECTION_REASON_REQUIRED`: Rejection attempted without a valid `1–300` char reason.
- `ADMIN_ORDER_NOT_FOUND`: Target order document does not exist.
- `ADMIN_ORDER_ACCESS_DENIED`: Caller is not an active admin.
- `ADMIN_ORDER_NETWORK_ERROR`: Firestore network/transaction error.

## Security Rules Invariants (`firestore.rules`)

- `orders/{orderId}` `update`: allowed only if `isActiveAdmin()`, immutable snapshot fields are unchanged, `(resource.data.status -> request.resource.data.status)` is in the allowed transition set, and `rejectionReason` is `1–300` chars when `status == 'rejected'`. `delete` remains `false`.
- `orders/{orderId}/statusEvents/{eventId}` `create`: allowed for `isActiveAdmin()` when `actorUid == request.auth.uid && actorRole == 'admin'`.
- `auditEvents/{eventId}` `create`: already restricted to `isActiveAdmin()` with `actorUid == request.auth.uid && actorRole == 'admin'`.
