import type { MenuCategory, MenuItem } from '../../menu/domain/menu-entities';
import type { DiningTable } from '../../tables/domain/table-layout';
import { createOrderPlacementError } from '../data/order-mapper';
import type { OrderItem } from './order-entities';
import type { PlaceOrderRequest } from './order-repository';

export interface AuthoritativeOrderSnapshot {
  tableId: string;
  tableName: string;
  items: OrderItem[];
  itemCount: number;
  totalAmountVnd: number;
}

export function buildAuthoritativeOrderSnapshot(params: {
  table: DiningTable | null | undefined;
  categories: ReadonlyMap<string, Pick<MenuCategory, 'id' | 'isActive'>>;
  menuItems: ReadonlyMap<string, MenuItem>;
  request: PlaceOrderRequest;
}): AuthoritativeOrderSnapshot {
  const { table, categories, menuItems, request } = params;

  if (!table || !table.isActive || table.qrToken !== request.qrToken) {
    throw createOrderPlacementError('ORDER_TABLE_UNAVAILABLE');
  }

  if (request.items.length < 1 || request.items.length > 30) {
    throw createOrderPlacementError('ORDER_EMPTY_OR_INVALID');
  }

  let itemCount = 0;
  let totalAmountVnd = 0;

  const items: OrderItem[] = request.items.map((line) => {
    if (!Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 20) {
      throw createOrderPlacementError('ORDER_EMPTY_OR_INVALID');
    }

    const menuItem = menuItems.get(line.menuItemId);
    const category = menuItem ? categories.get(menuItem.categoryId) : undefined;
    if (
      !menuItem ||
      !menuItem.isVisible ||
      !menuItem.isAvailable ||
      !category ||
      !category.isActive
    ) {
      throw createOrderPlacementError('ORDER_ITEM_UNAVAILABLE');
    }

    let resolvedSizeLabel: 'M' | 'L' | null = null;
    let unitPriceVnd = menuItem.priceVnd;

    if (menuItem.variants && menuItem.variants.length > 0) {
      const targetLabel = line.sizeLabel ?? menuItem.variants[0].label;
      const matchedVariant = menuItem.variants.find((v) => v.label === targetLabel);
      if (!matchedVariant) {
        throw createOrderPlacementError('ORDER_ITEM_UNAVAILABLE');
      }
      resolvedSizeLabel = matchedVariant.label;
      unitPriceVnd = matchedVariant.priceVnd;
    }

    if (!Number.isInteger(unitPriceVnd) || unitPriceVnd <= 0) {
      throw createOrderPlacementError('ORDER_ITEM_UNAVAILABLE');
    }

    const note = line.note.trim().slice(0, 300);
    const lineTotalVnd = unitPriceVnd * line.quantity;

    itemCount += line.quantity;
    totalAmountVnd += lineTotalVnd;

    return {
      menuItemId: menuItem.id,
      name: menuItem.name,
      sizeLabel: resolvedSizeLabel,
      unitPriceVnd,
      quantity: line.quantity,
      note,
      lineTotalVnd,
    };
  });

  if (totalAmountVnd <= 0) {
    throw createOrderPlacementError('ORDER_EMPTY_OR_INVALID');
  }

  return {
    tableId: table.id,
    tableName: table.name,
    items,
    itemCount,
    totalAmountVnd,
  };
}
