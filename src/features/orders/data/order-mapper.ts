import { z } from 'zod';
import { createFoundationError, type FoundationError } from '../../../core/errors/error-messages';
import { vi } from '../../../core/i18n/vi';
import type { Order, OrderItem, OrderStatus, OrderStatusEvent } from '../domain/order-entities';
import type {
  AdminOrderErrorCode,
  OrderPlacementErrorCode,
  PlaceOrderRequest,
} from '../domain/order-repository';

export const placeOrderItemSchema = z.object({
  menuItemId: z.string().trim().min(1),
  sizeLabel: z.enum(['M', 'L']).optional(),
  quantity: z.number().int().min(1).max(20),
  note: z
    .string()
    .transform((val) => val.trim().slice(0, 300))
    .default(''),
});

export const placeOrderRequestSchema = z.object({
  tableId: z.string().trim().min(1),
  qrToken: z.string().trim().min(1),
  idempotencyKey: z.string().trim().min(1).max(128),
  items: z.array(placeOrderItemSchema).min(1).max(30),
});

export function validatePlaceOrderRequest(input: unknown): PlaceOrderRequest {
  const parsed = placeOrderRequestSchema.safeParse(input);
  if (!parsed.success) {
    throw createOrderPlacementError('ORDER_EMPTY_OR_INVALID', parsed.error);
  }
  return parsed.data;
}

export function createOrderPlacementError(
  code: OrderPlacementErrorCode,
  cause?: unknown,
): FoundationError {
  switch (code) {
    case 'ORDER_EMPTY_OR_INVALID':
      return createFoundationError(code, vi.orders.errors.emptyOrInvalid, {
        retryable: false,
        cause,
      });
    case 'ORDER_TABLE_UNAVAILABLE':
      return createFoundationError(code, vi.orders.errors.tableUnavailable, {
        retryable: false,
        cause,
      });
    case 'ORDER_ITEM_UNAVAILABLE':
      return createFoundationError(code, vi.orders.errors.itemUnavailable, {
        retryable: false,
        cause,
      });
    case 'ORDER_NETWORK_ERROR':
      return createFoundationError(code, vi.orders.errors.networkError, {
        retryable: true,
        cause,
      });
  }
}

const VALID_ORDER_STATUSES: ReadonlySet<string> = new Set([
  'new',
  'confirmed',
  'preparing',
  'ready',
  'completed',
  'rejected',
]);

export function toOrderStatus(raw: unknown): OrderStatus {
  return typeof raw === 'string' && VALID_ORDER_STATUSES.has(raw)
    ? (raw as OrderStatus)
    : 'new';
}

function toIsoTimestamp(raw: unknown): string | undefined {
  if (
    typeof raw === 'object' &&
    raw !== null &&
    'toDate' in raw &&
    typeof (raw as { toDate: () => Date }).toDate === 'function'
  ) {
    return (raw as { toDate: () => Date }).toDate().toISOString();
  }
  return typeof raw === 'string' ? raw : undefined;
}

export function createAdminOrderError(
  code: AdminOrderErrorCode,
  cause?: unknown,
): FoundationError {
  switch (code) {
    case 'ADMIN_ORDER_CONFLICT':
      return createFoundationError(code, vi.orders.errors.adminConflict, {
        retryable: true,
        cause,
      });
    case 'ADMIN_ORDER_INVALID_TRANSITION':
      return createFoundationError(code, vi.orders.errors.adminInvalidTransition, {
        retryable: false,
        cause,
      });
    case 'ADMIN_ORDER_REJECTION_REASON_REQUIRED':
      return createFoundationError(code, vi.orders.errors.adminRejectionReasonRequired, {
        retryable: false,
        cause,
      });
    case 'ADMIN_ORDER_NOT_FOUND':
      return createFoundationError(code, vi.orders.errors.adminNotFound, {
        retryable: false,
        cause,
      });
    case 'ADMIN_ORDER_ACCESS_DENIED':
      return createFoundationError(code, vi.orders.errors.adminAccessDenied, {
        retryable: false,
        cause,
      });
    case 'ADMIN_ORDER_NETWORK_ERROR':
      return createFoundationError(code, vi.orders.errors.adminNetworkError, {
        retryable: true,
        cause,
      });
  }
}

export function mapOrderDoc(id: string, data: Record<string, unknown>): Order {
  const rawItems = Array.isArray(data.items) ? data.items : [];
  const items: OrderItem[] = rawItems.map((raw) => {
    const record = (raw ?? {}) as Record<string, unknown>;
    return {
      menuItemId: String(record.menuItemId ?? ''),
      name: String(record.name ?? ''),
      sizeLabel: record.sizeLabel === 'M' || record.sizeLabel === 'L' ? record.sizeLabel : null,
      unitPriceVnd: Number(record.unitPriceVnd ?? 0),
      quantity: Number(record.quantity ?? 0),
      note: String(record.note ?? ''),
      lineTotalVnd: Number(record.lineTotalVnd ?? 0),
    };
  });

  return {
    id,
    orderCode: String(data.orderCode ?? ''),
    tableId: String(data.tableId ?? ''),
    tableName: String(data.tableName ?? ''),
    customerUid: String(data.customerUid ?? ''),
    status: toOrderStatus(data.status),
    items,
    itemCount: Number(data.itemCount ?? 0),
    totalAmountVnd: Number(data.totalAmountVnd ?? 0),
    idempotencyKey: String(data.idempotencyKey ?? ''),
    rejectionReason: typeof data.rejectionReason === 'string' ? data.rejectionReason : null,
    confirmedAt: toIsoTimestamp(data.confirmedAt),
    preparingAt: toIsoTimestamp(data.preparingAt),
    readyAt: toIsoTimestamp(data.readyAt),
    completedAt: toIsoTimestamp(data.completedAt),
    rejectedAt: toIsoTimestamp(data.rejectedAt),
    createdAt: toIsoTimestamp(data.createdAt),
    updatedAt: toIsoTimestamp(data.updatedAt),
  };
}

export function mapOrderStatusEventDoc(
  id: string,
  data: Record<string, unknown>,
): OrderStatusEvent {
  return {
    id,
    fromStatus: data.fromStatus === null ? null : toOrderStatus(data.fromStatus),
    toStatus: toOrderStatus(data.toStatus),
    actorUid: String(data.actorUid ?? ''),
    actorRole: data.actorRole === 'admin' ? 'admin' : 'customer',
    reason: typeof data.reason === 'string' ? data.reason : null,
    createdAt: toIsoTimestamp(data.createdAt),
  };
}
