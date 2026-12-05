import type { CartItem } from '../domain/cart-entities';

export function buildCartStorageKey(sessionId: string, tableId: string): string {
  return `ngochicken:cart:${sessionId}:${tableId}`;
}

export function loadCartFromStorage(sessionId: string, tableId: string): CartItem[] {
  if (typeof window === 'undefined' || !window.localStorage) {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(buildCartStorageKey(sessionId, tableId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is CartItem =>
        Boolean(entry) &&
        typeof entry.lineKey === 'string' &&
        typeof entry.menuItemId === 'string' &&
        typeof entry.name === 'string' &&
        typeof entry.unitPriceVnd === 'number' &&
        typeof entry.quantity === 'number',
    );
  } catch {
    return [];
  }
}

export function saveCartToStorage(
  sessionId: string,
  tableId: string,
  items: readonly CartItem[],
): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    const key = buildCartStorageKey(sessionId, tableId);
    if (items.length === 0) {
      window.localStorage.removeItem(key);
      return;
    }
    window.localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
