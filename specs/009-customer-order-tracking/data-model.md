# Data Model: Customer Order Tracking

Reuses `Order` (`orders/{orderId}`) and `OrderStatusEvent` (`orders/{orderId}/statusEvents/{eventId}`) from `007-order-placement` and `008-admin-order-management`:

- **Order**: `id`, `orderCode`, `tableId`, `tableName`, `customerUid`, `status` (`'new' | 'confirmed' | 'preparing' | 'ready' | 'completed' | 'rejected'`), `rejectionReason`, `items`, `itemCount`, `totalAmountVnd`, `createdAt`, `updatedAt`.
- **OrderStatusEvent**: `id`, `fromStatus`, `toStatus`, `actorUid`, `actorRole` (`'customer' | 'admin'`), `reason`, `createdAt`.
