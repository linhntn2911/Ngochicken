import { describe, expect, it } from 'vitest';
import {
  loadCartFromStorage,
  saveCartToStorage,
} from '../../src/features/cart/data/local-cart-storage';
import {
  addCartItem,
  computeCartSummary,
  reconcileCartWithCatalog,
  updateCartItemNote,
  updateCartItemQuantity,
} from '../../src/features/cart/domain/cart-entities';
import type { MenuItem } from '../../src/features/menu/domain/menu-entities';

const TEA_ITEM: MenuItem = {
  id: 'tra-chanh',
  categoryId: 'cat-tra',
  name: 'Trà chanh',
  description: '',
  priceVnd: 10000,
  variants: [
    { label: 'M', priceVnd: 10000 },
    { label: 'L', priceVnd: 15000 },
  ],
  imageUrl: '',
  sortOrder: 1,
  isVisible: true,
  isAvailable: true,
};

describe('cart domain and scoped storage', () => {
  it('keeps M and L sizes separate, clamps quantities 1-20, and trims notes <= 300 chars', () => {
    let items = addCartItem([], TEA_ITEM, { sizeLabel: 'M', quantity: 1 });
    items = addCartItem(items, TEA_ITEM, { sizeLabel: 'L', quantity: 2, note: '  Ít đá  ' });

    expect(items).toHaveLength(2);
    expect(computeCartSummary(items)).toMatchObject({
      totalQuantity: 3,
      subtotalVnd: 40000,
      hasUnavailableItems: false,
    });

    items = updateCartItemQuantity(items, 'tra-chanh::L', 99);
    expect(items.find((i) => i.lineKey === 'tra-chanh::L')?.quantity).toBe(20);

    items = updateCartItemNote(items, 'tra-chanh::L', 'a'.repeat(350));
    expect(items.find((i) => i.lineKey === 'tra-chanh::L')?.note.length).toBe(300);

    items = updateCartItemQuantity(items, 'tra-chanh::M', 0);
    expect(items).toHaveLength(1);
  });

  it('isolates saved carts by (sessionId, tableId) and reconciles unavailable items', () => {
    const items = addCartItem([], TEA_ITEM, { sizeLabel: 'L' });
    saveCartToStorage('session-a', 'ban-01', items);

    expect(loadCartFromStorage('session-a', 'ban-01')).toHaveLength(1);
    expect(loadCartFromStorage('session-b', 'ban-01')).toHaveLength(0);
    expect(loadCartFromStorage('session-a', 'ban-02')).toHaveLength(0);

    const reconciled = reconcileCartWithCatalog(items, [{ ...TEA_ITEM, isAvailable: false }]);
    expect(computeCartSummary(reconciled).hasUnavailableItems).toBe(true);
  });
});
