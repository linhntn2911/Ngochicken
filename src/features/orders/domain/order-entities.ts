import type { DrinkSizeLabel } from '../../menu/domain/menu-entities';

export const TAKEAWAY_TABLE_ID = 'takeaway';
export const TAKEAWAY_TABLE_NAME = 'Mang về';

export type OrderStatus =
  | 'new'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'completed'
  | 'rejected';

export interface OrderItem {
  menuItemId: string;
  name: string;
  sizeLabel?: DrinkSizeLabel | null;
  unitPriceVnd: number;
  quantity: number;
  note: string;
  lineTotalVnd: number;
}

export interface Order {
  id: string;
  orderCode: string;
  tableId: string;
  tableName: string;
  customerUid: string;
  status: OrderStatus;
  items: OrderItem[];
  itemCount: number;
  totalAmountVnd: number;
  idempotencyKey: string;
  rejectionReason?: string | null;
  confirmedAt?: string;
  preparingAt?: string;
  readyAt?: string;
  completedAt?: string;
  rejectedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface OrderStatusEvent {
  id: string;
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus;
  actorUid: string;
  actorRole: 'customer' | 'admin';
  reason?: string | null;
  createdAt?: string;
}

export interface OrderIdempotencyRecord {
  customerUid: string;
  idempotencyKey: string;
  orderId: string;
  createdAt?: string;
}

export function generateOrderCode(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, '0');
  return `NC-${year}${month}${day}-${suffix}`;
}

export function generateIdempotencyKey(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return `idem_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}
