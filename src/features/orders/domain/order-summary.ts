import type { DrinkSizeLabel } from '../../menu/domain/menu-entities';
import type { Order } from './order-entities';
import { ACTIVE_QUEUE_STATUSES } from './order-transitions';

export interface SummaryDishItem {
  key: string;
  menuItemId: string;
  name: string;
  sizeLabel: DrinkSizeLabel | null;
  quantity: number;
  notes: string[];
}

export interface TableDishSummary {
  tableId: string;
  tableName: string;
  items: SummaryDishItem[];
  totalQuantity: number;
}

export interface ActiveDishSummary {
  activeOrderCount: number;
  byTable: TableDishSummary[];
  totalByItem: SummaryDishItem[];
}

function makeDishKey(menuItemId: string, sizeLabel: DrinkSizeLabel | null | undefined): string {
  return `${menuItemId}__${sizeLabel ?? 'STD'}`;
}

export function buildActiveDishSummary(orders: readonly Order[]): ActiveDishSummary {
  const activeOrders = orders.filter((order) => ACTIVE_QUEUE_STATUSES.has(order.status));

  const tableMap = new Map<
    string,
    {
      tableId: string;
      tableName: string;
      itemMap: Map<string, SummaryDishItem>;
      totalQuantity: number;
    }
  >();

  const globalItemMap = new Map<string, SummaryDishItem>();

  for (const order of activeOrders) {
    let tableEntry = tableMap.get(order.tableId);
    if (!tableEntry) {
      tableEntry = {
        tableId: order.tableId,
        tableName: order.tableName,
        itemMap: new Map(),
        totalQuantity: 0,
      };
      tableMap.set(order.tableId, tableEntry);
    }

    for (const item of order.items) {
      const normalizedSize = item.sizeLabel ?? null;
      const key = makeDishKey(item.menuItemId, normalizedSize);
      const trimmedNote = item.note.trim();

      const existingTableItem = tableEntry.itemMap.get(key);
      if (existingTableItem) {
        existingTableItem.quantity += item.quantity;
        if (trimmedNote && !existingTableItem.notes.includes(trimmedNote)) {
          existingTableItem.notes.push(trimmedNote);
        }
      } else {
        tableEntry.itemMap.set(key, {
          key,
          menuItemId: item.menuItemId,
          name: item.name,
          sizeLabel: normalizedSize,
          quantity: item.quantity,
          notes: trimmedNote ? [trimmedNote] : [],
        });
      }
      tableEntry.totalQuantity += item.quantity;

      const existingGlobal = globalItemMap.get(key);
      if (existingGlobal) {
        existingGlobal.quantity += item.quantity;
        if (trimmedNote && !existingGlobal.notes.includes(trimmedNote)) {
          existingGlobal.notes.push(trimmedNote);
        }
      } else {
        globalItemMap.set(key, {
          key,
          menuItemId: item.menuItemId,
          name: item.name,
          sizeLabel: normalizedSize,
          quantity: item.quantity,
          notes: trimmedNote ? [trimmedNote] : [],
        });
      }
    }
  }

  const byTable: TableDishSummary[] = Array.from(tableMap.values())
    .sort((a, b) => a.tableName.localeCompare(b.tableName, 'vi', { numeric: true }))
    .map((entry) => ({
      tableId: entry.tableId,
      tableName: entry.tableName,
      totalQuantity: entry.totalQuantity,
      items: Array.from(entry.itemMap.values()).sort((a, b) =>
        a.name.localeCompare(b.name, 'vi'),
      ),
    }));

  const totalByItem: SummaryDishItem[] = Array.from(globalItemMap.values()).sort(
    (a, b) => b.quantity - a.quantity || a.name.localeCompare(b.name, 'vi'),
  );

  return {
    activeOrderCount: activeOrders.length,
    byTable,
    totalByItem,
  };
}
