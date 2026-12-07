import type { Order } from '../../orders/domain/order-entities';

export interface OrderAlertItem {
  orderId: string;
  orderCode: string;
  tableName: string;
  itemCount: number;
  totalAmountVnd: number;
  read: boolean;
}

export function detectNewIncomingOrders(
  knownOrderIds: ReadonlySet<string>,
  orders: readonly Order[],
): Order[] {
  return orders.filter(
    (order) => order.status === 'new' && !knownOrderIds.has(order.id),
  );
}

export function toOrderAlertItem(order: Order): OrderAlertItem {
  return {
    orderId: order.id,
    orderCode: order.orderCode,
    tableName: order.tableName,
    itemCount: order.itemCount,
    totalAmountVnd: order.totalAmountVnd,
    read: false,
  };
}
