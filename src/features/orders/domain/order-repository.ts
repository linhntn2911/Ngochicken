import type { FoundationError } from '../../../core/errors/error-messages';
import type { DrinkSizeLabel } from '../../menu/domain/menu-entities';
import type { Order, OrderStatus, OrderStatusEvent } from './order-entities';

export type OrderPlacementErrorCode =
  | 'ORDER_EMPTY_OR_INVALID'
  | 'ORDER_TABLE_UNAVAILABLE'
  | 'ORDER_ITEM_UNAVAILABLE'
  | 'ORDER_NETWORK_ERROR';

export type AdminOrderErrorCode =
  | 'ADMIN_ORDER_CONFLICT'
  | 'ADMIN_ORDER_INVALID_TRANSITION'
  | 'ADMIN_ORDER_REJECTION_REASON_REQUIRED'
  | 'ADMIN_ORDER_NOT_FOUND'
  | 'ADMIN_ORDER_ACCESS_DENIED'
  | 'ADMIN_ORDER_NETWORK_ERROR';

export interface PlaceOrderItemInput {
  menuItemId: string;
  sizeLabel?: DrinkSizeLabel;
  quantity: number;
  note: string;
}

export interface PlaceOrderRequest {
  tableId: string;
  qrToken: string;
  idempotencyKey: string;
  items: PlaceOrderItemInput[];
}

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

export interface OrderRepository {
  placeOrder(request: PlaceOrderRequest): Promise<Order>;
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
