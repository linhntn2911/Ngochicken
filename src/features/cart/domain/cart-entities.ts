import type { DrinkSizeLabel, MenuItem } from '../../menu/domain/menu-entities';

export const MIN_CART_QTY = 1;
export const MAX_CART_QTY = 20;
export const MAX_NOTE_LENGTH = 300;

export interface CustomerTableSession {
  sessionId: string;
  tableId: string;
  tableName: string;
}

export interface CartItem {
  lineKey: string;
  menuItemId: string;
  name: string;
  sizeLabel?: DrinkSizeLabel;
  unitPriceVnd: number;
  quantity: number;
  note: string;
  isAvailable: boolean;
}

export interface CartState {
  items: CartItem[];
  totalQuantity: number;
  subtotalVnd: number;
  hasUnavailableItems: boolean;
}

export function buildCartLineKey(menuItemId: string, sizeLabel?: DrinkSizeLabel): string {
  return sizeLabel ? `${menuItemId}::${sizeLabel}` : menuItemId;
}

export function clampCartQuantity(quantity: number): number {
  if (!Number.isFinite(quantity)) return MIN_CART_QTY;
  return Math.min(MAX_CART_QTY, Math.max(MIN_CART_QTY, Math.trunc(quantity)));
}

export function sanitizeCartNote(note: string): string {
  return note.trim().slice(0, MAX_NOTE_LENGTH);
}

export function resolveUnitPrice(item: MenuItem, sizeLabel?: DrinkSizeLabel): number {
  if (sizeLabel && item.variants && item.variants.length > 0) {
    const found = item.variants.find((v) => v.label === sizeLabel);
    if (found) return found.priceVnd;
  }
  return item.priceVnd;
}

export function addCartItem(
  items: readonly CartItem[],
  menuItem: MenuItem,
  options?: { sizeLabel?: DrinkSizeLabel; quantity?: number; note?: string },
): CartItem[] {
  if (!menuItem.isAvailable || !menuItem.isVisible) {
    return [...items];
  }

  const sizeLabel =
    options?.sizeLabel ??
    (menuItem.variants && menuItem.variants.length > 0 ? menuItem.variants[0]?.label : undefined);
  const lineKey = buildCartLineKey(menuItem.id, sizeLabel);
  const unitPriceVnd = resolveUnitPrice(menuItem, sizeLabel);
  const delta = clampCartQuantity(options?.quantity ?? 1);

  const existing = items.find((i) => i.lineKey === lineKey);
  if (existing) {
    return items.map((i) =>
      i.lineKey === lineKey
        ? {
            ...i,
            unitPriceVnd,
            quantity: clampCartQuantity(i.quantity + delta),
            note: options?.note !== undefined ? sanitizeCartNote(options.note) : i.note,
            isAvailable: true,
          }
        : i,
    );
  }

  return [
    ...items,
    {
      lineKey,
      menuItemId: menuItem.id,
      name: menuItem.name,
      sizeLabel,
      unitPriceVnd,
      quantity: delta,
      note: sanitizeCartNote(options?.note ?? ''),
      isAvailable: true,
    },
  ];
}

export function updateCartItemQuantity(
  items: readonly CartItem[],
  lineKey: string,
  nextQuantity: number,
): CartItem[] {
  if (!Number.isFinite(nextQuantity) || nextQuantity <= 0) {
    return items.filter((i) => i.lineKey !== lineKey);
  }
  const clamped = clampCartQuantity(nextQuantity);
  return items.map((i) => (i.lineKey === lineKey ? { ...i, quantity: clamped } : i));
}

export function updateCartItemNote(
  items: readonly CartItem[],
  lineKey: string,
  note: string,
): CartItem[] {
  const sanitized = note.slice(0, MAX_NOTE_LENGTH);
  return items.map((i) => (i.lineKey === lineKey ? { ...i, note: sanitized } : i));
}

export function removeCartItem(items: readonly CartItem[], lineKey: string): CartItem[] {
  return items.filter((i) => i.lineKey !== lineKey);
}

export function reconcileCartWithCatalog(
  items: readonly CartItem[],
  liveItems: readonly MenuItem[],
): CartItem[] {
  if (liveItems.length === 0) {
    return [...items];
  }
  const byId = new Map(liveItems.map((m) => [m.id, m]));
  return items.map((cartItem) => {
    const live = byId.get(cartItem.menuItemId);
    if (!live || !live.isVisible || !live.isAvailable) {
      return { ...cartItem, isAvailable: false };
    }
    return {
      ...cartItem,
      name: live.name,
      unitPriceVnd: resolveUnitPrice(live, cartItem.sizeLabel),
      isAvailable: true,
    };
  });
}

export function computeCartSummary(items: readonly CartItem[]): CartState {
  let totalQuantity = 0;
  let subtotalVnd = 0;
  let hasUnavailableItems = false;

  for (const item of items) {
    totalQuantity += item.quantity;
    subtotalVnd += item.unitPriceVnd * item.quantity;
    if (!item.isAvailable) {
      hasUnavailableItems = true;
    }
  }

  return {
    items: [...items],
    totalQuantity,
    subtotalVnd,
    hasUnavailableItems,
  };
}
