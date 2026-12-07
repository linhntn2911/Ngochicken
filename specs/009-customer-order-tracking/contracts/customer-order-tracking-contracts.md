# Customer Order Tracking Contracts

## Repository Interface (`CustomerOrderTrackingRepository`)

```ts
export interface CustomerOrderTrackingRepository {
  subscribeMyOrders(
    onData: (orders: Order[]) => void,
    onError?: (err: FoundationError) => void,
  ): () => void;
  subscribeOrderStatusEvents(
    orderId: string,
    onData: (events: OrderStatusEvent[]) => void,
    onError?: (err: FoundationError) => void,
  ): () => void;
}
```

## Security Rules Invariants (`firestore.rules`)

- `orders/{orderId}` `read`: `isActiveAdmin() || (isSignedIn() && resource.data.customerUid == request.auth.uid)`.
- `orders/{orderId}/statusEvents/{eventId}` `read`: `isActiveAdmin() || (isSignedIn() && get(/databases/$(database)/documents/orders/$(orderId)).data.customerUid == request.auth.uid)`.
- Tracking is strictly read-only; no order creation or mutation is triggered from tracking views.
