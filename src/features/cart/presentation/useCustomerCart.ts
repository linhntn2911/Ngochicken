import { useEffect, useMemo, useState } from 'react';
import type { DrinkSizeLabel, MenuItem } from '../../menu/domain/menu-entities';
import { getAnonymousSessionId } from '../data/anonymous-session';
import { loadCartFromStorage, saveCartToStorage } from '../data/local-cart-storage';
import {
  addCartItem,
  computeCartSummary,
  reconcileCartWithCatalog,
  removeCartItem,
  updateCartItemNote,
  updateCartItemQuantity,
  type CartItem,
} from '../domain/cart-entities';

export function useCustomerCart(tableId: string, liveItems: readonly MenuItem[]) {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [rawItems, setRawItems] = useState<CartItem[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      const id = await getAnonymousSessionId();
      if (cancelled) return;
      const saved = loadCartFromStorage(id, tableId);
      setSessionId(id);
      if (saved.length > 0) {
        setRawItems((prev) => (prev.length > 0 ? prev : saved));
      }
    }
    void init();
    return () => {
      cancelled = true;
    };
  }, [tableId]);

  const reconciledItems = useMemo(
    () => reconcileCartWithCatalog(rawItems, liveItems),
    [rawItems, liveItems],
  );

  useEffect(() => {
    if (!sessionId) return;
    saveCartToStorage(sessionId, tableId, reconciledItems);
  }, [sessionId, tableId, reconciledItems]);

  const cartState = useMemo(() => computeCartSummary(reconciledItems), [reconciledItems]);

  function addItem(
    menuItem: MenuItem,
    options?: { sizeLabel?: DrinkSizeLabel; quantity?: number; note?: string },
  ) {
    setRawItems((prev) => addCartItem(prev, menuItem, options));
  }

  function updateQuantity(lineKey: string, nextQuantity: number) {
    setRawItems((prev) => updateCartItemQuantity(prev, lineKey, nextQuantity));
  }

  function updateNote(lineKey: string, note: string) {
    setRawItems((prev) => updateCartItemNote(prev, lineKey, note));
  }

  function removeItem(lineKey: string) {
    setRawItems((prev) => removeCartItem(prev, lineKey));
  }

  function clearCart() {
    setRawItems([]);
  }

  return {
    sessionId,
    cartState,
    addItem,
    updateQuantity,
    updateNote,
    removeItem,
    clearCart,
  };
}
