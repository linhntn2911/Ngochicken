# Order Placement Contracts

## Repository Interface (`OrderRepository`)

```ts
export interface PlaceOrderRequest {
  tableId: string;
  qrToken: string;
  idempotencyKey: string;
  items: Array<{
    menuItemId: string;
    sizeLabel?: 'M' | 'L';
    quantity: number;
    note: string;
  }>;
}

export interface OrderRepository {
  placeOrder(request: PlaceOrderRequest): Promise<Order>;
}
```

## Error Codes

- `ORDER_EMPTY_OR_INVALID`: Empty cart, `> 30` lines, or invalid quantity (`< 1` or `> 20`).
- `ORDER_TABLE_UNAVAILABLE`: Table missing, inactive, or `qrToken` mismatch.
- `ORDER_ITEM_UNAVAILABLE`: One or more items are unavailable, hidden, or belong to an inactive category.
- `ORDER_NETWORK_ERROR`: Network/transaction failure (retryable; cart and `idempotencyKey` preserved).

## Security Rules Invariants

- `orders/{orderId}`: `read` if `isActiveAdmin() || (isSignedIn() && resource.data.customerUid == request.auth.uid)`; `create` if `isSignedIn() && request.resource.data.customerUid == request.auth.uid && request.resource.data.status == 'new' && request.resource.data.totalAmountVnd > 0 && request.resource.data.items.size() >= 1 && request.resource.data.items.size() <= 30`; `update, delete: if false` (until Feature 07 admin transitions).
- `orders/{orderId}/statusEvents/{eventId}`: `read` if `isActiveAdmin()` or order owner; `create` if `isSignedIn() && request.resource.data.fromStatus == null && request.resource.data.toStatus == 'new' && request.resource.data.actorUid == request.auth.uid`; `update, delete: if false`.
- `orderIdempotency/{keyId}`: `read` if `isSignedIn() && resource.data.customerUid == request.auth.uid`; `create` if `isSignedIn() && request.resource.data.customerUid == request.auth.uid`; `update, delete: if false`.
