import { createAdminOrderError } from '../data/order-mapper';
import type { OrderStatus } from './order-entities';

export const ALLOWED_ORDER_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  new: ['confirmed', 'rejected'],
  confirmed: ['completed', 'preparing'],
  preparing: ['ready'],
  ready: ['completed'],
  completed: [],
  rejected: [],
};

export const ACTIVE_QUEUE_STATUSES: ReadonlySet<OrderStatus> = new Set([
  'new',
  'confirmed',
  'preparing',
  'ready',
]);

export function normalizeRejectionReason(reason: string | undefined | null): string {
  return (reason ?? '').trim();
}

export function validateOrderTransition(params: {
  fromStatus: OrderStatus;
  toStatus: OrderStatus;
  reason?: string;
}): { normalizedReason: string | null } {
  const { fromStatus, toStatus, reason } = params;
  const allowed = ALLOWED_ORDER_TRANSITIONS[fromStatus] ?? [];

  if (!allowed.includes(toStatus)) {
    throw createAdminOrderError('ADMIN_ORDER_INVALID_TRANSITION');
  }

  if (toStatus === 'rejected') {
    const normalized = normalizeRejectionReason(reason);
    if (normalized.length < 1 || normalized.length > 300) {
      throw createAdminOrderError('ADMIN_ORDER_REJECTION_REASON_REQUIRED');
    }
    return { normalizedReason: normalized };
  }

  return { normalizedReason: null };
}
